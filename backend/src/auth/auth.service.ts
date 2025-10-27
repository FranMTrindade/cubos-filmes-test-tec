import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuthResponse, JwtPayload } from './interface/auth-repose.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(user: RegisterDto): Promise<{ message: string }> {
    const exists = await this.prisma.user.findUnique({
      where: { email: user.email },
    });

    if (exists) {
      throw new BadRequestException('E-mail já registrado. Use outro e-mail.');
    }

    const passwordHash = await bcrypt.hash(user.password, 10);

    await this.prisma.user.create({
      data: {
        name: user.name,
        email: user.email,
        password: passwordHash,
      },
    });

    return { message: 'Usuário registrado com sucesso' };
  }

  async login(credentials: LoginDto): Promise<AuthResponse> {
    const found = await this.prisma.user.findUnique({
      where: { email: credentials.email },
    });

    if (!found) {
      throw new BadRequestException('Usuário ou senha inválidos.');
    }

    const isPasswordValid = await bcrypt.compare(
      credentials.password,
      found.password,
    );

    if (!isPasswordValid) {
      throw new BadRequestException('Usuário ou senha inválidos.');
    }

    const payload = { sub: found.id, name: found.name, email: found.email };

    const access_token = this.jwtService.sign(payload, { expiresIn: '1h' });
    const refresh_token = this.jwtService.sign(payload, { expiresIn: '7d' });

    return {
      message: 'Login realizado com sucesso',
      access_token,
      refresh_token,
    };
  }

  async refresh(refresh_token: string): Promise<{ access_token: string }> {
    try {
      const payload = this.jwtService.verify(refresh_token) as {
        sub: number;
        name: string;
        email: string;
      };

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user) {
        throw new BadRequestException('Usuário não encontrado.');
      }

      const newAccess = this.jwtService.sign(
        { sub: user.id, name: user.name, email: user.email },
        { expiresIn: '15m' },
      );

      return { access_token: newAccess };
    } catch {
      throw new BadRequestException('Token inválido ou expirado.');
    }
  }

  logout(): { message: string } {
    return {
      message: 'Logout realizado com sucesso (invalide o cookie no front).',
    };
  }

  validateToken(token: string): JwtPayload | null {
    try {
      const decoded = this.jwtService.verify(token);
      if (typeof decoded === 'object' && decoded !== null) {
        return decoded as JwtPayload;
      }
      return null;
    } catch {
      return null;
    }
  }
}
