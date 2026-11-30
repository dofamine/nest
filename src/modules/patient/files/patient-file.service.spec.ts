import { ConflictException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { describe, expect, it, vi } from 'vitest';
import type { PrismaService } from '../../../core/configs/prisma/prisma.service.js';
import type { S3StorageService } from '../../../core/configs/s3/s3-storage.service.js';
import type { PatientFile } from '../../../generated/prisma/client.js';
import { PatientFileService } from './patient-file.service.js';

const document = {
  originalname: 'notes.pdf',
  path: '/tmp/notes.pdf',
  size: 20,
};
const contentType = 'application/pdf';
const original: PatientFile = {
  id: 'file',
  patientId: 'patient',
  objectKey: 'patient-files/patient/file',
  objectVersionId: 'original',
  originalFileName: 'notes.pdf',
  contentType,
  sizeBytes: 20n,
  createdAt: new Date(0),
  updatedAt: new Date(0),
  uploadedById: 'author',
  scheduledDeletionAt: null,
  purging: false,
};

function setup(file = original) {
  let current = file;
  let inTransaction = false;
  const patientFile = {
    findFirst: vi.fn(async () => current),
    create: vi.fn(async ({ data }: { data: PatientFile }) => data),
    update: vi.fn(async ({ data }: { data: Partial<PatientFile> }) => {
      current = { ...current, ...data };
      return current;
    }),
  };
  const patientFileModification = {
    count: vi.fn(async () => 0),
    updateMany: vi.fn(async () => ({ count: 1 })),
  };
  const tx = {
    $queryRaw: vi.fn(),
    patientFile,
    patientFileModification,
  };
  const db = {
    patient: { findUnique: vi.fn(async () => ({ id: 'patient' })) },
    patientFile,
    patientFileModification,
    $transaction: vi.fn(
      async (run: (client: typeof tx) => Promise<unknown>) => {
        inTransaction = true;
        try {
          return await run(tx);
        } finally {
          inTransaction = false;
        }
      },
    ),
  };
  const storage = {
    currentVersion: vi.fn(async () => 'legacy'),
    deleteVersion: vi.fn(),
    putFromDisk: vi.fn(async () => ({ VersionId: 'uploaded' })),
  };
  const service = new PatientFileService(
    db as unknown as PrismaService,
    storage as unknown as S3StorageService,
    new ConfigService({ S3_PATIENT_FILES_PREFIX: 'patient-files' }),
  );
  return {
    db,
    storage,
    current: () => current,
    inTransaction: () => inTransaction,
    upload: () =>
      service.upload('patient', 'author', document, 'notes.pdf', contentType),
    replace: () =>
      service.replace(
        'patient',
        'file',
        'author',
        document,
        'notes.pdf',
        contentType,
      ),
  };
}

describe('PatientFileService uploads', () => {
  it('uploads to S3 before creating the file and history in one Prisma call', async () => {
    const { db, storage, upload } = setup();
    storage.putFromDisk.mockImplementationOnce(async () => {
      expect(db.patientFile.create).not.toHaveBeenCalled();
      return { VersionId: 'new' };
    });

    await expect(upload()).resolves.toMatchObject({ objectVersionId: 'new' });
    expect(db.$transaction).not.toHaveBeenCalled();
    expect(db.patientFile.create).toHaveBeenCalledTimes(1);
    expect(db.patientFile.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        patientId: 'patient',
        objectVersionId: 'new',
        modifications: {
          create: expect.objectContaining({
            action: 'upload',
            versionId: 'new',
          }),
        },
      }),
    });
  });

  it('pins legacy downloads before overwriting and keeps S3 calls outside transactions', async () => {
    const { current, db, inTransaction, storage, replace } = setup({
      ...original,
      objectVersionId: null,
    });
    storage.currentVersion.mockImplementationOnce(async () => {
      expect(inTransaction()).toBe(false);
      return 'legacy';
    });
    storage.putFromDisk.mockImplementationOnce(async () => {
      expect(inTransaction()).toBe(false);
      expect(current().objectVersionId).toBe('legacy');
      expect(current().updatedAt).toEqual(original.updatedAt);
      expect(db.patientFileModification.updateMany).toHaveBeenCalledWith({
        where: { fileId: 'file', versionId: null },
        data: { versionId: 'legacy' },
      });
      return { VersionId: 'replacement' };
    });

    await expect(replace()).resolves.toMatchObject({
      objectVersionId: 'replacement',
    });
    expect(db.$transaction).toHaveBeenCalledTimes(2);
  });

  it('rejects a stale replacement and deletes only its unreferenced version', async () => {
    const { current, db, inTransaction, storage, replace } = setup();
    storage.putFromDisk
      .mockImplementationOnce(async () => {
        expect(inTransaction()).toBe(false);
        await expect(replace()).resolves.toMatchObject({
          objectVersionId: 'winner',
        });
        return { VersionId: 'stale' };
      })
      .mockResolvedValueOnce({ VersionId: 'winner' });

    await expect(replace()).rejects.toBeInstanceOf(ConflictException);
    expect(current().objectVersionId).toBe('winner');
    expect(db.patientFile.update).toHaveBeenCalledTimes(1);
    expect(storage.deleteVersion).toHaveBeenCalledExactlyOnceWith(
      original.objectKey,
      'stale',
    );
  });

  it('rejects replacement if deletion is scheduled while the upload is running', async () => {
    const { db, storage, replace } = setup();
    storage.putFromDisk.mockImplementationOnce(async () => {
      db.patientFile.findFirst.mockResolvedValueOnce({
        ...original,
        scheduledDeletionAt: new Date(),
      });
      return { VersionId: 'uploaded' };
    });

    await expect(replace()).rejects.toThrow('Restore the file before editing');
    expect(db.patientFile.update).not.toHaveBeenCalled();
    expect(storage.deleteVersion).toHaveBeenCalledExactlyOnceWith(
      original.objectKey,
      'uploaded',
    );
  });

  it.each([0, 1])(
    'reconciles an unsuccessful create response with %i history references',
    async (references) => {
      const { db, storage, upload } = setup();
      const error = new Error('Create response was lost');
      db.patientFile.create.mockRejectedValueOnce(error);
      db.patientFileModification.count.mockResolvedValueOnce(references);

      await expect(upload()).rejects.toBe(error);
      const { id, objectKey } = db.patientFile.create.mock.calls[0][0].data;
      expect(db.patientFileModification.count).toHaveBeenCalledWith({
        where: { fileId: id, versionId: 'uploaded' },
      });
      if (references) {
        expect(storage.deleteVersion).not.toHaveBeenCalled();
      } else {
        expect(storage.deleteVersion).toHaveBeenCalledExactlyOnceWith(
          objectKey,
          'uploaded',
        );
      }
    },
  );
});
