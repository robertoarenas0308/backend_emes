import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const paginateSchema = z.object({
  page: z
    .number()
    .int()
    .min(1)
    .default(1)
    .optional()
    .meta({
      description: 'Número de página actual',
      example: 1,
    }),
  limit: z
    .number()
    .int()
    .min(1)
    .default(10)
    .optional()
    .meta({
      description: 'Cantidad de registros por página',
      example: 10,
    }),
  search: z
    .record(z.string(), z.any())
    .optional()
    .meta({
      description: 'Objeto dinámico de búsqueda y filtros',
      example: {
        q: '',
        activo: true,
      },
    }),
});

export class PaginateDto extends createZodDto(paginateSchema) {}
