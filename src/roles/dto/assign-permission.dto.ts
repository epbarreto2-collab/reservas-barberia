import { IsInt, IsNotEmpty } from 'class-validator';

export class AssignPermissionDto {
  @IsInt()
  @IsNotEmpty()
  role_id: number;

  @IsInt()
  @IsNotEmpty()
  permission_id: number;
}