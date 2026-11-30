import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { UserService } from './user.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { LoginUserDto } from './dto/login-user.dto.js';
import { type Request, type Response } from 'express';
import { SessionUser } from '../../core/decorators/session-user.decorator.js';
import type { TSessionUser } from '../../shared/types/session-user.js';
import { SessionService } from '../../core/configs/session/session.service.js';
import { Public } from '../../core/decorators/public.decorator.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { ProfileGuard } from '../../core/guards/profile/profile.guard.js';

@Controller('user')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly sessionService: SessionService,
  ) {}

  @Public()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(ThrottlerGuard)
  @Post('register')
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @UseGuards(ThrottlerGuard)
  @Post('login')
  async login(
    @Body() loginUserDto: LoginUserDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { token, expiresAt } = await this.userService.login(loginUserDto);

    this.sessionService.setSession(res, token, expiresAt);
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @UseGuards(ThrottlerGuard)
  @Post('logout')
  async logout(@Res({ passthrough: true }) res: Response, @Req() req: Request) {
    const sessionToken = this.sessionService.getSession(req);

    if (sessionToken) {
      await this.userService.logout(sessionToken);
    }

    this.sessionService.deleteSession(res);
  }

  @HttpCode(HttpStatus.OK)
  @UseGuards(ThrottlerGuard)
  @Post('logout-all')
  async logoutAll(
    @Res({ passthrough: true }) res: Response,
    @SessionUser() user: TSessionUser,
  ) {
    await this.userService.logoutAll(user);

    this.sessionService.deleteSession(res);
  }

  @HttpCode(HttpStatus.OK)
  @Get('@me')
  getMe(@SessionUser() user: TSessionUser) {
    return user;
  }

  @Get(':userId/profile')
  @UseGuards(ProfileGuard)
  getProfile(@Param('userId') userId: string) {
    return this.userService.getProfile(userId);
  }

  @Patch(':userId/profile')
  @UseGuards(ProfileGuard)
  updateProfile(
    @Param('userId') userId: string,
    @Body() payload: UpdateProfileDto,
  ) {
    return this.userService.updateProfile(userId, payload);
  }

  @Public()
  @HttpCode(HttpStatus.ACCEPTED)
  @UseGuards(ThrottlerGuard)
  @Post('forgot-password')
  async forgotPassword(@Body() payload: ForgotPasswordDto) {
    await this.userService.requestPasswordReset(payload);

    return {
      message: 'If the account exists, a password reset email has been sent',
    };
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @UseGuards(ThrottlerGuard)
  @Post('reset-password')
  async resetPassword(@Body() payload: ResetPasswordDto) {
    await this.userService.resetPassword(payload);

    return { message: 'Password has been reset' };
  }
}
