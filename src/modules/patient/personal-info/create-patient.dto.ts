import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { DATE_LIMITS } from '../../../shared/validation/calendar-date-range.js';
import { IsDateWithinPastYears } from '../../../shared/validation/is-date-within-past-years.js';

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

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MaxLength(500)
  @Matches(/\S/, { message: 'residentPlace must not be blank' })
  residentPlace: string;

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

  @IsString()
  @MaxLength(32)
  @Matches(/^[A-Za-z0-9]+$/, {
    message: 'fiscalCode must contain only letters and digits',
  })
  fiscalCode: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(254)
  @ValidateIf((_object, value) => value !== '')
  email?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  notes?: string | null;
}
