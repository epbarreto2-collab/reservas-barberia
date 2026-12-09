import { PartialType } from '@nestjs/mapped-types';
import { CreateBookingDto } from './create-booking.dto';
import { IsOptional, IsString, IsUUID } from 'class-validator';

export class UpdateBookingDto extends PartialType(CreateBookingDto) {
  @IsString()
  @IsOptional()
  status?: string;

  @IsUUID()
  @IsOptional()
  rescheduled_to_booking_id?: string;
}