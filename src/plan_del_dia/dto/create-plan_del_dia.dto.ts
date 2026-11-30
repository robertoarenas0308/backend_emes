import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const createPlanDelDiaSchema = z.object({
  fechaServicio: z
    .string()
    .trim()
    .min(1, 'La fecha de servicio es obligatoria')
    .meta({
      description: 'Fecha programada para el plan del día (YYYY-MM-DD)',
      example: '2026-11-26',
    }),
  titulo: z
    .string()
    .trim()
    .min(1, 'El título de la tarea del plan del día es obligatorio')
    .max(200, 'El título no puede superar los 200 caracteres')
    .meta({
      description: 'Título de la tarea puntual del plan del día',
      example: 'Inventario especial de insumos refrigerados',
    }),
  horaLimite: z
    .string()
    .trim()
    .nullable()
    .optional()
    .meta({
      description:
        'Hora o fecha-hora límite opcional para completar la tarea (formato ISO 8601, HH:mm o null)',
      example: '15:30',
    }),
  zonaId: z
    .uuid('El ID de la zona debe ser un UUID válido')
    .meta({
      description:
        'ID (UUID) de la zona operativa asignada a esta tarea del plan del día',
      example: '01936c8a-0000-7000-8000-000000000001',
    }),
});

export class CreatePlanDelDiaDto extends createZodDto(createPlanDelDiaSchema) {}
