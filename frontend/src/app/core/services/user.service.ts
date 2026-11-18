import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { IProfileData, IUserProfile } from '../models/profile.model';
import { IUser, UserModel } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly _currentUser = signal<IUser | null>(null);
  readonly currentUser = this._currentUser.asReadonly();

  constructor(private readonly http: HttpClient) {}

  clearUser(): void {
    this._currentUser.set(null);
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

    if (this.currentUser()?.id === profile.id) this._currentUser.set(profile);

    return profile;
  }

  async loadUser(): Promise<IUser | null> {
    try {
      const user = await firstValueFrom(this.http.get<IUser>('/user/@me'));
      this._currentUser.set(new UserModel(user));
      return user;
    } catch (error) {
      this.clearUser();
      if (error instanceof HttpErrorResponse && error.status === 401)
        return null;
      throw error;
    }
  }
}
