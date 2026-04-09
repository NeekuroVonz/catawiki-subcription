import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity';

export interface JwtPayload {
  sub: number;
  email: string;
}

export interface AuthUser {
  id: number;
  email: string;
  name: string | null;
  subscriptionStatus: string;
  currentPeriodEnd: string | null;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async register(email: string, password: string, name?: string): Promise<{ user: AuthUser }> {
    const normalized = email.trim().toLowerCase();
    const existing = await this.userRepo.findOne({ where: { email: normalized } });
    if (existing) throw new ConflictException('Email already registered');
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.userRepo.save({
      email: normalized,
      passwordHash,
      name: name || null,
      subscriptionStatus: 'none',
    });
    return { user: this.toAuthUser(user) };
  }

  async validateUserByPassword(email: string, password: string): Promise<User | null> {
    const user = await this.userRepo.findOne({ where: { email: email.trim().toLowerCase() } });
    if (!user || !user.passwordHash) return null;
    const ok = await bcrypt.compare(password, user.passwordHash);
    return ok ? user : null;
  }

  async findOrCreateGoogleUser(profile: { id: string; emails?: { value: string }[]; displayName?: string }): Promise<User> {
    const email = profile.emails?.[0]?.value?.trim()?.toLowerCase();
    if (!email) throw new UnauthorizedException('Google account has no email');
    let user = await this.userRepo.findOne({ where: { email } });
    if (user) {
      if (!user.googleId) {
        user.googleId = profile.id;
        user.name = user.name || profile.displayName || null;
        await this.userRepo.save(user);
      }
      return user;
    }
    user = await this.userRepo.save({
      email,
      googleId: profile.id,
      name: profile.displayName || null,
      subscriptionStatus: 'none',
    });
    return user;
  }

  async findById(id: number): Promise<User | null> {
    return this.userRepo.findOne({ where: { id } });
  }

  login(user: User): { access_token: string } {
    const payload: JwtPayload = { sub: user.id, email: user.email };
    const access_token = this.jwtService.sign(payload);
    return { access_token };
  }

  toAuthUser(user: User): AuthUser {
    return {
      id: user.id,
      email: user.email,
      name: user.name ?? null,
      subscriptionStatus: user.subscriptionStatus,
      currentPeriodEnd: user.currentPeriodEnd ? user.currentPeriodEnd.toISOString() : null,
    };
  }
}
