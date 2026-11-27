import 'reflect-metadata';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { UpdatePatientDto } from './update-patient.dto.js';

const pipe = new ValidationPipe({ whitelist: true, transform: true });
const metadata = { type: 'body', metatype: UpdatePatientDto } as const;

describe('patient email validation', () => {
  it.each([false, 0])('rejects a non-string email value %j', async (email) => {
    await expect(pipe.transform({ email }, metadata)).rejects.toThrow(
      BadRequestException,
    );
  });

  it.each([null, '', 'patient@example.org'])(
    'accepts email value %j',
    async (email) => {
      await expect(pipe.transform({ email }, metadata)).resolves.toMatchObject({
        email,
      });
    },
  );
});
