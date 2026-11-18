import { UnauthorizedException } from '@nestjs/common';

export class InvalidSessionException extends UnauthorizedException {
  constructor() {
    super({
      statusCode: 401,
      error: 'Unauthorized',
      code: 'SESSION_INVALID',
      message: 'Session is invalid or expired',
    });
  }
}
