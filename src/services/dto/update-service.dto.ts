import {
  IsUUID,
  IsNotEmpty,
  IsDateString,
  IsString,
  Matches,
  IsNumber,
  IsPositive,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';

import { PartialType } from '@nestjs/mapped-types';
import { CreateServiceDto } from './create-service.dto';

export class UpdateServiceDto extends PartialType(CreateServiceDto) {}

export class CreateBookingDto {
  @IsUUID()
  @IsNotEmpty()
  client_id: string;

  @IsUUID()
  @IsNotEmpty()
  employee_id: string;

  @IsUUID()
  @IsNotEmpty()
  service_id: string;

  @IsDateString()
  @IsNotEmpty()
  booking_date: string; // Formato ISO: "2026-12-15"

  @IsString()
  @IsNotEmpty()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/, {
    message: 'start_time debe tener el formato HH:mm o HH:mm:ss',
  })
  start_time: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/, {
    message: 'end_time debe tener el formato HH:mm o HH:mm:ss',
  })
  end_time: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @IsOptional()
  total_price?: number; // Opcional si el servicio lo calcula automáticamente
}