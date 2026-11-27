import { describe, expect, it, vi } from 'vitest';
import type { PatientContactService } from './patient-contact.service.js';
import { PatientContactController } from './patient-contact.controller.js';

describe('PatientContactController', () => {
  it('passes both route IDs when updating a contact', () => {
    const update = vi.fn();
    const contacts = new PatientContactController({
      update,
    } as unknown as PatientContactService);
    contacts.update('p', 'c', { notes: null });
    expect(update).toHaveBeenCalledWith('p', 'c', { notes: null });
  });
});
