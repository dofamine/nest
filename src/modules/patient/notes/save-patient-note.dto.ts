import { IsDateString, IsString, Matches, MaxLength } from 'class-validator';

export class SavePatientNoteDto {
  @IsString()
  @Matches(/\S/, { message: 'header must not be blank' })
  @MaxLength(200)
  header: string;

  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  therapyDate: string;

  @IsString()
  @Matches(/\S/, { message: 'content must not be blank' })
  @MaxLength(20000)
  content: string;
}
