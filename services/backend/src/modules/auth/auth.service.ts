import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { UsersRepository } from './users.repository';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';

@Injectable()
export class AuthService {
  constructor(private readonly users: UsersRepository, private readonly jwt: JwtService) {}

  async register(input: { firstName: string; lastName: string; email: string; password: string }) {
    const exists = await this.users.findByEmail(input.email);
    if (exists) throw new ConflictException('Email already in use');
    const passwordHash = await argon2.hash(input.password);
    const user = await this.users.create({
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      passwordHash,
    });
    return this.issueTokens(user.id, user.email);
  }

  async login(input: { email: string; password: string }) {
    const user = await this.users.findByEmail(input.email);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const ok = await argon2.verify(user.passwordHash, input.password);
    if (!ok) throw new UnauthorizedException('Invalid credentials');
    return this.issueTokens(user.id, user.email);
  }

  async issueTokens(userId: string, email: string) {
    const accessToken = await this.jwt.signAsync({ sub: userId, email }, { expiresIn: '15m' });
    const refreshToken = await this.jwt.signAsync({ sub: userId, type: 'refresh' }, { expiresIn: '7d' });
    return { accessToken, refreshToken };
  }

  async verifyRefresh(refreshToken: string): Promise<{ sub: string }> {
    try {
      const payload = await this.jwt.verifyAsync(refreshToken);
      if (!payload || payload.type !== 'refresh') throw new UnauthorizedException('Invalid token');
      return { sub: payload.sub };
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }
}

