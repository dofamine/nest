import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { PatientContactService } from './patient-contact.service.js';
import {
  CreatePatientContactDto,
  UpdateContactDto,
} from './create-patient-contact.dto.js';

@Controller('patients/:patientId/contacts')
export class PatientContactController {
  constructor(private readonly service: PatientContactService) {}

  @Get()
  list(@Param('patientId') patientId: string) {
    return this.service.list(patientId);
  }

  @Post()
  create(
    @Param('patientId') patientId: string,
    @Body() payload: CreatePatientContactDto,
  ) {
    return this.service.create(patientId, payload);
  }

  @Get(':contactId')
  get(
    @Param('patientId') patientId: string,
    @Param('contactId') contactId: string,
  ) {
    return this.service.get(patientId, contactId);
  }

  @Patch(':contactId')
  update(
    @Param('patientId') patientId: string,
    @Param('contactId') contactId: string,
    @Body() payload: UpdateContactDto,
  ) {
    return this.service.update(patientId, contactId, payload);
  }

  @Delete(':contactId')
  remove(
    @Param('patientId') patientId: string,
    @Param('contactId') contactId: string,
  ) {
    return this.service.remove(patientId, contactId);
  }
}
