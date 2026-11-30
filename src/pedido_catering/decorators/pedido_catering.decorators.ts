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

export function PedidoCateringCreacion() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.CREATED),
    ApiOperation({
      summary: 'Crear pedido de catering',
      description:
        'Registra un nuevo pedido de catering con los datos del cliente, fecha de servicio, hora de salida, estado y notas.',
    }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: 'Pedido de catering creado exitosamente',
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
      description: 'El usuario autenticado no existe',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function PedidoCateringBuscarTodos() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Obtener lista de pedidos de catering',
      description:
        'Retorna la lista paginada de pedidos de catering junto con su usuario creador, tareas por zona y conteo total de tareas.',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Pedidos de catering encontrados exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    UseInterceptors(PaginationInterceptor),
  );
}

export function PedidoCateringBuscarPorId() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Obtener pedido de catering por ID',
      description:
        'Retorna la información detallada de un pedido de catering específico junto con todas sus tareas asociadas.',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) del pedido de catering',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Pedido de catering encontrado',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Pedido de catering no encontrado',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function PedidoCateringActualizar() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Actualizar pedido de catering',
      description:
        'Modifica los datos del cliente, fecha de servicio, hora de salida, estado o notas de un pedido de catering existente.',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) del pedido de catering',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Pedido de catering actualizado exitosamente',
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
      description: 'Pedido de catering no encontrado',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function PedidoCateringEliminar() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Eliminar pedido de catering',
      description:
        'Elimina de forma permanente un pedido de catering a partir de su ID (y sus tareas asociadas en cascada).',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) del pedido de catering',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Pedido de catering eliminado exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Pedido de catering no encontrado',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}
