import { ConfigService } from '@nestjs/config';
import { S3Client } from '@aws-sdk/client-s3';
import { afterEach, expect, it, vi } from 'vitest';
import { S3StorageService } from './s3-storage.service.js';

afterEach(() => vi.restoreAllMocks());

it('purges every exact-key version and delete marker across batches', async () => {
  const key = 'patients/p/files/f';
  const sibling = { Key: key + '2', VersionId: 'keep' };
  const send = vi
    .spyOn(S3Client.prototype, 'send')
    .mockResolvedValueOnce({
      Versions: [{ Key: key, VersionId: '1' }],
      IsTruncated: true,
    })
    .mockResolvedValueOnce({})
    .mockResolvedValueOnce({
      Versions: [sibling],
      DeleteMarkers: [{ Key: key, VersionId: 'marker' }],
    })
    .mockResolvedValueOnce({})
    .mockResolvedValueOnce({ Versions: [sibling] });
  const storage = new S3StorageService(
    new ConfigService({ S3_PATIENT_FILES_BUCKET: 'test' }),
  );
  await storage.purge(key);
  for (const [index, version] of [
    [1, '1'],
    [3, 'marker'],
  ] as const) {
    expect(send.mock.calls[index][0].input).toMatchObject({
      Delete: { Objects: [{ Key: key, VersionId: version }] },
    });
  }
  expect(send).toHaveBeenCalledTimes(5);
});

it('propagates per-version deletion failures so the purge can be retried', async () => {
  vi.spyOn(S3Client.prototype, 'send')
    .mockResolvedValueOnce({ Versions: [{ Key: 'k', VersionId: '1' }] })
    .mockResolvedValueOnce({ Errors: [{ Code: 'AccessDenied' }] });
  const storage = new S3StorageService(
    new ConfigService({ S3_PATIENT_FILES_BUCKET: 'test' }),
  );
  await expect(storage.purge('k')).rejects.toThrow('Failed to delete');
});
