import { PartialType, OmitType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { EActivity } from '../../../generated/prisma/enums.js';
import { PatientClassDto, UpdateClassDto } from './patient-class.dto.js';

export class CreateActivityDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(EActivity)
  activity?: EActivity;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  schoolId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  profession?: string | null;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => PatientClassDto)
  classInfo?: PatientClassDto | null;
}

export class UpdateActivityDto extends PartialType(
  OmitType(CreateActivityDto, ['classInfo']),
  { skipNullProperties: false },
) {
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => UpdateClassDto)
  classInfo?: UpdateClassDto | null;
}
