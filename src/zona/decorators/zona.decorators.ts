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

export function ZonaCreacion() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.CREATED),
    ApiOperation({
      summary: 'Crear zona operativa',
      description:
        'Registra una nueva zona operativa con su orden de visualización y estado activo.',
    }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: 'Zona creada exitosamente',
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
      status: HttpStatus.CONFLICT,
      description: 'Ya existe una zona registrada con ese nombre',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function ZonaBuscarTodos() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Obtener lista de zonas operativas',
      description:
        'Retorna la lista paginada de zonas operativas registradas junto con el conteo de sus relaciones asociadas.',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Zonas encontradas exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    UseInterceptors(PaginationInterceptor),
  );
}

export function ZonaBuscarPorId() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Obtener zona por ID',
      description:
        'Retorna la información detallada de una zona operativa específica junto con el conteo de sus relaciones.',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) de la zona operativa',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Zona encontrada',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Zona no encontrada',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function ZonaActualizar() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Actualizar zona operativa',
      description:
        'Modifica el nombre o el estado activo de una zona operativa existente.',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) de la zona operativa',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Zona actualizada exitosamente',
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
      description: 'Zona no encontrada',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description: 'El nombre de la zona ya está en uso',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function ZonaEliminar() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Eliminar zona operativa',
      description:
        'Elimina de forma permanente una zona operativa a partir de su ID (si no tiene plantillas, planes o tareas asociadas).',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) de la zona operativa',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Zona eliminada exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Zona no encontrada',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description:
        'No se puede eliminar porque la zona tiene plantillas, planes del día o tareas asociadas',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}
