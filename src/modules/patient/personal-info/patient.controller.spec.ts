import { describe, expect, it, vi } from 'vitest';
import type { TSessionUser } from '../../../shared/types/session-user.js';
import type { PatientService } from './patient.service.js';
import { PatientController } from './patient.controller.js';

describe('PatientController', () => {
  it('passes the session user ID to patient creation', async () => {
    const createPatient = vi.fn().mockResolvedValue({ id: 'p' });
    const controller = new PatientController({
      createPatient,
    } as unknown as PatientService);
    const payload = {
      name: 'Test',
      surname: 'Patient',
      birthday: '2000-01-01',
      birthPlace: 'Rome',
      residentPlace: 'Rome',
      residentAddress: 'A',
      livingAddress: 'B',
      fiscalCode: 'ABC',
    };
    await expect(
      controller.createPatient(payload, { id: 'user' } as TSessionUser),
    ).resolves.toEqual({ id: 'p' });
    expect(createPatient).toHaveBeenCalledWith(payload, 'user');
  });
});
