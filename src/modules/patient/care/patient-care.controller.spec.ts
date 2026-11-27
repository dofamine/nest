import { describe, expect, it, vi } from 'vitest';
import type { PatientCareService } from './patient-care.service.js';
import { PatientCareController } from './patient-care.controller.js';

describe('PatientCareController', () => {
  it('passes nested treatment changes to the care service', () => {
    const update = vi.fn();
    const care = new PatientCareController({
      update,
    } as unknown as PatientCareService);
    care.update('p', { treatments: null });
    expect(update).toHaveBeenCalledWith('p', { treatments: null });
  });
});
