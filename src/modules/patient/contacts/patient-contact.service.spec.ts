import { describe, expect, it, vi } from 'vitest';
import type { PrismaService } from '../../../core/configs/prisma/prisma.service.js';
import { PatientContactService } from './patient-contact.service.js';

describe('PatientContactService', () => {
  it('normalizes new contact data and returns the updated contact list', async () => {
    const payload = {
      name: 'Test',
      surname: 'Contact',
      email: 'TEST@example.org',
      fiscalCode: '',
      birthday: '1980-01-01',
      birthPlace: 'Rome',
      residentPlace: 'Milan',
      livingAddress: 'Via Roma 1',
      phoneNumber: '12345678',
      profession: 'teacher',
      relation: 'parent',
    };
    const contacts = [{ id: 'c' }];
    const update = vi.fn().mockResolvedValue({ contacts });
    const service = new PatientContactService({
      patient: { update },
    } as unknown as PrismaService);
    await expect(service.create('p', payload)).resolves.toEqual(contacts);
    expect(update.mock.calls[0][0]).toMatchObject({
      where: { id: 'p' },
      data: {
        contacts: {
          create: {
            ...payload,
            email: 'test@example.org',
            fiscalCode: null,
            birthday: new Date(payload.birthday),
          },
        },
      },
    });
  });

  it('scopes contact lookup, update and deletion to the given patient', async () => {
    const patientContact = { findUniqueOrThrow: vi.fn(), update: vi.fn() };
    const patient = { update: vi.fn().mockResolvedValue({ contacts: [] }) };
    const service = new PatientContactService({
      patient,
      patientContact,
    } as unknown as PrismaService);
    const where = { id: 'c', patientId: 'p' };
    await service.get('p', 'c');
    expect(patientContact.findUniqueOrThrow).toHaveBeenCalledWith({ where });
    await service.update('p', 'c', {
      residentPlace: 'Rome',
      livingAddress: 'Via Roma 2',
    });
    expect(patientContact.update.mock.calls[0][0]).toMatchObject({
      where,
      data: { residentPlace: 'Rome', livingAddress: 'Via Roma 2' },
    });
    await expect(service.remove('p', 'c')).resolves.toEqual([]);
    expect(patient.update.mock.calls[0][0]).toMatchObject({
      where: { id: 'p' },
      data: { contacts: { delete: { id: 'c' } } },
    });
  });
});
