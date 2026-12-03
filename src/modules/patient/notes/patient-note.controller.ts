import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { SessionUser } from '../../../core/decorators/session-user.decorator.js';
import type { PatientNote } from '../../../generated/prisma/client.js';
import type { TSessionUser } from '../../../shared/types/session-user.js';
import { ListPatientNotesDto } from './list-patient-notes.dto.js';
import {
  PatientNoteService,
  type IPatientNotePage,
} from './patient-note.service.js';
import { SavePatientNoteDto } from './save-patient-note.dto.js';

@Controller('patients/:patientId/notes')
export class PatientNoteController {
  constructor(private readonly patientNoteService: PatientNoteService) {}

  @Get()
  getNotes(
    @Param('patientId') patientId: string,
    @Query() query: ListPatientNotesDto,
  ): Promise<IPatientNotePage> {
    return this.patientNoteService.getNotes(patientId, query);
  }

  @Post()
  createNote(
    @Param('patientId') patientId: string,
    @Body() payload: SavePatientNoteDto,
    @SessionUser() user: TSessionUser,
  ): Promise<PatientNote> {
    return this.patientNoteService.createNote(patientId, payload, user);
  }

  @Patch(':id')
  updateNote(
    @Param('patientId') patientId: string,
    @Param('id') id: string,
    @Body() payload: SavePatientNoteDto,
    @SessionUser() user: TSessionUser,
  ): Promise<PatientNote> {
    return this.patientNoteService.updateNote(patientId, id, payload, user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteNote(
    @Param('patientId') patientId: string,
    @Param('id') id: string,
    @SessionUser() user: TSessionUser,
  ): Promise<void> {
    return this.patientNoteService.deleteNote(patientId, id, user);
  }
}
