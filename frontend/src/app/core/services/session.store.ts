import { Injectable, signal } from '@angular/core';
import { IUser } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class SessionStore {
  readonly user = signal<IUser | null>(null);
}
