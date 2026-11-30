import {
  applyDecorators,
  HttpCode,
  HttpStatus,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { PaginationInterceptor } from '../../common/interceptors/pagination.interceptor.js';
import { ResponseInterceptor } from '../../common/interceptors/response.interceptor.js';

export function UsuariosCreacion() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.CREATED),
    ApiOperation({
      summary: 'Crear usuario',
      description:
        'Registra un nuevo usuario en el sistema con su PIN único, rol asignado y zona operativa por defecto.',
    }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: 'Usuario creado exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Datos de entrada inválidos',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'El rol o la zona por defecto especificada no existe',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description: 'Ya existe un usuario registrado con ese SSN o PIN',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function UsuariosBuscarTodos() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Obtener lista de usuarios',
      description:
        'Retorna la lista paginada de usuarios registrados junto con su rol, zona por defecto y conteo de actividad.',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Usuarios encontrados exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    UseInterceptors(PaginationInterceptor),
  );
}

export function UsuariosBuscarPorId() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Obtener usuario por ID',
      description:
        'Retorna la información detallada de un usuario específico junto con su rol y zona operativa por defecto.',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) del usuario',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Usuario encontrado',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Usuario no encontrado',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function UsuariosActualizar() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Actualizar usuario',
      description:
        'Modifica los datos personales, PIN, estado activo, rol o zona por defecto de un usuario existente.',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) del usuario',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Usuario actualizado exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Datos de entrada inválidos',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Usuario, rol o zona por defecto no encontrada',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description: 'El SSN o el PIN ya está en uso por otro usuario',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function UsuariosEliminar() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Eliminar usuario',
      description: 'Elimina de forma permanente un usuario a partir de su ID.',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) del usuario',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Usuario eliminado exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Usuario no encontrado',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}
