import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron } from '@nestjs/schedule';
import { extname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../../../core/configs/prisma/prisma.service.js';
import { S3StorageService } from '../../../core/configs/s3/s3-storage.service.js';
import type {
  PatientFile,
  PatientFileModification,
  Prisma,
} from '../../../generated/prisma/client.js';
import type { IUploadedDocument } from '../../../shared/documents/document-upload.interceptor.js';

export type PatientFileMetadata = Omit<
  PatientFile,
  'objectKey' | 'purging' | 'sizeBytes'
> & {
  sizeBytes: number;
};

export type PatientFileListItem = PatientFileMetadata & {
  resourceUrl: string;
  createdBy: string | null;
  creatorEmail: string | null;
};

export type PatientFileHistoryEntry = PatientFileModification & {
  actorName: string | null;
};

export type PatientFileDownload = { url: string };
export type PatientFileRemoval =
  PatientFileMetadata | { permanentlyDeleted: true };

function metadata({
  objectKey: _key,
  purging: _purging,
  sizeBytes,
  ...file
}: PatientFile): PatientFileMetadata {
  return { ...file, sizeBytes: Number(sizeBytes) };
}

const FILE_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

type UploadedVersion = { key: string; versionId: string };
type UploadTarget = {
  id: string;
  patientId: string;
  action: 'upload' | 'replace';
};
type UploadData = Pick<
  Prisma.PatientFileUncheckedCreateInput,
  | 'objectVersionId'
  | 'originalFileName'
  | 'contentType'
  | 'sizeBytes'
  | 'modifications'
>;

@Injectable()
export class PatientFileService {
  private readonly logger = new Logger(PatientFileService.name);
  private readonly filePrefix: string;

  constructor(
    private readonly db: PrismaService,
    private readonly storage: S3StorageService,
    config: ConfigService,
  ) {
    this.filePrefix =
      config
        .get<string>('S3_PATIENT_FILES_PREFIX')
        ?.trim()
        .replace(/^\/+|\/+$/g, '') || 'patient-files';
  }

  async list(patientId: string): Promise<PatientFileListItem[]> {
    await this.requirePatient(patientId);
    const files = await this.db.patientFile.findMany({
      where: { patientId, purging: false },
      include: {
        uploadedBy: { select: { name: true, surname: true, email: true } },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    });

    return files.map(({ uploadedBy, ...file }) => ({
      ...metadata(file),
      resourceUrl: `/api/patients/${encodeURIComponent(patientId)}/files/${encodeURIComponent(file.id)}`,
      createdBy:
        uploadedBy && [uploadedBy.name, uploadedBy.surname].join(' ').trim(),
      creatorEmail: uploadedBy?.email ?? null,
    }));
  }

  async history(
    patientId: string,
    id: string,
  ): Promise<PatientFileHistoryEntry[]> {
    await this.find(patientId, id);
    const entries = await this.db.patientFileModification.findMany({
      where: { fileId: id },
      orderBy: { id: 'desc' },
    });
    const actorIds = entries.flatMap(({ actorId }) =>
      actorId ? [actorId] : [],
    );
    const users = await this.db.user.findMany({
      where: { id: { in: [...new Set(actorIds)] } },
      select: { id: true, name: true, surname: true, email: true },
    });
    const actors = new Map(
      users.map((user) => [
        user.id,
        [user.name, user.surname].join(' ').trim() || user.email,
      ]),
    );

    return entries.map((entry) => ({
      ...entry,
      actorName: entry.actorId
        ? (actors.get(entry.actorId) ?? entry.actorId)
        : null,
    }));
  }

  async download(
    patientId: string,
    id: string,
    entry?: number,
  ): Promise<PatientFileDownload> {
    const file = await this.find(patientId, id);
    if (entry === undefined) {
      return {
        url: await this.storage.createDownloadUrl(
          file.objectKey,
          file.objectVersionId,
          file.originalFileName,
        ),
      };
    }
    const change = await this.db.patientFileModification.findFirst({
      where: { id: entry, fileId: id },
      select: { name: true, versionId: true },
    });
    if (!change) throw new NotFoundException('Modification not found');

    return {
      url: await this.storage.createDownloadUrl(
        file.objectKey,
        change.versionId,
        change.name,
      ),
    };
  }

  async upload(
    patientId: string,
    actorId: string,
    file: IUploadedDocument,
    name: string,
    contentType: string,
  ): Promise<PatientFileMetadata> {
    await this.requirePatient(patientId);
    return this.saveUpload(
      { id: randomUUID(), patientId, action: 'upload' },
      actorId,
      file,
      name,
      contentType,
    );
  }

  replace(
    patientId: string,
    id: string,
    actorId: string,
    file: IUploadedDocument,
    name: string,
    contentType: string,
  ): Promise<PatientFileMetadata> {
    return this.saveUpload(
      { id, patientId, action: 'replace' },
      actorId,
      file,
      name,
      contentType,
    );
  }

  async rename(
    patientId: string,
    id: string,
    actorId: string,
    name: string,
  ): Promise<PatientFileMetadata> {
    return this.db.$transaction(async (tx) => {
      const file = await this.lockFile(tx, patientId, id);
      this.requireEditable(file);
      if (extname(file.originalFileName) !== extname(name)) {
        throw new BadRequestException('The file extension cannot be changed');
      }
      if (file.originalFileName === name) return metadata(file);
      return metadata(
        await tx.patientFile.update({
          where: { id },
          data: {
            originalFileName: name,
            modifications: {
              create: {
                ...this.change(file, 'rename', actorId),
                name,
              },
            },
          },
        }),
      );
    });
  }

  async restore(
    patientId: string,
    id: string,
    actorId: string,
  ): Promise<PatientFileMetadata> {
    return this.db.$transaction(async (tx) => {
      const file = await this.lockFile(tx, patientId, id);
      if (!file.scheduledDeletionAt) return metadata(file);
      return metadata(
        await tx.patientFile.update({
          where: { id },
          data: {
            scheduledDeletionAt: null,
            modifications: { create: this.change(file, 'restore', actorId) },
          },
        }),
      );
    });
  }

  async remove(
    patientId: string,
    id: string,
    actorId: string,
  ): Promise<PatientFileRemoval> {
    const file = await this.db.$transaction(async (tx) => {
      const file = await this.lockFile(tx, patientId, id);
      return tx.patientFile.update({
        where: { id },
        data: {
          ...(file.scheduledDeletionAt
            ? { purging: true }
            : {
                scheduledDeletionAt: new Date(Date.now() + FILE_RETENTION_MS),
              }),
          modifications: {
            create: this.change(
              file,
              file.scheduledDeletionAt ? 'delete' : 'scheduleDeletion',
              actorId,
            ),
          },
        },
      });
    });
    if (!file.purging) return metadata(file);
    this.logger.log({
      action: 'permanentDeletionRequested',
      fileId: id,
      actorId,
    });
    await this.purge(file);
    return { permanentlyDeleted: true };
  }

  @Cron('0 3 * * *', { timeZone: 'UTC', waitForCompletion: true })
  async purgeDue(): Promise<void> {
    const cutoff = new Date();
    const due = {
      OR: [{ purging: true }, { scheduledDeletionAt: { lte: cutoff } }],
    };
    const files = await this.db.patientFile.findMany({
      where: due,
      select: { id: true, objectKey: true },
    });
    for (const file of files) {
      try {
        const claim = await this.db.patientFile.updateMany({
          where: { id: file.id, ...due },
          data: { purging: true },
        });
        if (claim.count) await this.purge(file);
      } catch (error) {
        this.logger.error('Failed to purge patient file ' + file.id, error);
      }
    }
  }

  private async requirePatient(patientId: string): Promise<void> {
    const patient = await this.db.patient.findUnique({
      where: { id: patientId },
      select: { id: true },
    });

    if (!patient) throw new NotFoundException('Patient not found');
  }

  private async find(patientId: string, id: string): Promise<PatientFile> {
    const file = await this.db.patientFile.findFirst({
      where: { patientId, id, purging: false },
    });
    if (!file) throw new NotFoundException('File not found');
    return file;
  }

  // Serialize edits, restores and deletion claims across server instances.
  private async lockFile(
    tx: Prisma.TransactionClient,
    patientId: string,
    id: string,
  ): Promise<PatientFile> {
    await tx.$queryRaw`SELECT id FROM patient_file WHERE id = ${id} AND "patientId" = ${patientId} FOR UPDATE`;
    const file = await tx.patientFile.findFirst({ where: { id, patientId } });
    if (!file || file.purging) throw new NotFoundException('File not found');
    return file;
  }

  private requireEditable(file: PatientFile): void {
    if (file.scheduledDeletionAt)
      throw new ConflictException('Restore the file before editing');
  }

  private async saveUpload(
    { id, patientId, action }: UploadTarget,
    actorId: string,
    file: IUploadedDocument,
    name: string,
    contentType: string,
  ): Promise<PatientFileMetadata> {
    const existing =
      action === 'replace'
        ? await this.prepareReplacement(patientId, id)
        : undefined;
    const key = existing?.objectKey ?? `${this.filePrefix}/${patientId}/${id}`;
    const uploaded = await this.uploadVersion(key, file.path, contentType);

    try {
      const data = this.buildUploadData(
        action,
        actorId,
        name,
        contentType,
        file.size,
        uploaded.versionId,
      );
      const saved = existing
        ? await this.saveReplacement(existing, data)
        : await this.db.patientFile.create({
            data: {
              ...data,
              id,
              patientId,
              objectKey: key,
              uploadedById: actorId,
            },
          });
      return metadata(saved);
    } catch (error) {
      await this.reconcileUpload(id, uploaded);
      throw error;
    }
  }

  private saveReplacement(
    existing: PatientFile,
    data: UploadData,
  ): Promise<PatientFile> {
    const { id, patientId, objectVersionId } = existing;
    return this.db.$transaction(async (tx) => {
      const current = await this.lockFile(tx, patientId, id);
      this.requireEditable(current);
      if (current.objectVersionId !== objectVersionId) {
        throw new ConflictException(
          'The file was replaced while the upload was in progress',
        );
      }
      return tx.patientFile.update({ where: { id }, data });
    });
  }

  private buildUploadData(
    action: UploadTarget['action'],
    actorId: string,
    name: string,
    contentType: string,
    size: number,
    versionId: string,
  ): UploadData {
    return {
      objectVersionId: versionId,
      originalFileName: name,
      contentType,
      sizeBytes: BigInt(size),
      modifications: {
        create: { action, actorId, name, versionId },
      },
    };
  }

  private async prepareReplacement(
    patientId: string,
    id: string,
  ): Promise<PatientFile> {
    const file = await this.find(patientId, id);
    this.requireEditable(file);
    if (file.objectVersionId) return file;

    // Pin legacy downloads to the old bytes before any replacement can upload.
    const versionId = await this.storage.currentVersion(file.objectKey);
    return this.db.$transaction(async (tx) => {
      const current = await this.lockFile(tx, patientId, id);
      this.requireEditable(current);
      if (current.objectVersionId) return current;

      await tx.patientFileModification.updateMany({
        where: { fileId: id, versionId: null },
        data: { versionId },
      });
      return tx.patientFile.update({
        where: { id },
        data: { objectVersionId: versionId, updatedAt: current.updatedAt },
      });
    });
  }

  private async uploadVersion(
    key: string,
    filePath: string,
    contentType: string,
  ): Promise<UploadedVersion> {
    const { VersionId: versionId } = await this.storage.putFromDisk(
      key,
      filePath,
      contentType,
    );
    if (!versionId || versionId === 'null') {
      throw new ServiceUnavailableException(
        'The patient file bucket requires S3 versioning',
      );
    }
    return { key, versionId };
  }

  private async reconcileUpload(
    id: string,
    { key, versionId }: UploadedVersion,
  ): Promise<void> {
    // A lost commit response can also throw. Keep any version referenced by history.
    try {
      const referenced = await this.db.patientFileModification.count({
        where: { fileId: id, versionId },
      });
      if (!referenced) await this.storage.deleteVersion(key, versionId);
    } catch (error) {
      this.logger.error('Failed to reconcile uploaded version ' + id, error);
    }
  }

  private change(
    file: PatientFile,
    action: string,
    actorId: string,
  ): Pick<PatientFileModification, 'action' | 'name' | 'versionId'> & {
    actorId: string;
  } {
    return {
      action,
      actorId,
      name: file.originalFileName,
      versionId: file.objectVersionId,
    };
  }

  private async purge(
    file: Pick<PatientFile, 'id' | 'objectKey'>,
  ): Promise<void> {
    await this.storage.purge(file.objectKey);
    await this.db.patientFile.deleteMany({
      where: { id: file.id, purging: true },
    });
  }
}
