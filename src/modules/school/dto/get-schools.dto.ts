import { IsOptional, IsString, MaxLength } from 'class-validator';

export class GetSchoolsDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  search?: string;
}
