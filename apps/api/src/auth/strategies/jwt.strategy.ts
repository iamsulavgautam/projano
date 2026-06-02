import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../prisma/prisma.service';
import type { Admin, Client } from '@prisma/client';

export interface JwtPayload {
  sub: string;
  role: 'admin' | 'client';
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('jwt.secret') as string,
    });
  }

  async validate(payload: JwtPayload): Promise<Admin | Client> {
    if (payload.role === 'admin') {
      const admin = await this.prisma.admin.findUnique({
        where: { id: payload.sub, isActive: true },
      });
      if (!admin) throw new UnauthorizedException();
      return admin;
    }

    const client = await this.prisma.client.findUnique({
      where: { id: payload.sub, isActive: true },
    });
    if (!client) throw new UnauthorizedException();
    return client;
  }
}
