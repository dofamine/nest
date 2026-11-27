import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { IPatientPreview, PatientPreviewModel } from '../models/patient.model';

@Injectable({ providedIn: 'root' })
export class PatientService {
  constructor(private readonly http: HttpClient) {}

  async getPatients(): Promise<PatientPreviewModel[]> {
    const patients = await firstValueFrom(
      this.http.get<IPatientPreview[]>('/api/patients'),
    );
    return patients.map((patient) => new PatientPreviewModel(patient));
  }
}
