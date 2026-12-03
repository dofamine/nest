import { IPatientNote } from '../../../../../../core/models/patient-note.model';

export type TNoteDialog =
  { mode: 'create' } | { mode: 'edit' | 'delete'; note: IPatientNote };
