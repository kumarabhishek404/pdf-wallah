import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { createHash, randomInt } from 'crypto';
import { Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { JwtPayload } from './auth.types';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly redis: RedisService,
  ) {}

  private hash(value: string) {
    return createHash('sha256').update(value).digest('hex');
  }

  normalizePhone(phone: string) {
    const digits = phone.replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
    if (digits.length === 10) return digits;
    throw new BadRequestException('Sahi 10 digit mobile number daalo');
  }

  async requestOtp(phoneRaw: string) {
    const phone = this.normalizePhone(phoneRaw);
    const hits = await this.redis.incrWithTtl(`otp:${phone}`, 15 * 60);
    if (hits > 5) throw new BadRequestException('OTP limit ho gayi. 15 minute baad try karo.');
    const code = String(randomInt(100000, 999999));
    await this.prisma.otpChallenge.create({
      data: {
        phone,
        codeHash: this.hash(code),
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      },
    });
    const echo = this.config.get('OTP_DEV_ECHO') === 'true' && this.config.get('NODE_ENV') !== 'production';
    return {
      ok: true,
      message: 'OTP bhej diya gaya hai. 5 minute me daalo.',
      ...(echo ? { devOtp: code } : {}),
    };
  }

  async verifyOtp(phoneRaw: string, code: string, name?: string) {
    const phone = this.normalizePhone(phoneRaw);
    const challenge = await this.prisma.otpChallenge.findFirst({
      where: { phone },
      orderBy: { createdAt: 'desc' },
    });
    if (!challenge || challenge.expiresAt < new Date()) {
      throw new UnauthorizedException('OTP expire ho gaya. Naya OTP maango.');
    }
    if (challenge.attempts >= 5) throw new UnauthorizedException('OTP attempts khatam.');
    if (challenge.codeHash !== this.hash(code)) {
      await this.prisma.otpChallenge.update({
        where: { id: challenge.id },
        data: { attempts: { increment: 1 } },
      });
      throw new UnauthorizedException('OTP galat hai');
    }
    const user = await this.prisma.user.upsert({
      where: { phone },
      update: name ? { name } : {},
      create: { phone, name: name || null, role: 'STUDENT' },
    });
    await this.prisma.otpChallenge.deleteMany({ where: { phone } });
    return this.issueTokens(user);
  }

  async adminLogin(email: string, password: string, pin: string) {
    const expectedPin = this.config.get<string>('ADMIN_PIN');
    if (!expectedPin || pin !== expectedPin) throw new UnauthorizedException('Admin PIN galat hai');
    const user = await this.prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user || user.role !== 'ADMIN' || !user.passwordHash) {
      throw new UnauthorizedException('Admin login galat hai');
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Admin login galat hai');
    return this.issueTokens(user);
  }

  async refresh(refreshToken?: string) {
    if (!refreshToken) throw new UnauthorizedException('Login required');
    try {
      const payload = await this.jwt.verifyAsync<JwtPayload & { typ: string }>(refreshToken, {
        secret: this.config.getOrThrow('JWT_REFRESH_SECRET'),
      });
      if (payload.typ !== 'refresh') throw new Error('bad type');
      const stored = await this.prisma.refreshToken.findUnique({
        where: { tokenHash: this.hash(refreshToken) },
      });
      if (!stored || stored.expiresAt < new Date()) throw new Error('expired');
      const user = await this.prisma.user.findUniqueOrThrow({ where: { id: payload.sub } });
      await this.prisma.refreshToken.delete({ where: { id: stored.id } });
      return this.issueTokens(user);
    } catch {
      throw new UnauthorizedException('Session expire. Dobara login karo.');
    }
  }

  async logout(refreshToken?: string) {
    if (refreshToken) {
      await this.prisma.refreshToken.deleteMany({ where: { tokenHash: this.hash(refreshToken) } });
    }
    return { ok: true };
  }

  async me(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, phone: true, email: true, role: true },
    });
  }

  setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
    const secure = this.config.get('NODE_ENV') === 'production';
    res.cookie('pw_access', accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure,
      maxAge: 15 * 60 * 1000,
      path: '/',
    });
    res.cookie('pw_refresh', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });
  }

  clearAuthCookies(res: Response) {
    res.clearCookie('pw_access', { path: '/' });
    res.clearCookie('pw_refresh', { path: '/' });
  }

  private async issueTokens(user: { id: string; role: 'STUDENT' | 'ADMIN'; phone: string | null; email: string | null; name: string | null }) {
    const payload: JwtPayload = {
      sub: user.id,
      role: user.role,
      phone: user.phone,
      email: user.email,
    };
    const accessToken = await this.jwt.signAsync(payload, {
      secret: this.config.getOrThrow('JWT_ACCESS_SECRET'),
      expiresIn: '15m',
    });
    const refreshToken = await this.jwt.signAsync(
      { ...payload, typ: 'refresh' },
      { secret: this.config.getOrThrow('JWT_REFRESH_SECRET'), expiresIn: '7d' },
    );
    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: this.hash(refreshToken),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });
    return {
      accessToken,
      refreshToken,
      user: { id: user.id, name: user.name, phone: user.phone, email: user.email, role: user.role },
    };
  }
}
