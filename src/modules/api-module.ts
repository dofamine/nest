import { Module } from '@nestjs/common';
import { UserModule } from './user/user.module.js';
import { AdminModule } from './admin/admin.module.js';
import { PatientModule } from './patient/patient.module.js';
import { SchoolModule } from './school/school.module.js';

@Module({
  imports: [UserModule, AdminModule, PatientModule, SchoolModule],
})
export class ApiModule {}
