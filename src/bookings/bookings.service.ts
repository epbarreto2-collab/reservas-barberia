import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { booking_status } from '@prisma/client';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateBookingDto) {
    // =========================================================================
    // VALIDACIÓN 1 (Señalada): Un usuario necesita estar registrado para hacer una reserva
    // =========================================================================
    const client = await this.prisma.user.findUnique({
      where: { id: dto.client_id },
    });

    if (!client) {
      throw new NotFoundException(
        'El usuario no está registrado. Debe registrarse antes de hacer una reserva.',
      );
    }

    if (!client.is_active) {
      throw new BadRequestException(
        'La cuenta del usuario está inactiva y no puede realizar reservas.',
      );
    }

    // Verificar también que el empleado exista y esté activo
    const employee = await this.prisma.employee.findUnique({
      where: { id: dto.employee_id },
    });

    if (!employee || !employee.is_active) {
      throw new NotFoundException(
        'El empleado seleccionado no existe o no está disponible.',
      );
    }

    // =========================================================================
    // VALIDACIÓN 2: No se puede reservar sin especificar un servicio válido
    // y el empleado debe tener ese servicio asignado
    // =========================================================================
    const service = await this.prisma.service.findUnique({
      where: { id: dto.service_id },
    });

    if (!service || !service.is_active) {
      throw new NotFoundException(
        'El servicio especificado no existe o no está activo.',
      );
    }

    const employeeService = await this.prisma.employeeService.findUnique({
      where: {
        employee_id_service_id: {
          employee_id: dto.employee_id,
          service_id: dto.service_id,
        },
      },
    });

    if (!employeeService) {
      throw new BadRequestException(
        'El empleado seleccionado no ofrece el servicio especificado.',
      );
    }

    // =========================================================================
    // VALIDACIÓN 3: No se puede reservar al mismo empleado en dos citas a la misma hora
    // =========================================================================
    const bookingDate = new Date(`${dto.booking_date}T00:00:00.000Z`);
    const startTime = this.parseTimeToDate(dto.start_time);
    const endTime = this.parseTimeToDate(dto.end_time);

    if (startTime >= endTime) {
      throw new BadRequestException(
        'La hora de inicio debe ser anterior a la hora de finalización.',
      );
    }

    // Buscar citas activas (que no estén CANCELLED) del mismo empleado en la misma fecha que se crucen
    const conflictingBooking = await this.prisma.booking.findFirst({
      where: {
        employee_id: dto.employee_id,
        booking_date: bookingDate,
        status: {
          not: booking_status.CANCELLED,
        },
        AND: [
          { start_time: { lt: endTime } },
          { end_time: { gt: startTime } },
        ],
      },
    });

    if (conflictingBooking) {
      throw new ConflictException(
        'El empleado ya tiene una cita reservada en ese horario.',
      );
    }

    // Si pasa las 3 validaciones, creamos la reserva (usando precio personalizado o precio base)
    const finalPrice =
      dto.total_price ?? employeeService.custom_price ?? service.base_price;

    return this.prisma.booking.create({
      data: {
        client_id: dto.client_id,
        employee_id: dto.employee_id,
        service_id: dto.service_id,
        booking_date: bookingDate,
        start_time: startTime,
        end_time: endTime,
        total_price: finalPrice,
        status: booking_status.PENDING_DEPOSIT,
      },
      include: {
        client: { select: { id: true, first_name: true, email: true } },
        employee: { select: { id: true, specialty: true } },
        service: { select: { id: true, name: true, duration_minutes: true } },
      },
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: {
        client: { select: { id: true, first_name: true, email: true } },
        employee: true,
        service: true,
        payments: true,
      },
    });
  }

  // Convierte "HH:mm" o "HH:mm:ss" a un objeto Date válido para el tipo @db.Time() de PostgreSQL
  private parseTimeToDate(timeStr: string): Date {
    const normalized = timeStr.length === 5 ? `${timeStr}:00` : timeStr;
    return new Date(`1970-01-01T${normalized}.000Z`);
  }
}