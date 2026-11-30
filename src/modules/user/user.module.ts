import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { UserService } from './user.service.js';
import { UserController } from './user.controller.js';
import { ForgotPasswordMail } from '../../shared/notifications/forgot-password.mail.js';

@Module({
  imports: [ThrottlerModule.forRoot([{ ttl: 10_000, limit: 5 }])],
  controllers: [UserController],
  providers: [UserService, ForgotPasswordMail],
})
export class UserModule {}
