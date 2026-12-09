import {
  IsUUID,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsEnum,
  IsString,
  MaxLength,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';

const PaymentType = {
  DEPOSIT_10_PERCENT: 'DEPOSIT_10_PERCENT',
  REMAINING_BALANCE: 'REMAINING_BALANCE',
  REFUND: 'REFUND',
} as const;

type PaymentType = (typeof PaymentType)[keyof typeof PaymentType];

const PaymentStatus = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
} as const;

type PaymentStatus = (typeof PaymentStatus)[keyof typeof PaymentStatus];

export class CreatePaymentDto {
  @IsUUID()
  @IsNotEmpty()
  booking_id: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @IsNotEmpty()
  amount: number;

  @IsEnum(PaymentType)
  @IsNotEmpty()
  payment_type: PaymentType; // DEPOSIT_10_PERCENT | REMAINING_BALANCE | REFUND

  @IsEnum(PaymentStatus)
  @IsOptional()
  payment_status?: PaymentStatus; // PENDING | COMPLETED | FAILED

  @IsString()
  @IsOptional()
  @MaxLength(50)
  payment_method?: string;

  @IsString()
  @IsOptional()
  @MaxLength(150)
  transaction_reference?: string;
}