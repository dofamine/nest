import { PartialType } from '@nestjs/mapped-types';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsEnum,
  ValidateIf,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { ETreatment } from '../../../generated/prisma/enums.js';

export class PatientTreatmentDto {
  @IsArray()
  @ArrayMaxSize(5)
  @ArrayUnique()
  @IsEnum(ETreatment, { each: true })
  treatments: ETreatment[];

  @IsString()
  @Matches(/\S/, { message: 'frequency must not be blank' })
  @MaxLength(150)
  frequency: string;
}

export class UpdateTreatmentDto extends PartialType(PatientTreatmentDto, {
  skipNullProperties: false,
}) {
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @Matches(/\S/)
  id?: string;
}
