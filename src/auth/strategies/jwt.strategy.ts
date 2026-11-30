import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import type { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';

export interface JwtPayload {
  sub: string;
  nombre: string;
  ssn: string;
  zonaPorDefectoId: string | null;
  rolId: string;
  rolNombre: string | null;
  esSistema: boolean;
  permisos: string[];
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => {
          return req?.cookies?.access_token_emes || null;
        },
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>(
        'JWT_SECRET',
        'emes_operations_super_secret_jwt_key_2026',
      ),
    });
  }

  validate(payload: JwtPayload) {
    if (!payload || !payload.sub) {
      throw new UnauthorizedException('Token inválido o sesión expirada');
    }

    return {
      userId: payload.sub,
      nombre: payload.nombre,
      ssn: payload.ssn,
      zonaPorDefectoId: payload.zonaPorDefectoId,
      rolId: payload.rolId,
      rolNombre: payload.rolNombre,
      esSistema: payload.esSistema,
      permisos: payload.permisos || [],
    };
  }
}

