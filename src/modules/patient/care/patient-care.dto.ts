import { Type } from 'class-transformer';
import { PatientTreatmentDto } from './patient-treatment.dto.js';
import {
  IsArray,
  IsObject,
  ValidateNested,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { DATE_LIMITS } from '../../../shared/validation/calendar-date-range.js';
import { IsDateWithinPastYears } from '../../../shared/validation/is-date-within-past-years.js';

export class PatientCareDto {
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  diagnosis?: string | null;

  @IsOptional()
  @IsDateWithinPastYears(DATE_LIMITS.diagnosisDate)
  diagnosisDate?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  notes?: string | null;

  @IsOptional()
  @IsArray()
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => PatientTreatmentDto)
  treatments?: PatientTreatmentDto[] | null;
}
