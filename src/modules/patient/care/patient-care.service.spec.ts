import { describe, expect, it, vi } from 'vitest';
import type { PrismaService } from '../../../core/configs/prisma/prisma.service.js';
import { PatientCareService } from './patient-care.service.js';

function setup() {
  const patientCare = {
    create: vi.fn(),
    update: vi.fn(),
    findUniqueOrThrow: vi.fn(),
  };
  return {
    patientCare,
    service: new PatientCareService({
      patientCare,
    } as unknown as PrismaService),
  };
}

describe('PatientCareService', () => {
  it('returns the complete care record on create, get and partial update', async () => {
    const { patientCare, service } = setup();
    const entry = { treatments: ['logo' as const], frequency: 'weekly' };
    const care = {
      id: 'care',
      patientId: 'p',
      diagnosis: null,
      diagnosisDate: null,
      notes: null,
      treatments: [{ id: 't', patientCareId: 'care', ...entry }],
    };
    const updated = { ...care, notes: 'Follow-up' };
    patientCare.create.mockResolvedValue(care);
    patientCare.findUniqueOrThrow.mockResolvedValue(care);
    patientCare.update.mockResolvedValue(updated);

    await expect(
      service.create('p', { treatments: [entry] }),
    ).resolves.toStrictEqual(care);
    await expect(service.get('p')).resolves.toStrictEqual(care);
    await expect(
      service.update('p', { notes: 'Follow-up' }),
    ).resolves.toStrictEqual(updated);
    expect(patientCare.update.mock.calls[0][0].include).toEqual({
      treatments: { orderBy: { id: 'asc' } },
    });
  });

  it('creates care and its treatments together and includes them on reads', async () => {
    const { patientCare, service } = setup();
    const treatments = [{ treatments: ['logo' as const], frequency: 'weekly' }];
    await service.create('p', { diagnosisDate: '2024-05-01', treatments });
    const include = { treatments: { orderBy: { id: 'asc' } } };
    expect(patientCare.create).toHaveBeenCalledWith({
      data: {
        diagnosisDate: new Date('2024-05-01'),
        treatments: { create: treatments },
        patient: { connect: { id: 'p' } },
      },
      include,
    });
    await service.get('p');
    expect(patientCare.findUniqueOrThrow).toHaveBeenCalledWith({
      where: { patientId: 'p' },
      include,
    });
  });

  it('adds new treatments and updates existing IDs within the same care record', async () => {
    const { patientCare, service } = setup();
    const entry = { treatments: ['logo' as const], frequency: 'daily' };
    await service.update('p', {
      treatments: [entry, { id: 't', frequency: 'weekly' }],
    });
    expect(patientCare.update.mock.calls[0][0]).toMatchObject({
      where: { patientId: 'p' },
      data: {
        treatments: {
          create: [entry],
          update: [{ where: { id: 't' }, data: { frequency: 'weekly' } }],
        },
      },
    });
  });

  it('preserves treatments when omitted and deletes the related rows when null', async () => {
    const { patientCare, service } = setup();
    await service.update('p', { diagnosisDate: null });
    expect(patientCare.update.mock.calls[0][0].data.diagnosisDate).toBeNull();
    expect(patientCare.update.mock.calls[0][0].data.treatments).toBeUndefined();
    await service.update('p', { treatments: null });
    expect(patientCare.update.mock.calls[1][0].data.treatments).toEqual({
      deleteMany: {},
    });
  });

  it('rejects repeated treatment IDs before writing', () => {
    const { patientCare, service } = setup();
    expect(() =>
      service.update('p', {
        treatments: [
          { id: 't', frequency: 'weekly' },
          { id: 't', frequency: 'daily' },
        ],
      }),
    ).toThrow('Each treatment ID can appear only once.');
    expect(patientCare.update).not.toHaveBeenCalled();
  });

  it('rejects an incomplete new treatment before writing', () => {
    const { patientCare, service } = setup();
    expect(() =>
      service.update('p', { treatments: [{ frequency: 'daily' }] }),
    ).toThrow('New treatments require');
    expect(patientCare.update).not.toHaveBeenCalled();
  });
});
