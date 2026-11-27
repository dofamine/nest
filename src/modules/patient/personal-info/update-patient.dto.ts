import { EPatientStatus } from '../../../generated/prisma/enums.js';
import { IsEnum, ValidateIf } from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';
import { CreatePatientDto } from './create-patient.dto.js';

export class UpdatePatientDto extends PartialType(CreatePatientDto, {
  skipNullProperties: false,
}) {
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(EPatientStatus)
  status?: EPatientStatus;
}
