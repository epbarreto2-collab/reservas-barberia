import { IsUUID, IsInt, IsNotEmpty } from 'class-validator';

export class AssignRoleDto {
  @IsUUID()
  @IsNotEmpty()
  user_id: string;

  @IsInt()
  @IsNotEmpty()
  role_id: number;
}