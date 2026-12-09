import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { RolesModule } from './roles/roles.module';
import { PermissionsModule } from './permissions/permissions.module';
import { EmployeesModule } from './employees/employees.module';
import { SchedulesModule } from './schedules/schedules.module';
import { ServicesModule } from './services/services.module';

@Module({
  imports: [PrismaModule, UsersModule, RolesModule, PermissionsModule, EmployeesModule, SchedulesModule, ServicesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}