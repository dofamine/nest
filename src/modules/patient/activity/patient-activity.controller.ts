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
import { PatientActivityService } from './patient-activity.service.js';
import {
  CreateActivityDto,
  UpdateActivityDto,
} from './patient-activity.dto.js';

@Controller('patients/:patientId/activity')
export class PatientActivityController {
  constructor(private readonly service: PatientActivityService) {}

  @Post()
  create(
    @Param('patientId') patientId: string,
    @Body() payload: CreateActivityDto,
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
    @Body() payload: UpdateActivityDto,
  ) {
    return this.service.update(patientId, payload);
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('patientId') patientId: string) {
    return this.service.remove(patientId);
  }
}
