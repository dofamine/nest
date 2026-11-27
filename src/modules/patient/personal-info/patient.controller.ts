import { UpdatePatientDto } from './update-patient.dto.js';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { PatientService } from './patient.service.js';
import { CreatePatientDto } from './create-patient.dto.js';
import { SessionUser } from '../../../core/decorators/session-user.decorator.js';
import type { TSessionUser } from '../../../shared/types/session-user.js';

@Controller('patients')
export class PatientController {
  constructor(private readonly patientService: PatientService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  createPatient(
    @Body() payload: CreatePatientDto,
    @SessionUser() user: TSessionUser,
  ) {
    return this.patientService.createPatient(payload, user.id);
  }

  @Get()
  getPatients() {
    return this.patientService.getPatientsPreview();
  }

  @Get(':id')
  getPatientInfo(@Param('id') id: string) {
    return this.patientService.getPatientPersonalInfo(id);
  }

  @Patch(':id')
  updatePatientInfo(
    @Param('id') id: string,
    @Body() payload: UpdatePatientDto,
  ) {
    return this.patientService.updatePatient(id, payload);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  removePatient(@Param('id') id: string) {
    return this.patientService.removePatient(id);
  }
}
