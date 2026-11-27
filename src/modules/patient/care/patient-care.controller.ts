import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PatientCareService } from './patient-care.service.js';
import { PatientCareDto, UpdatePatientCareDto } from './patient-care.dto.js';

@Controller('patients/:patientId/care')
export class PatientCareController {
  constructor(private readonly service: PatientCareService) {}

  @Post()
  create(
    @Param('patientId') patientId: string,
    @Body() payload: PatientCareDto,
  ) {
    return this.service.create(patientId, payload);
  }

  @Get()
  get(@Param('patientId') patientId: string) {
    return this.service.get(patientId);
  }

  @Patch()
  update(
    @Param('patientId') patientId: string,
    @Body() payload: UpdatePatientCareDto,
  ) {
    return this.service.update(patientId, payload);
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('patientId') patientId: string) {
    return this.service.remove(patientId);
  }
}
