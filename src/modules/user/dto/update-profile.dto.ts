import { IsDateString, IsString, Matches, MaxLength, ValidateIf } from 'class-validator';

export class UpdateProfileDto {
  @IsString()
  @MaxLength(100)
  @Matches(/^\D*$/, { message: 'name must not contain digits' })
  name: string;

  @IsString()
  @MaxLength(100)
  @Matches(/^\D*$/, { message: 'surname must not contain digits' })
  surname: string;

  @IsString()
  @Matches(/^(?:\d{3}-\d{3}-\d{2}-\d{2})?$/, {
    message: 'phoneNumber must use the format 333-333-33-33',
  })
  phoneNumber: string;

  @ValidateIf((_object, value) => value !== '')
  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'birthday must use the format YYYY-MM-DD',
  })
  birthday: string;

  @IsString()
  @MaxLength(150)
  profession: string;

  @IsString()
  @MaxLength(2000)
  aboutMe: string;
}
