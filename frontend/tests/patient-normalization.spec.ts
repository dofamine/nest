import '@angular/compiler';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import {
  EActivity,
  ETreatment,
  PatientModel,
  PatientPreviewModel,
} from '../src/app/core/models/patient.model';
import { PatientService } from '../src/app/core/services/patient.service';

const response = {
  id: 'patient-1',
  name: ' Jane ',
  surname: ' Doe ',
  fiscalCode: ' ABC123 ',
  birthday: '2000-01-02T00:00:00.000Z',
  email: null,
  residentAddress: ' Resident street ',
  livingAddress: ' Living street ',
  birthPlace: ' Rome ',
  phoneNumber: null,
  notes: null,
  profession: null,
  class: null,
  diagnosis: '',
  treatmentNotes: ' Weekly check-in ',
  treatments: [],
  activity: EActivity.none,
};

describe('PatientService normalization', () => {
  it('returns a detail model ready to reset a non-nullable form', async () => {
    const http = { get: vi.fn(() => of(response)) };
    const patient = await new PatientService(
      http as unknown as HttpClient,
    ).getPatient('patient-1');
    expect(patient).toBeInstanceOf(PatientModel);
    expect(patient).toMatchObject({
      name: 'Jane',
      surname: 'Doe',
      birthday: '2000-01-02',
      email: '',
      residentAddress: 'Resident street',
      livingAddress: 'Living street',
      birthPlace: 'Rome',
      phoneNumber: '',
      notes: '',
      treatmentNotes: 'Weekly check-in',
      contacts: [],
      school: null,
    });
    expect(response.name).toBe(' Jane ');
    expect(response.birthday).toBe('2000-01-02T00:00:00.000Z');
  });

  it('normalizes create data, excludes server fields and normalizes the saved response', async () => {
    const http = {
      post: vi.fn((_url: string, _payload: unknown) => of(response)),
    };
    const input = new PatientModel(response);
    input.name = ' Jane ';
    input.email = '  ';
    input.notes = ' Some notes ';
    input.diagnosis = ' Diagnosis ';
    input.treatmentNotes = ' Follow up next week ';
    const saved = await new PatientService(
      http as unknown as HttpClient,
    ).createPatient(input);
    const payload = http.post.mock.calls[0]?.[1];
    expect(payload).toEqual({
      name: 'Jane',
      surname: 'Doe',
      fiscalCode: 'ABC123',
      birthday: '2000-01-02',
      email: null,
      residentAddress: 'Resident street',
      livingAddress: 'Living street',
      birthPlace: 'Rome',
      phoneNumber: null,
      notes: 'Some notes',
      profession: null,
      class: null,
      diagnosis: 'Diagnosis',
      diagnosisDate: null,
      treatmentNotes: 'Follow up next week',
      treatments: [],
      activity: EActivity.none,
    });
    expect(saved).toBeInstanceOf(PatientModel);
    expect(saved.email).toBe('');
    expect(input.name).toBe(' Jane ');
  });

  it('applies the same normalization to updates and retains treatment groups', async () => {
    const patientClass = { class: '2B', section: 'A', date: '2026-09-01' };
    const treatments = [
      { types: [ETreatment.logo, ETreatment.npa], frequency: 'Weekly' },
    ];
    const http = {
      patch: vi.fn(() =>
        of({
          ...response,
          activity: EActivity.student,
          class: patientClass,
          treatmentNotes: null,
          treatments,
        }),
      ),
    };
    const input = new PatientModel({
      ...response,
      activity: EActivity.student,
      class: patientClass,
      diagnosisDate: '2026-11-24',
      treatmentNotes: '',
      treatments,
    });
    const saved = await new PatientService(
      http as unknown as HttpClient,
    ).updatePatient('patient/1', input);
    expect(http.patch).toHaveBeenCalledWith(
      '/api/patients/patient%2F1',
      expect.objectContaining({
        birthday: '2000-01-02',
        activity: EActivity.student,
        class: patientClass,
        diagnosisDate: '2026-11-24',
        treatmentNotes: null,
        treatments,
      }),
    );
    expect(saved.activity).toBe(EActivity.student);
    expect(saved.treatmentNotes).toBe('');
    expect(saved.treatments).toEqual(treatments);
  });

  it('normalizes the full list while preserving school summaries', async () => {
    const school = { id: 'school-1', name: 'School' };
    const http = {
      get: vi.fn(() => of([{ ...response, school }])),
    };
    const patients = await new PatientService(
      http as unknown as HttpClient,
    ).getPatients();
    expect(http.get).toHaveBeenCalledWith('/api/patients');
    expect(patients[0]).toBeInstanceOf(PatientPreviewModel);
    expect(patients[0]).toMatchObject({
      name: 'Jane',
      birthday: '2000-01-02',
      email: '',
      school,
    });
  });
});
