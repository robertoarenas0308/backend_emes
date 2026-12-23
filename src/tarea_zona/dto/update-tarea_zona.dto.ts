import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const estadoTareaEnum = z.enum([
  'PENDIENTE',
  'EN_PROGRESO',
  'COMPLETADA',
  'OMITIDA',
]);

export const updateTareaZonaSchema = z.object({
  estado: estadoTareaEnum
    .optional()
    .meta({
      description: 'Nuevo estado de ejecución de la tarea en la zona',
      example: 'COMPLETADA',
    }),
  titulo: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .optional()
    .meta({
      description: 'Título actualizado de la tarea',
      example: 'Cortar vegetales del pedido',
    }),
  zonaId: z
    .uuid('El ID de la zona debe ser un UUID válido')
    .optional()
    .meta({
      description: 'ID (UUID) de la zona operativa asignada',
      example: '01936c8a-0000-7000-8000-000000000001',
    }),
});

export class UpdateTareaZonaDto extends createZodDto(updateTareaZonaSchema) {}

export const actualizarZonaTareaSchema = z.object({
  zonaId: z
    .uuid('El ID de la zona debe ser un UUID válido')
    .meta({
      description: 'ID (UUID) de la nueva zona asignada a la tarea',
      example: '01936c8a-0000-7000-8000-000000000001',
    }),
});

export class ActualizarZonaTareaDto extends createZodDto(
  actualizarZonaTareaSchema,
) {}

export const actualizarHoraLimiteTareaSchema = z.object({
  horaLimite: z
    .string()
    .nullable()
    .meta({
      description: 'Nueva hora límite en formato ISO 8601 o null para quitarla',
      example: '2026-12-23T14:00:00.000Z',
    }),
});

export class ActualizarHoraLimiteTareaDto extends createZodDto(
  actualizarHoraLimiteTareaSchema,
) {}
