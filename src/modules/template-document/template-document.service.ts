import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { constants, type ReadStream } from 'node:fs';
import { copyFile, mkdir, open, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { PrismaService } from '../../core/configs/prisma/prisma.service.js';
import type { Prisma } from '../../generated/prisma/client.js';

const templateDocumentSelection = {
  id: true,
  originalFileName: true,
  displayName: true,
  sizeBytes: true,
  createdAt: true,
  uploadedBy: { select: { name: true, surname: true, email: true } },
} satisfies Prisma.TemplateDocumentSelect;

export type TTemplateDocument = Prisma.TemplateDocumentGetPayload<{
  select: typeof templateDocumentSelection;
}>;

export interface ITemplateDocumentContent {
  originalFileName: string;
  contentType: string;
  sizeBytes: number;
  stream: ReadStream;
}

@Injectable()
export class TemplateDocumentService {
  private readonly storageDirectory: string;

  constructor(
    private readonly prismaService: PrismaService,
    configService: ConfigService,
  ) {
    this.storageDirectory = resolve(
      configService.get<string>('TEMPLATE_DOCUMENT_STORAGE_DIR')?.trim() ||
        'var/template-documents',
    );
  }

  getTemplateDocuments(): Promise<TTemplateDocument[]> {
    return this.prismaService.templateDocument.findMany({
      select: templateDocumentSelection,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    });
  }

  async createTemplateDocument(
    sourcePath: string,
    data: Omit<Prisma.TemplateDocumentUncheckedCreateInput, 'id' | 'createdAt'>,
  ): Promise<TTemplateDocument> {
    const id = randomUUID();
    const filePath = join(this.storageDirectory, id);

    await mkdir(this.storageDirectory, { recursive: true, mode: 0o700 });
    await copyFile(sourcePath, filePath, constants.COPYFILE_EXCL);

    try {
      return await this.prismaService.templateDocument.create({
        data: { ...data, id },
        select: templateDocumentSelection,
      });
    } catch (error) {
      await rm(filePath, { force: true });
      throw error;
    }
  }

  async getTemplateDocumentContent(
    id: string,
  ): Promise<ITemplateDocumentContent> {
    const document = await this.prismaService.templateDocument.findUnique({
      where: { id },
      select: { originalFileName: true, contentType: true, sizeBytes: true },
    });
    if (!document) throw new NotFoundException('Template document not found');

    try {
      const file = await open(
        join(this.storageDirectory, id.toLowerCase()),
        'r',
      );
      return { ...document, stream: file.createReadStream() };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new NotFoundException('Template document file not found');
      }
      throw error;
    }
  }

  async deleteTemplateDocument(id: string): Promise<void> {
    await this.prismaService.$transaction(
      async (transaction): Promise<void> => {
        const { count } = await transaction.templateDocument.deleteMany({
          where: { id },
        });
        if (!count) throw new NotFoundException('Template document not found');

        await rm(join(this.storageDirectory, id.toLowerCase()), {
          force: true,
        });
      },
    );
  }
}
