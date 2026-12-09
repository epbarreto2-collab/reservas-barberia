import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { AssignEmployeeServiceDto } from './dto/assign-employee-service.dto';

@Injectable()
export class EmployeesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateEmployeeDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: dto.user_id },
    });
    if (!user) {
      throw new NotFoundException(`El usuario con ID ${dto.user_id} no existe.`);
    }

    const alreadyEmployee = await this.prisma.employee.findUnique({
      where: { user_id: dto.user_id },
    });
    if (alreadyEmployee) {
      throw new ConflictException(
        'Este usuario ya está registrado como empleado.',
      );
    }

    return this.prisma.employee.create({ data: dto });
  }

  // Reglas: Un usuario tiene que saber cuáles son todos los empleados, sus horarios y sus servicios
  findAll() {
    return this.prisma.employee.findMany({
      where: { is_active: true },
      include: {
        user: { select: { id: true, first_name: true, email: true } },
        schedules: { where: { is_available: true } },
        employee_services: {
          include: { service: true },
        },
      },
    });
  }

  async findOne(id: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, first_name: true, email: true } },
        schedules: true,
        employee_services: {
          include: { service: true },
        },
      },
    });
    if (!employee) {
      throw new NotFoundException(`Empleado con ID ${id} no encontrado.`);
    }
    return employee;
  }

  async update(id: string, dto: UpdateEmployeeDto) {
    await this.findOne(id);
    return this.prisma.employee.update({
      where: { id },
      data: dto,
    });
  }

  // Asignar servicio específico a un empleado (Tabla intermedia employee_services)
  async assignService(dto: AssignEmployeeServiceDto) {
    await this.findOne(dto.employee_id);

    const service = await this.prisma.service.findUnique({
      where: { id: dto.service_id },
    });
    if (!service) {
      throw new NotFoundException(
        `Servicio con ID ${dto.service_id} no encontrado.`,
      );
    }

    const alreadyAssigned = await this.prisma.employeeService.findUnique({
      where: {
        employee_id_service_id: {
          employee_id: dto.employee_id,
          service_id: dto.service_id,
        },
      },
    });
    if (alreadyAssigned) {
      throw new ConflictException(
        'Este empleado ya tiene asignado ese servicio.',
      );
    }

    return this.prisma.employeeService.create({
      data: {
        employee_id: dto.employee_id,
        service_id: dto.service_id,
        custom_price: dto.custom_price,
      },
    });
  }
}