import {
  ArrayMaxSize,
  IsArray,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { EActivity, EPatientStatus } from '../../../generated/prisma/enums.js';
import { DATE_LIMITS } from '../../../shared/validation/calendar-date-range.js';
import { IsDateWithinPastYears } from '../../../shared/validation/is-date-within-past-years.js';
import { PatientClassDto } from './patient-class.dto.js';
import { PatientTreatmentDto } from './patient-treatment.dto.js';

export class CreatePatientDto {
  @IsString()
  @MaxLength(100)
  @Matches(/\S/, { message: 'name must not be blank' })
  name: string;

  @IsString()
  @MaxLength(100)
  @Matches(/\S/, { message: 'surname must not be blank' })
  surname: string;

  @IsDateWithinPastYears(DATE_LIMITS.birthday)
  birthday: string;

  @IsString()
  @MaxLength(500)
  @Matches(/\S/, { message: 'residentAddress must not be blank' })
  residentAddress: string;

  @IsString()
  @MaxLength(500)
  @Matches(/\S/, { message: 'livingAddress must not be blank' })
  livingAddress: string;

  @IsString()
  @MaxLength(150)
  @Matches(/\S/, { message: 'birthPlace must not be blank' })
  birthPlace: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  phoneNumber?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  whatsappNumber?: string | null;

  @ValidateIf((_object, value) => value !== undefined)
  @IsEnum(EPatientStatus)
  status?: EPatientStatus;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  treatmentNotes?: string | null;

  @IsString()
  @MaxLength(32)
  @Matches(/^[A-Za-z0-9]+$/, {
    message: 'fiscalCode must contain only letters and digits',
  })
  fiscalCode: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(254)
  @ValidateIf((_object, value) => Boolean(value))
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  notes?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  diagnosis?: string | null;

  @IsOptional()
  @ValidateIf((_object, value) => value !== '')
  @IsDateWithinPastYears(DATE_LIMITS.diagnosisDate)
  diagnosisDate?: string | null;

  @ValidateIf((_object, value) => value !== undefined)
  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => PatientTreatmentDto)
  treatments?: PatientTreatmentDto[];

  @ValidateIf((_object, value) => value !== undefined)
  @IsEnum(EActivity)
  activity?: EActivity;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => PatientClassDto)
  class?: PatientClassDto | null;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  profession?: string | null;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  schoolId?: string | null;
}
