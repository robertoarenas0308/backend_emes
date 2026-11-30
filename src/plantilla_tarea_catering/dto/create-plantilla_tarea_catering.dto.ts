import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const createPlantillaTareaCateringSchema = z.object({
  titulo: z
    .string()
    .trim()
    .min(1, 'El título de la plantilla es obligatorio')
    .max(200, 'El título no puede superar los 200 caracteres')
    .meta({
      description:
        'Título descriptivo de la tarea base para programar catering',
      example: 'Preparar empaque y etiquetado de bandejas',
    }),
  minutosAntes: z
    .number()
    .int('Los minutos antes deben ser un número entero')
    .min(0, 'Los minutos antes no pueden ser negativos')
    .meta({
      description:
        'Cantidad de minutos antes de la hora de salida del catering en que debe completarse la tarea',
      example: 60,
    }),
  zonaPorDefectoId: z
    .uuid('El ID de la zona por defecto debe ser un UUID válido')
    .meta({
      description:
        'ID (UUID) de la zona operativa asignada por defecto a esta tarea de catering',
      example: '01936c8a-0000-7000-8000-000000000001',
    }),
  activa: z
    .boolean()
    .optional()
    .meta({
      description:
        'Estado de la plantilla (por defecto true al crear; usado al actualizar para activar o inactivar)',
      example: true,
    }),
});

export class CreatePlantillaTareaCateringDto extends createZodDto(
  createPlantillaTareaCateringSchema,
) {}
