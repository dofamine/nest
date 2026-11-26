import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreatePatientContactDto {
  @Transform(trim)
  @IsString()
  @Matches(/\S/)
  @MaxLength(100)
  name: string;

  @Transform(trim)
  @IsString()
  @Matches(/\S/)
  @MaxLength(100)
  surname: string;

  @Transform(trim)
  @IsString()
  @Matches(/\S/)
  @MaxLength(150)
  birthPlace: string;

  @Transform(trim)
  @IsString()
  @Matches(/\S/)
  @MaxLength(150)
  profession: string;

  @Transform(trim)
  @IsString()
  @Matches(/\S/)
  @MaxLength(150)
  relation: string;

  @IsDateString({ strict: true })
  birthday: string;

  @Transform(trim)
  @IsEmail()
  @MaxLength(254)
  email: string;

  @Transform(trim)
  @Matches(/^\+?\d[\d\s()-]{5,29}$/)
  phoneNumber: string;

  @IsOptional()
  @Matches(/^\+?\d[\d\s()-]{5,29}$/)
  whatsupNumber?: string | null;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(32)
  fiscalCode?: string | null;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(5000)
  notes?: string | null;
}
