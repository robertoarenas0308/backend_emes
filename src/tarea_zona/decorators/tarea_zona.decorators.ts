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

export function TareaZonaCrearPlanDia() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.CREATED),
    ApiOperation({
      summary: 'Crear tarea del Plan del Día y registrarla en TareaZona',
      description:
        'Invoca al servicio de PlanDelDia para guardar la tarea en plan_del_dia y registra automáticamente su tarea operativa en tareas_zona con origen PLAN_DEL_DIA.',
    }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description:
        'Plan del día y su tarea en zona registrados exitosamente',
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

export function TareaZonaCrearCatering() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.CREATED),
    ApiOperation({
      summary:
        'Crear pedido de Catering y generar sus tareas combinadas en TareaZona',
      description:
        'Invoca al servicio de PedidoCatering para guardar el pedido en pedidos_catering, consulta las plantillas activas de PlantillaTareaCatering, las combina con el arreglo opcional de tareas adicionales (si viene vacío no agrega adicionales) y las registra en tareas_zona vinculadas al pedidoCateringId.',
    }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description:
        'Pedido de catering y sus tareas por zona creados exitosamente',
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
      description:
        'Alguna de las zonas especificadas o el usuario autenticado no existe',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function TareaZonaGenerarRutinaDiaria() {
  return applyDecorators(
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary:
        'Generar tareas de Rutina Diaria en TareaZona (Cron 7:00 AM / Ejecución sin Guard)',
      description:
        'Endpoint público/interno sin JwtAuthGuard ejecutado automáticamente todos los días a las 7:00 AM mediante @Cron. Consulta todas las PlantillaRutinaDiaria activas e inserta las tareas del día en tareas_zona con su respectiva fechaServicio evitando duplicados.',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Tareas de rutina diaria generadas exitosamente para la fecha de servicio',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function TareaZonaBuscarTodos() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Obtener lista paginada de tareas por zona',
      description:
        'Retorna la lista paginada de tareas registradas en TareaZona filtradas por fechaServicio, zonaId, origen, estado o término de búsqueda.',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Tareas por zona encontradas exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    UseInterceptors(PaginationInterceptor),
  );
}

export function TareaZonaTablero() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Obtener tablero operativo en vivo por zonas y hora actual',
      description:
        'Consulta las tareas del día agrupadas por zona evaluando horaInicio, horaLimite y la hora actual/simulada enviada por el frontend cada 2 minutos, calculando tareas vencidas y porcentajes de cumplimiento.',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Tablero operativo obtenido exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Formato de fecha u hora inválido',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function TareaZonaCompletar() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Marcar tarea por zona como completada',
      description:
        'Actualiza el estado de una tarea de TareaZona a COMPLETADA, registrando el usuario que la ejecutó (ejecutadaPorId) y la fecha-hora exacta de ejecución (ejecutadaEn).',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) de la tarea en TareaZona',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Tarea marcada como completada exitosamente',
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
      description: 'La tarea o el usuario ejecutor especificado no existe',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function TareaZonaEliminarPlanDia() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Eliminar Plan del Día y su tarea en TareaZona',
      description:
        'Elimina de forma transaccional las tareas asociadas en tareas_zona y el registro correspondiente en plan_del_dia a partir del planDelDiaId.',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) del registro en PlanDelDia',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Plan del día y su tarea eliminados exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'El registro de PlanDelDia especificado no existe',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function TareaZonaEliminarCatering() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Eliminar Pedido de Catering y sus tareas en TareaZona',
      description:
        'Elimina de forma transaccional todas las tareas asociadas en tareas_zona y el pedido en pedidos_catering a partir del pedidoCateringId (sin afectar PlantillaTareaCatering).',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) del registro en PedidoCatering',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Pedido de catering y sus tareas eliminados exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'El pedido de catering especificado no existe',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function TareaZonaReabrir() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Reabrir tarea por zona',
      description:
        'Devuelve una tarea de TareaZona a su estado inicial PENDIENTE, limpiando ejecutadaPorId y ejecutadaEn.',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) de la tarea en TareaZona',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Tarea reabierta exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'La tarea especificada no existe',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function TareaZonaMoverManana() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Mover tarea por zona al día siguiente (mañana)',
      description:
        'Suma 1 día a la fechaServicio (y a horaInicio/horaLimite si aplican) de una tarea en TareaZona y su PlanDelDia asociado.',
    }),
    ApiParam({
      type: 'string',
      name: 'id',
      description: 'ID (UUID) de la tarea en TareaZona',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Tarea movida al día siguiente exitosamente',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'No autenticado o sesión expirada',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'La tarea especificada no existe',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}


export function TareaZonaActualizarZona() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Actualizar zona de una tarea operativa',
      description:
        'Actualiza la zona asignada a una TareaZona (y su PlanDelDia asociado si existe).',
    }),
    ApiParam({
      name: 'id',
      description: 'ID (UUID) de la tarea de zona',
      example: '01936c8a-0000-7000-8000-000000000001',
    }),
    ApiResponse({
      status: 200,
      description: 'Zona de la tarea actualizada exitosamente',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function TareaZonaResumenUsuarios() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Resumen de tareas completadas por usuario (hoy y últimos 5 días)',
      description:
        'Retorna el conteo de tareas completadas por cada usuario hoy y en los 5 días previos.',
    }),
    ApiResponse({
      status: 200,
      description: 'Resumen por usuario obtenido exitosamente',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}

export function TareaZonaActualizarHoraLimite() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Actualizar hora límite de una tarea operativa',
      description:
        'Actualiza la hora límite de una TareaZona (y su PlanDelDia asociado si existe).',
    }),
    ApiParam({
      name: 'id',
      description: 'ID (UUID) de la tarea de zona',
      example: '01936c8a-0000-7000-8000-000000000001',
    }),
    ApiResponse({
      status: 200,
      description: 'Hora límite actualizada exitosamente',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}
