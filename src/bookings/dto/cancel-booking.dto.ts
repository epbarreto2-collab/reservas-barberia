import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsUUID,
} from 'class-validator';

export enum cancellation_resolution {
  RESCHEDULED = 'RESCHEDULED',
  REFUNDED = 'REFUNDED',
}

export class CancelBookingDto {
  @IsString()
  @IsNotEmpty()
  cancellation_reason: string;

  @IsEnum(cancellation_resolution)
  @IsNotEmpty()
  cancellation_resolution: cancellation_resolution; // RESCHEDULED | REFUNDED

  @IsUUID()
  @IsOptional()
  rescheduled_to_booking_id?: string;
}