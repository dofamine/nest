import { CreatePatientContactDto } from './dto/create-patient-contact.dto.js';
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
import { UpdatePatientDto } from './dto/update-patient.dto.js';
import { CreatePatientDto } from './dto/create-patient.dto.js';
import { SessionUser } from '../../core/decorators/session-user.decorator.js';
import type { TSessionUser } from '../../shared/types/session-user.js';

@Controller('api/patients')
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
    return this.patientService.getPatients();
  }

  @Get(':id')
  getPatient(@Param('id') id: string) {
    return this.patientService.getPatient(id);
  }

  @Patch(':id')
  updatePatient(@Param('id') id: string, @Body() payload: UpdatePatientDto) {
    return this.patientService.updatePatient(id, payload);
  }

  @HttpCode(HttpStatus.CREATED)
  @Post(':id/contacts')
  createContact(
    @Param('id') id: string,
    @Body() payload: CreatePatientContactDto,
  ) {
    return this.patientService.createContact(id, payload);
  }

  @Delete(':id/contacts/:contactId')
  removeContact(
    @Param('id') id: string,
    @Param('contactId') contactId: string,
  ) {
    return this.patientService.removeContact(id, contactId);
  }
}
