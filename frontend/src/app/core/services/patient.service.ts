import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom, map } from 'rxjs';
import {
  ICreatePatientPayload,
  IPatient,
  IPatientPreview,
  PatientModel,
  PatientPreviewModel,
  TUpdatePatientPayload,
} from '../models/patient.model';
import { ICreateContact, IPatientContact } from '../models/contact.model';

@Injectable({ providedIn: 'root' })
export class PatientService {
  constructor(private readonly http: HttpClient) {}

  async createPatient(payload: ICreatePatientPayload): Promise<PatientModel> {
    return await firstValueFrom(
      this.http
        .post<IPatient>('/api/patients', payload)
        .pipe(map((res) => new PatientModel(res))),
    );
  }

  async updatePatient(
    id: string,
    payload: TUpdatePatientPayload,
  ): Promise<PatientModel> {
    return await firstValueFrom(
      this.http
        .patch<IPatient>(`/api/patients/${encodeURIComponent(id)}`, payload)
        .pipe(map((res) => new PatientModel(res))),
    );
  }

  async getPatients(): Promise<PatientPreviewModel[]> {
    const patients = await firstValueFrom(
      this.http.get<IPatientPreview[]>('/api/patients'),
    );
    return patients.map((patient) => new PatientPreviewModel(patient));
  }

  async getPatient(id: string): Promise<PatientModel> {
    return await firstValueFrom(
      this.http
        .get<IPatient>(`/api/patients/${encodeURIComponent(id)}`)
        .pipe(map((res) => new PatientModel(res))),
    );
  }

  createContact(
    id: string,
    payload: ICreateContact,
  ): Promise<IPatientContact[]> {
    return firstValueFrom(
      this.http.post<IPatientContact[]>(
        `/api/patients/${encodeURIComponent(id)}/contacts`,
        payload,
      ),
    );
  }

  removeContact(id: string, contactId: string): Promise<IPatientContact[]> {
    return firstValueFrom(
      this.http.delete<IPatientContact[]>(
        `/api/patients/${encodeURIComponent(id)}/contacts/${encodeURIComponent(contactId)}`,
      ),
    );
  }
}
