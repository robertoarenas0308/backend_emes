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

export function PlanDelDiaCreacion() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.CREATED),
    ApiOperation({
      summary: 'Crear tarea del plan del día',
      description:
        'Registra una nueva tarea puntual para el plan del día (Hoy o Mañana) asociada a una zona operativa y al usuario autenticado.',
    }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: 'Tarea del plan del día creada exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Datos de entrada o formato de fecha/hora inválidos',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'La zona operativa o el usuario autenticado no existe',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function PlanDelDiaBuscarTodos() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Obtener lista de tareas del plan del día',
      description:
        'Retorna la lista paginada de tareas del plan del día junto con su zona operativa, usuario creador y detalle de tarea en zona.',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Tareas del plan del día encontradas exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    UseInterceptors(PaginationInterceptor),
  );
}

export function PlanDelDiaBuscarPorId() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Obtener tarea del plan del día por ID',
      description:
        'Retorna la información detallada de una tarea del plan del día junto con su zona operativa, usuario creador y tarea en zona.',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) de la tarea del plan del día',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Tarea del plan del día encontrada',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Tarea del plan del día no encontrada',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function PlanDelDiaActualizar() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Actualizar tarea del plan del día',
      description:
        'Modifica la fecha de servicio, el título, la hora límite o la zona operativa de una tarea del plan del día existente.',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) de la tarea del plan del día',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Tarea del plan del día actualizada exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Datos de entrada o formato de fecha/hora inválidos',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Tarea del plan del día o zona operativa no encontrada',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function PlanDelDiaEliminar() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Eliminar tarea del plan del día',
      description:
        'Elimina de forma permanente una tarea del plan del día a partir de su ID (y su tarea asociada en cascada).',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) de la tarea del plan del día',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Tarea del plan del día eliminada exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Tarea del plan del día no encontrada',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}
