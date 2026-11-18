import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { SessionStore } from './session.store';
import { IProfileData, IUserProfile } from '../models/profile.model';
import { IUser, UserModel } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  readonly user;

  constructor(
    private readonly http: HttpClient,
    private readonly session: SessionStore,
  ) {
    this.user = this.session.user.asReadonly();
  }

  getProfile(userId: string): Promise<IUserProfile> {
    return firstValueFrom(
      this.http.get<IUserProfile>(
        `/user/${encodeURIComponent(userId)}/profile`,
      ),
    );
  }

  async updateProfile(
    userId: string,
    data: IProfileData,
  ): Promise<IUserProfile> {
    const profile = await firstValueFrom(
      this.http.patch<IUserProfile>(
        `/user/${encodeURIComponent(userId)}/profile`,
        data,
      ),
    );

    if (this.user()?.id === profile.id) this.session.user.set(profile);

    return profile;
  }

  async loadUser(): Promise<IUser | null> {
    try {
      const user = await firstValueFrom(this.http.get<IUser>('/user/@me'));
      this.session.user.set(new UserModel(user));
      return user;
    } catch (error) {
      this.session.user.set(null);
      if (error instanceof HttpErrorResponse && error.status === 401)
        return null;
      throw error;
    }
  }
}
