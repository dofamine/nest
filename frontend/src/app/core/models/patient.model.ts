// @ts-ignore
import { EActivity, EPatientStatus, ETreatment } from '@prisma-shared/enums';
import { IPatientContact } from './contact.model';

export interface IPatientTreatment {
  types: ETreatment[];
  frequency: string;
}

export interface IPatientClass {
  class: string;
  section?: string | null;
  date: string;
}

export interface ICreatePatientPayload {
  name: string;
  surname: string;
  fiscalCode: string;
  birthday: string | null;
  email: string | null;
  diagnosis: string;
  diagnosisDate: string | null;
  treatments?: IPatientTreatment[];
  treatmentNotes?: string | null;
  activity: EActivity;
  residentAddress: string;
  livingAddress: string;
  birthPlace: string;
  phoneNumber: string | null;
  notes: string | null;
  class?: IPatientClass | null;
  schoolId?: string | null;
  profession?: string | null;
}

export type TUpdatePatientPayload = Partial<ICreatePatientPayload>;

export interface IPatientPreview {
  id: string;
  name: string;
  surname: string;
  fiscalCode: string;
  birthday: string | null;
  email: string | null;
  treatments?: IPatientTreatment[];
  activity: EActivity;
  status: EPatientStatus;
  createdAt: string;
  school: { id: string; name: string; number: string } | null;
}

export class PatientPreviewModel implements IPatientPreview {
  id: string;
  name: string;
  surname: string;
  fiscalCode: string;
  birthday: string;
  email: string;
  treatments: IPatientTreatment[];
  activity: EActivity;
  status: EPatientStatus;
  createdAt: string;
  school: IPatientPreview['school'];

  constructor(props: Partial<IPatientPreview> = {}) {
    this.id = props.id ?? '';
    this.name = props.name?.trim() ?? '';
    this.surname = props.surname?.trim() ?? '';
    this.fiscalCode = props.fiscalCode?.trim() ?? '';
    this.birthday = props.birthday?.slice(0, 10) ?? '';
    this.email = props.email?.trim() ?? '';
    this.treatments = props.treatments ?? [];
    this.activity = props.activity ?? EActivity.none;
    this.createdAt = props.createdAt ?? '';
    this.school = props.school ?? null;
    this.status = props.status ?? EPatientStatus.pending;
  }
}

export interface IPatient extends Omit<IPatientPreview, 'school'> {
  residentAddress: string;
  livingAddress: string;
  birthPlace: string;
  phoneNumber: string | null;
  notes: string | null;
  diagnosis: string;
  diagnosisDate: string | null;
  treatmentNotes: string | null;
  class: IPatientClass | null;
  profession: string | null;
  schoolId: string | null;
  contacts: IPatientContact[];
  createdBy: { id: string; name: string; surname: string; email: string };
}

export class PatientModel implements IPatient {
  residentAddress: string;
  livingAddress: string;
  birthPlace: string;
  phoneNumber: string;
  notes: string;
  diagnosis: string;
  diagnosisDate: string;
  treatmentNotes: string;
  class: IPatientClass | null;
  profession: string;
  schoolId: string | null;
  contacts: IPatientContact[];
  createdBy: IPatient['createdBy'];
  activity: EActivity;
  birthday: string;
  createdAt: string;
  email: string;
  fiscalCode: string;
  id: string;
  name: string;
  status: EPatientStatus;
  surname: string;
  treatments: IPatientTreatment[];

  constructor(props: Partial<IPatient> = {}) {
    this.residentAddress = props.residentAddress?.trim() ?? '';
    this.livingAddress = props.livingAddress?.trim() ?? '';
    this.birthPlace = props.birthPlace?.trim() ?? '';
    this.phoneNumber = props.phoneNumber?.trim() ?? '';
    this.notes = props.notes?.trim() ?? '';
    this.diagnosis = props.diagnosis?.trim() ?? '';
    this.diagnosisDate = props.diagnosisDate?.slice(0, 10) ?? '';
    this.treatmentNotes = props.treatmentNotes?.trim() ?? '';
    this.class = props.class ?? null;
    this.profession = props.profession?.trim() ?? '';
    this.schoolId = props.schoolId ?? null;
    this.contacts = props.contacts ?? [];
    this.createdBy = props.createdBy ?? {
      id: '',
      name: '',
      surname: '',
      email: '',
    };
    this.activity = props.activity ?? EActivity.none;
    this.birthPlace = props.birthPlace?.trim() ?? '';
    this.createdAt = props.createdAt ?? '';
    this.email = props.email?.trim() ?? '';
    this.birthday = props.birthday?.slice(0, 10) ?? '';
    this.phoneNumber = props.phoneNumber?.trim() ?? '';
    this.fiscalCode = props.fiscalCode?.trim() ?? '';
    this.id = props.id?.trim() ?? '';
    this.treatments = props.treatments ?? [];
    this.name = props.name?.trim() ?? '';
    this.surname = props.surname?.trim() ?? '';
    this.status = props.status ?? EPatientStatus.pending;
  }
}
