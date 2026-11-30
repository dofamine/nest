import {
  GetObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
  DeleteObjectsCommand,
  ListObjectVersionsCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createReadStream } from 'node:fs';

@Injectable()
export class S3StorageService implements OnModuleDestroy {
  private readonly client: S3Client;

  constructor(private readonly configService: ConfigService) {
    this.client = new S3Client({
      region: this.configService.get<string>('AWS_REGION'),
    });
  }

  async putFromDisk(key: string, filePath: string, contentType: string) {
    const bucket = this.configService.getOrThrow<string>(
      'S3_PATIENT_FILES_BUCKET',
    );
    const upload = new Upload({
      client: this.client,
      params: {
        Bucket: bucket,
        Key: key,
        Body: createReadStream(filePath),
        ContentType: contentType,
      },
      partSize: 8 * 1024 * 1024,
      queueSize: 2,
      leavePartsOnError: false,
    });

    return upload.done();
  }

  private get bucket() {
    return this.configService.getOrThrow<string>('S3_PATIENT_FILES_BUCKET');
  }

  async currentVersion(key: string) {
    const object = await this.client.send(
      new HeadObjectCommand({ Bucket: this.bucket, Key: key }),
    );
    return object.VersionId ?? 'null';
  }

  async deleteVersion(key: string, version: string) {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
        VersionId: version,
      }),
    );
  }

  async purge(key: string) {
    // Each successful deletion advances the first page. Other keys may share this prefix.
    for (;;) {
      const page = await this.client.send(
        new ListObjectVersionsCommand({ Bucket: this.bucket, Prefix: key }),
      );
      const objects = [...(page.Versions ?? []), ...(page.DeleteMarkers ?? [])]
        .filter((entry) => entry.Key === key)
        .map((entry) => ({ Key: key, VersionId: entry.VersionId! }));
      if (!objects.length) return;
      const result = await this.client.send(
        new DeleteObjectsCommand({
          Bucket: this.bucket,
          Delete: { Objects: objects, Quiet: true },
        }),
      );
      if (result.Errors?.length)
        throw new Error('Failed to delete S3 object versions');
    }
  }

  createDownloadUrl(
    key: string,
    versionId?: string | null,
    name?: string,
  ): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.configService.getOrThrow<string>('S3_PATIENT_FILES_BUCKET'),
      Key: key,
      VersionId: versionId ?? undefined,
      ResponseContentDisposition: name
        ? `attachment; filename*=UTF-8''${encodeURIComponent(name).replace(/['()*]/g, (c) => '%' + c.charCodeAt(0).toString(16))}`
        : 'attachment',
    });

    return getSignedUrl(this.client, command, { expiresIn: 60 });
  }

  onModuleDestroy(): void {
    this.client.destroy();
  }
}
