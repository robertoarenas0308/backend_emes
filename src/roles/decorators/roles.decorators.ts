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

export function RolesCreacion() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.CREATED),
    ApiOperation({
      summary: 'Crear rol y asignar permisos',
      description:
        'Registra un nuevo rol en el sistema y asigna sus permisos de forma transaccional.',
    }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: 'Rol creado exitosamente',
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
      description: 'Alguno de los permisos especificados no existe',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description: 'El rol con ese nombre ya existe',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function RolesBuscarTodos() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Obtener lista de roles',
      description:
        'Retorna la lista paginada de roles registrados junto con sus permisos, módulos y conteo de usuarios.',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Roles encontrados exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    UseInterceptors(PaginationInterceptor),
  );
}

export function RolesBuscarPorId() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Obtener rol por ID',
      description:
        'Retorna la información detallada de un rol específico junto con sus permisos y módulos asociados.',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) del rol',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Rol encontrado',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Rol no encontrado',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function RolesActualizar() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Actualizar rol y sincronizar permisos',
      description:
        'Modifica la información (nombre, descripción) o la lista de permisos asignados a un rol existente.',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) del rol',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Rol actualizado exitosamente',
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
      description: 'Rol o permiso no encontrado',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description: 'El nombre del rol ya está en uso',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function RolesEliminar() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Eliminar rol',
      description:
        'Elimina de forma permanente un rol a partir de su ID (si no es un rol de sistema y no tiene usuarios asociados).',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) del rol',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Rol eliminado exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Rol no encontrado',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description:
        'No se puede eliminar porque es un rol base del sistema o tiene usuarios asignados',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}
