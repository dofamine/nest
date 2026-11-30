import {
  BadRequestException,
  UnsupportedMediaTypeException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { fileTypeFromFile } from 'file-type';
import { tmpdir } from 'node:os';
import { extname } from 'node:path';
import { createReadStream } from 'node:fs';

export const DocumentUploadInterceptor = FileInterceptor('file', {
  dest: tmpdir(),
  limits: { fileSize: 50 * 1024 * 1024, files: 1, fields: 0 },
});

export interface IUploadedDocument {
  path: string;
  originalname: string;
  size: number;
}

export function displayName(value: unknown) {
  if (
    typeof value !== 'string' ||
    !value.trim() ||
    value.trim().length > 1024 ||
    // eslint-disable-next-line no-control-regex -- reject control characters in download names
    /[\x00-\x1f\x7f/\\]/u.test(value)
  ) {
    throw new BadRequestException(
      'Expected a file name of 1 to 1024 characters without path separators or control characters',
    );
  }
  return value.trim();
}

async function hasWordStream(path: string) {
  // Legacy Office formats share a container signature. Word uses this directory entry.
  const signature = Buffer.from('WordDocument\0', 'utf16le');
  let tail = Buffer.alloc(0);
  for await (const chunk of createReadStream(path)) {
    const data = Buffer.concat([tail, chunk as Buffer]);
    if (data.includes(signature)) return true;
    tail = data.subarray(-(signature.length - 1));
  }
  return false;
}

export async function documentType(file: IUploadedDocument) {
  const ext = extname(file.originalname).toLowerCase();
  const type = await fileTypeFromFile(file.path).catch(() => {});
  if (
    (ext === '.pdf' && type?.ext === 'pdf') ||
    (ext === '.docx' && type?.ext === 'docx')
  )
    return type.mime;
  if (ext === '.doc' && type?.ext === 'cfb' && (await hasWordStream(file.path)))
    return 'application/msword';
  throw new UnsupportedMediaTypeException(
    'Expected a PDF, DOC, or DOCX document',
  );
}
