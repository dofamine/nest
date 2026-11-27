import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';

export async function patientQuery<T>(
  query: PromiseLike<T>,
  resource: string,
  conflict = 'Resource already exists',
): Promise<T> {
  try {
    return await query;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025' || error.code === 'P2017')
        throw new NotFoundException(resource + ' not found');
      if (error.code === 'P2002' || error.code === 'P2014')
        throw new ConflictException(conflict);
      if (error.code === 'P2034')
        throw new ConflictException('Concurrent update. Retry the request.');
      if (error.code === 'P2003')
        throw new BadRequestException('Referenced record does not exist');
    }
    throw error;
  }
}
