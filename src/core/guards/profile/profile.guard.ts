import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { TAuthRequest } from '../../../shared/types/session-user.js';
import { Role } from '../../../generated/prisma/enums.js';

@Injectable()
export class ProfileGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<TAuthRequest>();
    const user = request.user;

    if (!user) throw new UnauthorizedException();

    if (user.id !== request.params.userId && user.role !== Role.admin) {
      throw new ForbiddenException('You cannot access this profile');
    }

    return true;
  }
}
