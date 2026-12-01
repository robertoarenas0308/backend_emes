import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Response } from 'express';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginAuthDto } from './dto/login-auth.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  private getCookieOptions() {
    const isCrossSite = process.env.COOKIE_CROSS_SITE === 'true';
    return {
      httpOnly: true,
      secure: isCrossSite || process.env.NODE_ENV === 'production',
      sameSite: (isCrossSite ? 'none' : 'lax') as 'none' | 'lax',
      path: '/',
      ...(process.env.COOKIE_DOMAIN
        ? { domain: process.env.COOKIE_DOMAIN }
        : {}),
    };
  }

  setAuthCookie(res: Response, token: string) {
    res.cookie('access_token_emes', token, {
      ...this.getCookieOptions(),
      maxAge: 1000 * 60 * 60 * 24, // 1 día
    });
  }

  clearAuthCookie(res: Response) {
    const options = this.getCookieOptions();
    res.clearCookie('access_token_emes', options);
    res.cookie('access_token_emes', '', {
      ...options,
      expires: new Date(0),
      maxAge: 0,
    });
  }

  logout(res: Response) {
    this.clearAuthCookie(res);
    return { message: 'Sesión cerrada correctamente' };
  }

  async login(loginAuthDto: LoginAuthDto, res?: Response) {
    const pinNormalizado = loginAuthDto.pin.trim();

    const user = await this.prisma.usuario.findUnique({
      where: { pin: pinNormalizado },
      include: {
        zonaPorDefecto: {
          select: {
            id: true,
            nombre: true,
            orden: true,
            activa: true,
          },
        },
        rol: {
          include: {
            permisos: {
              include: {
                permiso: {
                  include: {
                    modulo: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    if (!user.activo) {
      throw new UnauthorizedException(
        'Usuario inactivo. Contacte al administrador',
      );
    }

    const todosLosPermisos = await this.prisma.permiso.findMany({
      where: { activo: true },
      include: {
        modulo: true,
      },
      orderBy: [{ modulo: { orden: 'asc' } }, { codigo: 'asc' }],
    });

    const esAdmin =
      user.rol?.nombre === 'ADMIN' ||
      (user.rol?.esSistema === true && user.rol?.nombre === 'ADMIN');

    const permisosUsuario = esAdmin
      ? todosLosPermisos.map((p) => ({
          id: p.id,
          codigo: p.codigo,
          nombre: p.nombre,
          accion: p.accion,
          moduloId: p.moduloId,
          modulo: p.modulo
            ? {
                id: p.modulo.id,
                codigo: p.modulo.codigo,
                nombre: p.modulo.nombre,
                orden: p.modulo.orden,
              }
            : null,
        }))
      : user.rol?.permisos
          ?.filter((rp) => rp.permiso?.activo)
          .map((rp) => ({
            id: rp.permiso.id,
            codigo: rp.permiso.codigo,
            nombre: rp.permiso.nombre,
            accion: rp.permiso.accion,
            moduloId: rp.permiso.moduloId,
            modulo: rp.permiso.modulo
              ? {
                  id: rp.permiso.modulo.id,
                  codigo: rp.permiso.modulo.codigo,
                  nombre: rp.permiso.modulo.nombre,
                  orden: rp.permiso.modulo.orden,
                }
              : null,
          })) || [];

    const permisosCodigos = permisosUsuario.map((p) => p.codigo);

    const payload = {
      sub: user.id,
      nombre: user.nombre,
      ssn: user.ssn,
      zonaPorDefectoId: user.zonaPorDefectoId,
      rolId: user.rolId,
      rolNombre: user.rol?.nombre || null,
      esSistema: user.rol?.esSistema ?? false,
      permisos: permisosCodigos,
    };

    const token = this.jwtService.sign(payload);

    if (res) {
      this.setAuthCookie(res, token);
    }

    return {
      user: {
        id: user.id,
        nombre: user.nombre,
        ssn: user.ssn,
        telefono: user.telefono,
        activo: user.activo,
        zonaPorDefectoId: user.zonaPorDefectoId,
        zonaPorDefecto: user.zonaPorDefecto || null,
        rolId: user.rolId,
        rolNombre: user.rol?.nombre || null,
        rol: user.rol
          ? {
              id: user.rol.id,
              nombre: user.rol.nombre,
              descripcion: user.rol.descripcion,
              esSistema: user.rol.esSistema,
              permisos: permisosUsuario,
            }
          : null,
        permisosCodigos,
      },
      todosLosPermisos,
    };
  }

  async getProfile(userId: string) {
    if (!userId) {
      throw new UnauthorizedException('Usuario no autenticado');
    }

    const user = await this.prisma.usuario.findUnique({
      where: { id: userId },
      include: {
        zonaPorDefecto: {
          select: {
            id: true,
            nombre: true,
            orden: true,
            activa: true,
          },
        },
        rol: {
          include: {
            permisos: {
              include: {
                permiso: {
                  include: {
                    modulo: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user || !user.activo) {
      throw new UnauthorizedException('Usuario no encontrado o inactivo');
    }

    const esAdmin =
      user.rol?.nombre === 'ADMIN' ||
      (user.rol?.esSistema === true && user.rol?.nombre === 'ADMIN');

    const permisosUsuario = esAdmin
      ? (
          await this.prisma.permiso.findMany({
            where: { activo: true },
            include: { modulo: true },
            orderBy: [{ modulo: { orden: 'asc' } }, { codigo: 'asc' }],
          })
        ).map((p) => ({
          id: p.id,
          codigo: p.codigo,
          nombre: p.nombre,
          accion: p.accion,
          moduloId: p.moduloId,
          modulo: p.modulo
            ? {
                id: p.modulo.id,
                codigo: p.modulo.codigo,
                nombre: p.modulo.nombre,
                orden: p.modulo.orden,
              }
            : null,
        }))
      : user.rol?.permisos
          ?.filter((rp) => rp.permiso?.activo)
          .map((rp) => ({
            id: rp.permiso.id,
            codigo: rp.permiso.codigo,
            nombre: rp.permiso.nombre,
            accion: rp.permiso.accion,
            moduloId: rp.permiso.moduloId,
            modulo: rp.permiso.modulo
              ? {
                  id: rp.permiso.modulo.id,
                  codigo: rp.permiso.modulo.codigo,
                  nombre: rp.permiso.modulo.nombre,
                  orden: rp.permiso.modulo.orden,
                }
              : null,
          })) || [];

    const permisosCodigos = permisosUsuario.map((p) => p.codigo);

    return {
      id: user.id,
      nombre: user.nombre,
      ssn: user.ssn,
      telefono: user.telefono,
      activo: user.activo,
      zonaPorDefectoId: user.zonaPorDefectoId,
      zonaPorDefecto: user.zonaPorDefecto || null,
      rolId: user.rolId,
      rolNombre: user.rol?.nombre || null,
      rol: user.rol
        ? {
            id: user.rol.id,
            nombre: user.rol.nombre,
            descripcion: user.rol.descripcion,
            esSistema: user.rol.esSistema,
            permisos: permisosUsuario,
          }
        : null,
      permisosCodigos,
    };
  }
}
