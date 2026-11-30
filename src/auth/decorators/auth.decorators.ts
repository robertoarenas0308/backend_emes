import {
  applyDecorators,
  HttpCode,
  HttpStatus,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ResponseInterceptor } from '../../common/interceptors/response.interceptor.js';
import { JwtAuthGuard } from '../guards/jwt-auth.guard.js';

export function AuthLogin() {
  return applyDecorators(
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Iniciar sesión por PIN',
      description:
        'Autentica un usuario con su PIN único, genera el token JWT en la cookie HTTP-Only (access_token_emes) y retorna su perfil, zona por defecto, rol y permisos.',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Inicio de sesión exitoso',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Datos de entrada inválidos',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'PIN inválido o usuario inactivo',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function AuthLogout() {
  return applyDecorators(
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Cerrar sesión',
      description:
        'Elimina la cookie HTTP-Only (access_token_emes) y finaliza la sesión actual del usuario.',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Sesión cerrada correctamente',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function AuthPerfil() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Obtener perfil del usuario autenticado',
      description:
        'Verifica la sesión activa desde la cookie access_token_emes y retorna la información actualizada del usuario, su zona por defecto, su rol y sus permisos.',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Perfil obtenido exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}
