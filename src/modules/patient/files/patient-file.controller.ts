import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { SessionUser } from '../../../core/decorators/session-user.decorator.js';
import type { TSessionUser } from '../../../shared/types/session-user.js';
import { PatientFileService } from './patient-file.service.js';
import {
  displayName,
  DocumentUploadInterceptor,
  withValidatedDocumentUpload,
  type IUploadedDocument,
} from '../../../shared/documents/document-upload.interceptor.js';

@Controller('patients/:patientId/files')
export class PatientFileController {
  constructor(private readonly fileService: PatientFileService) {}

  @Get()
  list(@Param('patientId') patient: string) {
    return this.fileService.list(patient);
  }

  @Get(':id/download')
  download(@Param('patientId') patient: string, @Param('id') id: string) {
    return this.fileService.download(patient, id);
  }

  @Get(':id/modification-history')
  history(@Param('patientId') patient: string, @Param('id') id: string) {
    return this.fileService.history(patient, id);
  }

  @Get(':id/modification-history/:entry/download')
  historicalDownload(
    @Param('patientId') patient: string,
    @Param('id') id: string,
    @Param('entry', ParseIntPipe) entry: number,
  ) {
    return this.fileService.download(patient, id, entry);
  }

  @Post()
  @UseInterceptors(DocumentUploadInterceptor)
  create(
    @Param('patientId') patient: string,
    @SessionUser() user: TSessionUser,
    @UploadedFile() file?: IUploadedDocument,
  ) {
    return withValidatedDocumentUpload(file, (document, name, contentType) =>
      this.fileService.upload(patient, user.id, document, name, contentType),
    );
  }

  @Put(':id/content')
  @UseInterceptors(DocumentUploadInterceptor)
  replace(
    @Param('patientId') patient: string,
    @Param('id') id: string,
    @SessionUser() user: TSessionUser,
    @UploadedFile() file?: IUploadedDocument,
  ) {
    return withValidatedDocumentUpload(file, (document, name, contentType) =>
      this.fileService.replace(
        patient,
        id,
        user.id,
        document,
        name,
        contentType,
      ),
    );
  }

  @Patch(':id')
  rename(
    @Param('patientId') patient: string,
    @Param('id') id: string,
    @SessionUser() user: TSessionUser,
    @Body('name') name: unknown,
  ) {
    return this.fileService.rename(patient, id, user.id, displayName(name));
  }

  @Delete(':id')
  remove(
    @Param('patientId') patient: string,
    @Param('id') id: string,
    @SessionUser() user: TSessionUser,
  ) {
    return this.fileService.remove(patient, id, user.id);
  }

  @Post(':id/restore')
  restore(
    @Param('patientId') patient: string,
    @Param('id') id: string,
    @SessionUser() user: TSessionUser,
  ) {
    return this.fileService.restore(patient, id, user.id);
  }
}
