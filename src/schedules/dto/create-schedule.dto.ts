import {
  IsUUID,
  IsNotEmpty,
  IsInt,
  Min,
  Max,
  IsString,
  Matches,
  IsBoolean,
  IsOptional,
} from 'class-validator';

export class CreateScheduleDto {
  @IsUUID()
  @IsNotEmpty()
  employee_id: string;

  @IsInt()
  @Min(0)
  @Max(6)
  @IsNotEmpty()
  day_of_week: number; // 0 = Domingo, 6 = Sábado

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

  @IsBoolean()
  @IsOptional()
  is_available?: boolean;
}