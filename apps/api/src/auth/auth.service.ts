import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { createHash } from 'crypto';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import type { AdminLoginDto } from './dto/admin-login.dto';
import type { ClientLoginDto } from './dto/client-login.dto';
import type { BootstrapAdminDto } from './dto/bootstrap-admin.dto';
import type { JwtPayload } from './strategies/jwt.strategy';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  // ── Admin login ──────────────────────────────────────────────────────────

  async adminLogin(dto: AdminLoginDto): Promise<{ access_token: string }> {
    const admin = await this.prisma.admin.findUnique({
      where: { email: dto.email, isActive: true },
    });

    if (!admin) throw new UnauthorizedException('Invalid credentials');

    const valid = await bcrypt.compare(dto.password, admin.passwordHash);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    const payload: JwtPayload & { role: 'admin' } = {
      sub: admin.id,
      role: 'admin',
    };

    return { access_token: this.jwtService.sign(payload) };
  }

  // ── Client login ─────────────────────────────────────────────────────────
  // Token is SHA-256 hashed for storage — O(1) DB lookup.
  // UUID v4 raw token has 122 bits of entropy; SHA-256 is sufficient.

  async clientLogin(dto: ClientLoginDto): Promise<{ access_token: string }> {
    const tokenHash = createHash('sha256').update(dto.token).digest('hex');

    const client = await this.prisma.client.findUnique({
      where: { accessToken: tokenHash, isActive: true },
    });

    if (!client) throw new UnauthorizedException('Invalid access token');

    const payload: JwtPayload & { role: 'client' } = {
      sub: client.id,
      role: 'client',
    };

    return { access_token: this.jwtService.sign(payload) };
  }

  // ── Bootstrap first admin ─────────────────────────────────────────────────
  // Protected by ADMIN_BOOTSTRAP_SECRET. Fails if any admin already exists.

  async bootstrapAdmin(dto: BootstrapAdminDto): Promise<{ id: string; email: string }> {
    const secret = this.config.get<string>('admin.bootstrapSecret');

    if (!secret || dto.bootstrapSecret !== secret) {
      throw new UnauthorizedException('Invalid bootstrap secret');
    }

    const existingCount = await this.prisma.admin.count();
    if (existingCount > 0) {
      throw new ForbiddenException(
        'Bootstrap is disabled — an admin account already exists',
      );
    }

    const existing = await this.prisma.admin.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email already in use');

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const admin = await this.prisma.admin.create({
      data: {
        email: dto.email,
        name: dto.name,
        passwordHash,
      },
    });

    return { id: admin.id, email: admin.email };
  }
}
