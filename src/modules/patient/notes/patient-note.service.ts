import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/configs/prisma/prisma.service.js';
import {
  Role,
  type PatientNote,
  type Prisma,
} from '../../../generated/prisma/client.js';
import type { TSessionUser } from '../../../shared/types/session-user.js';
import { patientQuery } from '../patient-query.js';
import { ListPatientNotesDto } from './list-patient-notes.dto.js';
import { SavePatientNoteDto } from './save-patient-note.dto.js';

const notesPerPage = 15;

interface IPatientNoteCursor {
  beforeDate: string;
  beforeId: string;
}

export interface IPatientNotePage {
  notes: PatientNote[];
  nextCursor: IPatientNoteCursor | null;
}

@Injectable()
export class PatientNoteService {
  constructor(private readonly prismaService: PrismaService) {}

  async getNotes(
    patientId: string,
    query: ListPatientNotesDto,
  ): Promise<IPatientNotePage> {
    const patient = await patientQuery(
      this.prismaService.patient.findUniqueOrThrow({
        where: { id: patientId },
        select: {
          clinicalNotes: {
            where: this.getNotesBeforeCursor(query),
            orderBy: [{ therapyDate: 'desc' }, { id: 'desc' }],
            take: notesPerPage + 1,
          },
        },
      }),
      'Patient',
    );
    const notes = patient.clinicalNotes.slice(0, notesPerPage);
    const lastNote = notes[notes.length - 1];
    const nextCursor =
      patient.clinicalNotes.length > notesPerPage
        ? {
            beforeDate: lastNote.therapyDate.toISOString().slice(0, 10),
            beforeId: lastNote.id,
          }
        : null;
    return { notes, nextCursor };
  }

  createNote(
    patientId: string,
    payload: SavePatientNoteDto,
    user: TSessionUser,
  ): Promise<PatientNote> {
    const createdByName = `${user.name} ${user.surname}`.trim() || user.email;
    return patientQuery(
      this.prismaService.patientNote.create({
        data: {
          ...this.getNoteFields(payload),
          patient: { connect: { id: patientId } },
          createdBy: { connect: { id: user.id } },
          createdByName,
        },
      }),
      'Patient or author',
    );
  }

  async updateNote(
    patientId: string,
    id: string,
    payload: SavePatientNoteDto,
    user: TSessionUser,
  ): Promise<PatientNote> {
    const where = await this.getEditableNoteFilter(patientId, id, user);
    return patientQuery(
      this.prismaService.patientNote.update({
        where,
        data: this.getNoteFields(payload),
      }),
      'Clinical note',
    );
  }

  async deleteNote(
    patientId: string,
    id: string,
    user: TSessionUser,
  ): Promise<void> {
    const where = await this.getEditableNoteFilter(patientId, id, user);
    await patientQuery(
      this.prismaService.patientNote.delete({ where }),
      'Clinical note',
    );
  }

  private getNotesBeforeCursor({
    beforeDate,
    beforeId,
  }: ListPatientNotesDto): Prisma.PatientNoteWhereInput {
    if (!beforeDate || !beforeId) return {};
    const therapyDate = new Date(beforeDate);
    return {
      OR: [
        { therapyDate: { lt: therapyDate } },
        { therapyDate, id: { lt: beforeId } },
      ],
    };
  }

  private getNoteFields({ header, content, therapyDate }: SavePatientNoteDto): {
    header: string;
    content: string;
    therapyDate: Date;
  } {
    return {
      header: header.trim(),
      content: content.trim(),
      therapyDate: new Date(therapyDate),
    };
  }

  private async getEditableNoteFilter(
    patientId: string,
    id: string,
    user: TSessionUser,
  ): Promise<Prisma.PatientNoteWhereUniqueInput> {
    const where = { id, patientId };
    if (user.role === Role.admin) return where;

    const note = await patientQuery(
      this.prismaService.patientNote.findUniqueOrThrow({
        where,
        select: { createdById: true },
      }),
      'Clinical note',
    );
    if (note.createdById !== user.id) {
      throw new ForbiddenException(
        'You can only edit or delete notes you created.',
      );
    }
    return { ...where, createdById: user.id };
  }
}
