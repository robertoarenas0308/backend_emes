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

export function PlantillaTareaCateringCreacion() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.CREATED),
    ApiOperation({
      summary: 'Crear plantilla de tarea de catering',
      description:
        'Registra un nuevo paso base en la plantilla de catering con su tiempo previo (minutosAntes), zona por defecto y orden secuencial.',
    }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: 'Plantilla de tarea de catering creada exitosamente',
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
      description: 'La zona por defecto especificada no existe',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description:
        'Ya existe una plantilla de tarea de catering con ese mismo título',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function PlantillaTareaCateringBuscarTodos() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Obtener lista de plantillas de tareas de catering',
      description:
        'Retorna la lista paginada de plantillas de tareas de catering junto con la información de su zona operativa por defecto.',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Plantillas de tareas de catering encontradas exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    UseInterceptors(PaginationInterceptor),
  );
}

export function PlantillaTareaCateringBuscarPorId() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Obtener plantilla de tarea de catering por ID',
      description:
        'Retorna la información detallada de una plantilla de tarea de catering específica junto con su zona por defecto.',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) de la plantilla de tarea de catering',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Plantilla de tarea de catering encontrada',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Plantilla de tarea de catering no encontrada',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function PlantillaTareaCateringActualizar() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Actualizar plantilla de tarea de catering',
      description:
        'Modifica el título, los minutos previos, la zona por defecto o el estado activo de una plantilla de tarea de catering existente.',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) de la plantilla de tarea de catering',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Plantilla de tarea de catering actualizada exitosamente',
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
      description:
        'Plantilla de tarea de catering o zona por defecto no encontrada',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description:
        'El título ya está en uso por otra plantilla de tarea de catering',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function PlantillaTareaCateringEliminar() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Eliminar plantilla de tarea de catering',
      description:
        'Elimina de forma permanente una plantilla de tarea de catering a partir de su ID y reajusta el orden secuencial de las restantes.',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) de la plantilla de tarea de catering',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Plantilla de tarea de catering eliminada exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Plantilla de tarea de catering no encontrada',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}
