import { Pipe, PipeTransform } from '@angular/core';
import { IUser } from '../../../core/models/user.model';

@Pipe({
  name: 'invitedByUser',
})
export class UserByIdPipe implements PipeTransform {
  transform(users: Partial<IUser>[], id?: string): string | null {
    const user = id ? (users.find((user) => user?.id === id) ?? null) : null;

    return user ? `Invited by ${user.name || user.email}` : null;
  }
}
