import {
  IsDateString,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export class PatientClassDto {
  @IsString()
  @Matches(/\S/, { message: 'class must not be blank' })
  @MaxLength(200)
  class: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  section?: string | null;

  @IsDateString({ strict: true })
  date: string;
}
