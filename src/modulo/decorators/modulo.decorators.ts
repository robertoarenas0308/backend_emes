import {
  applyDecorators,
  HttpCode,
  HttpStatus,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { ResponseInterceptor } from '../../common/interceptors/response.interceptor.js';

export function ModuloBuscarTodos() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiCookieAuth('access_token_emes'),
    HttpCode(HttpStatus.OK),
    ApiOperation({
      summary: 'Listar módulos con sus permisos',
      description:
        'Retorna la lista de módulos ordenados junto con sus permisos asociados.',
    }),
    ApiResponse({
      status: 200,
      description: 'Lista de módulos obtenida exitosamente',
    }),
    UseInterceptors(ResponseInterceptor),
  );
}
