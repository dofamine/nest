import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  ISchool,
  ISchoolDetails,
  ICreateSchool,
} from '../models/school.model';

@Injectable({ providedIn: 'root' })
export class SchoolService {
  constructor(private readonly http: HttpClient) {}

  create(payload: ICreateSchool): Promise<ISchool> {
    return firstValueFrom(this.http.post<ISchool>('/api/schools', payload));
  }

  getSchools(search?: string): Promise<ISchool[]> {
    return firstValueFrom(
      this.http.get<ISchool[]>('/api/schools', {
        params: search ? { search } : undefined,
      }),
    );
  }

  getSchool(id: string): Promise<ISchoolDetails> {
    return firstValueFrom(
      this.http.get<ISchoolDetails>(`/api/schools/${encodeURIComponent(id)}`),
    );
  }
}
