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

export function PlantillaRutinaDiariaCreacion() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.CREATED),
    ApiOperation({
      summary: 'Crear plantilla de rutina diaria',
      description:
        'Registra una nueva plantilla de tarea para la rutina diaria en una zona operativa con su rango horario (horaInicio, horaFin) y calcula automáticamente su orden secuencial.',
    }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: 'Plantilla de rutina diaria creada exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Datos de entrada o formato de hora (HH:mm) inválidos',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'La zona operativa especificada no existe',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description:
        'Ya existe una plantilla de rutina diaria con ese título en la misma zona',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function PlantillaRutinaDiariaBuscarTodos() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Obtener lista de plantillas de rutina diaria',
      description:
        'Retorna la lista paginada de plantillas de rutina diaria junto con su zona operativa y conteo de tareas generadas.',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Plantillas de rutina diaria encontradas exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    UseInterceptors(PaginationInterceptor),
  );
}

export function PlantillaRutinaDiariaBuscarPorId() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Obtener plantilla de rutina diaria por ID',
      description:
        'Retorna la información detallada de una plantilla de rutina diaria específica junto con su zona operativa.',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) de la plantilla de rutina diaria',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Plantilla de rutina diaria encontrada',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Plantilla de rutina diaria no encontrada',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function PlantillaRutinaDiariaActualizar() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Actualizar plantilla de rutina diaria',
      description:
        'Modifica el título, descripción, hora de inicio, hora de fin, zona operativa o estado activo de una plantilla de rutina diaria existente.',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) de la plantilla de rutina diaria',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Plantilla de rutina diaria actualizada exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Datos de entrada o formato de hora (HH:mm) inválidos',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Plantilla de rutina diaria o zona operativa no encontrada',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description:
        'El título ya está en uso por otra plantilla de rutina diaria en esa zona',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function PlantillaRutinaDiariaEliminar() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Eliminar plantilla de rutina diaria',
      description:
        'Elimina de forma permanente una plantilla de rutina diaria a partir de su ID y reajusta el orden secuencial de las restantes.',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) de la plantilla de rutina diaria',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Plantilla de rutina diaria eliminada exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Plantilla de rutina diaria no encontrada',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}
