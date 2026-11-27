import { describe, expect, it, vi } from 'vitest';
import type { PatientActivityService } from './patient-activity.service.js';
import { PatientActivityController } from './patient-activity.controller.js';

describe('PatientActivityController', () => {
  it('passes nested class changes to the activity service', () => {
    const update = vi.fn();
    const controller = new PatientActivityController({
      update,
    } as unknown as PatientActivityService);
    const payload = { classInfo: { section: 'B' } };
    controller.update('p', payload);
    expect(update).toHaveBeenCalledWith('p', payload);
  });
});
