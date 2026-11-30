import { PatientActivityService } from './activity/patient-activity.service.js';
import { PatientActivityController } from './activity/patient-activity.controller.js';
import { PatientCareService } from './care/patient-care.service.js';
import { PatientCareController } from './care/patient-care.controller.js';
import { PatientContactService } from './contacts/patient-contact.service.js';
import { PatientContactController } from './contacts/patient-contact.controller.js';
import { Module } from '@nestjs/common';
import { PatientController } from './personal-info/patient.controller.js';
import { PatientService } from './personal-info/patient.service.js';
import { S3StorageModule } from '../../core/configs/s3/s3-storage.module.js';

@Module({
  imports: [S3StorageModule],
  controllers: [
    PatientContactController,
    PatientCareController,
    PatientActivityController,
    PatientController,
  ],
  providers: [
    PatientContactService,
    PatientCareService,
    PatientActivityService,
    PatientService,
  ],
})
export class PatientModule {}
