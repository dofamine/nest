import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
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

  createDownloadUrl(key: string): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.configService.getOrThrow<string>('S3_PATIENT_FILES_BUCKET'),
      Key: key,
      ResponseContentDisposition: 'attachment',
    });

    return getSignedUrl(this.client, command, { expiresIn: 60 });
  }

  onModuleDestroy(): void {
    this.client.destroy();
  }
}
