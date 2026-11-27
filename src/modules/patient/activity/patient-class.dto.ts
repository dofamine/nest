import { PartialType } from '@nestjs/mapped-types';
import { IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { DATE_LIMITS } from '../../../shared/validation/calendar-date-range.js';
import { IsDateWithinPastYears } from '../../../shared/validation/is-date-within-past-years.js';

export class PatientClassDto {
  @IsString()
  @Matches(/\S/, { message: 'class must not be blank' })
  @MaxLength(200)
  class: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  section?: string | null;

  @IsDateWithinPastYears(DATE_LIMITS.classDate)
  date: string;
}

export class UpdateClassDto extends PartialType(PatientClassDto, {
  skipNullProperties: false,
}) {}
