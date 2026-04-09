import {
  Controller,
  Post,
  Get,
  Body,
  Res,
  UseGuards,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { Response, Request } from 'express';
import { AuthGuard } from '@nestjs/passport';
import { AuthService, AuthUser } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { user } = await this.authService.register(dto.email, dto.password, dto.name);
    const { access_token } = this.authService.login({ id: user.id, email: user.email } as any);
    res.cookie('token', access_token, COOKIE_OPTIONS);
    return { user, access_token };
  }

  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const user = await this.authService.validateUserByPassword(dto.email, dto.password);
    if (!user) throw new UnauthorizedException('Invalid email or password');
    const { access_token } = this.authService.login(user);
    res.cookie('token', access_token, COOKIE_OPTIONS);
    return { user: this.authService.toAuthUser(user), access_token };
  }

  @Get('google')
  @UseGuards(AuthGuard('google'))
  googleAuth() {
    // redirects to Google
  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleCallback(
    @Req() req: Request & { user?: { id: number; email: string; name?: string } },
    @Res() res: Response,
  ) {
    const user = req.user;
    if (!user) return res.redirect(this.getFrontendUrl() + '/login?error=google');
    const { access_token } = this.authService.login(user as any);
    res.cookie('token', access_token, COOKIE_OPTIONS);
    const base = this.getFrontendUrl();
    return res.redirect(base + '/auth/callback?token=' + encodeURIComponent(access_token));
  }

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  async me(@Req() req: Request & { user: import('../users/entities/user.entity').User }) {
    return { user: this.authService.toAuthUser(req.user) };
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('token', { path: '/', httpOnly: true, sameSite: 'lax' });
    return { ok: true };
  }

  private getFrontendUrl(): string {
    return process.env.FRONTEND_URL || 'http://localhost:3000';
  }
}
