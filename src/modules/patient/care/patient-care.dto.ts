import { Type } from 'class-transformer';
import {
  PatientTreatmentDto,
  UpdateTreatmentDto,
} from './patient-treatment.dto.js';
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

class CareFieldsDto {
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
}

export class PatientCareDto extends CareFieldsDto {
  @IsOptional()
  @IsArray()
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => PatientTreatmentDto)
  treatments?: PatientTreatmentDto[] | null;
}

export class UpdatePatientCareDto extends CareFieldsDto {
  @IsOptional()
  @IsArray()
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => UpdateTreatmentDto)
  treatments?: UpdateTreatmentDto[] | null;
}
