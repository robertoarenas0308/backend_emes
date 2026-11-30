import { Body, Controller, Get, Post, Req, Res } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service.js';
import {
  AuthLogin,
  AuthLogout,
  AuthPerfil,
} from './decorators/auth.decorators.js';
import { LoginAuthDto } from './dto/login-auth.dto.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @AuthLogin()
  login(
    @Body() loginAuthDto: LoginAuthDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.login(loginAuthDto, res);
  }

  @Post('logout')
  @AuthLogout()
  logout(@Res({ passthrough: true }) res: Response) {
    return this.authService.logout(res);
  }

  @Get('perfil')
  @AuthPerfil()
  getProfile(@Req() req: Request & { user?: { userId: string } }) {
    return this.authService.getProfile(String(req.user?.userId ?? ''));
  }
}
