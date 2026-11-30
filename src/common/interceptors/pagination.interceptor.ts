import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Response } from 'express';
import { Observable, map } from 'rxjs';

export interface PaginatedData<T = unknown> {
  item: T[];
  total: number;
  page: number;
  limit: number;
}

@Injectable()
export class PaginationInterceptor<T = unknown>
  implements NestInterceptor<PaginatedData<T>, unknown>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler<PaginatedData<T>>,
  ): Observable<unknown> {
    return next.handle().pipe(
      map((data) => {
        const { item = [], total = 0, page = 1, limit = 10 } = data || {};
        const totalPages = limit > 0 ? Math.ceil(total / limit) : 0;
        const response = context.switchToHttp().getResponse<Response>();

        return {
          data: item,
          statusCode: response.statusCode,
          message: 'Operación exitosa',
          timestamp: new Date().toISOString(),
          pagination: {
            page,
            limit,
            total,
            total_pages: totalPages,
          },
        };
      }),
    );
  }
}

