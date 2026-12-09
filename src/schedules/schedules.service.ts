import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateScheduleDto } from './dto/create-schedule.dto';
import { UpdateScheduleDto } from './dto/update-schedule.dto';

@Injectable()
export class SchedulesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateScheduleDto) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: dto.employee_id },
    });
    if (!employee) {
      throw new NotFoundException(
        `Empleado con ID ${dto.employee_id} no encontrado.`,
      );
    }

    const startTime = this.parseTimeToDate(dto.start_time);
    const endTime = this.parseTimeToDate(dto.end_time);

    if (startTime >= endTime) {
      throw new BadRequestException(
        'La hora de inicio debe ser anterior a la hora de salida.',
      );
    }

    return this.prisma.schedule.create({
      data: {
        employee_id: dto.employee_id,
        day_of_week: dto.day_of_week,
        start_time: startTime,
        end_time: endTime,
        is_available: dto.is_available ?? true,
      },
    });
  }

  // Consultar horarios de un empleado específico
  findByEmployee(employeeId: string) {
    return this.prisma.schedule.findMany({
      where: { employee_id: employeeId },
      orderBy: { day_of_week: 'asc' },
    });
  }

  async update(id: string, dto: UpdateScheduleDto) {
    const schedule = await this.prisma.schedule.findUnique({ where: { id } });
    if (!schedule) {
      throw new NotFoundException(`Horario con ID ${id} no encontrado.`);
    }

    return this.prisma.schedule.update({
      where: { id },
      data: {
        ...dto,
        start_time: dto.start_time
          ? this.parseTimeToDate(dto.start_time)
          : undefined,
        end_time: dto.end_time ? this.parseTimeToDate(dto.end_time) : undefined,
      },
    });
  }

  private parseTimeToDate(timeStr: string): Date {
    const normalized = timeStr.length === 5 ? `${timeStr}:00` : timeStr;
    return new Date(`1970-01-01T${normalized}.000Z`);
  }
}