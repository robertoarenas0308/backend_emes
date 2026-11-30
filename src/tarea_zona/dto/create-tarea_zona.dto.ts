import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { createPedidoCateringSchema } from '../../pedido_catering/dto/create-pedido_catering.dto.js';
import { createPlanDelDiaSchema } from '../../plan_del_dia/dto/create-plan_del_dia.dto.js';

export const createPlanDiaTareaZonaSchema = createPlanDelDiaSchema;

export class CreatePlanDiaTareaZonaDto extends createZodDto(
  createPlanDiaTareaZonaSchema,
) {}

export const tareaAdicionalCateringSchema = z.object({
  titulo: z
    .string()
    .trim()
    .min(1, 'El título de la tarea adicional es obligatorio')
    .max(200, 'El título de la tarea no puede superar los 200 caracteres')
    .meta({
      description:
        'Título de la tarea adicional o temporal para este pedido de catering',
      example: 'Preparar estación especial de postres',
    }),
  minutosAntes: z
    .number()
    .int('Los minutos antes deben ser un número entero')
    .min(0, 'Los minutos antes no pueden ser negativos')
    .meta({
      description:
        'Cantidad de minutos antes de la hora de salida del catering en que debe completarse la tarea',
      example: 40,
    }),
  zonaId: z
    .uuid('El ID de la zona debe ser un UUID válido')
    .meta({
      description: 'ID (UUID) de la zona operativa asignada a esta tarea',
      example: '01936c8a-0000-7000-8000-000000000001',
    }),
});

export const createCateringTareaZonaSchema = createPedidoCateringSchema.extend({
  tareas: z
    .array(tareaAdicionalCateringSchema)
    .optional()
    .default([])
    .meta({
      description:
        'Arreglo de tareas temporales/adicionales para combinar con las plantillas activas de PlantillaTareaCatering (si se envía vacío [], solo se insertan las tareas de PlantillaTareaCatering)',
      example: [],
    }),
});

export class CreateCateringTareaZonaDto extends createZodDto(
  createCateringTareaZonaSchema,
) {}

export const generarRutinaDiariaSchema = z.object({
  fechaServicio: z
    .string()
    .trim()
    .optional()
    .meta({
      description:
        'Fecha opcional de servicio (YYYY-MM-DD) para generar las tareas de rutina diaria (si se omite, toma la fecha actual del servidor)',
      example: '2026-11-26',
    }),
});

export class GenerarRutinaDiariaDto extends createZodDto(
  generarRutinaDiariaSchema,
) {}

export const tableroTareaZonaSchema = z.object({
  fechaServicio: z
    .string()
    .trim()
    .optional()
    .meta({
      description:
        'Fecha de servicio a consultar (YYYY-MM-DD). Si se omite, toma la fecha de ahora o la fecha actual.',
      example: '2026-11-26',
    }),
  ahora: z
    .string()
    .trim()
    .optional()
    .meta({
      description:
        'Fecha-hora actual o simulada (ISO 8601 o HH:mm) enviada por el frontend cada 2 minutos para evaluar ventanas de tiempo y tareas vencidas.',
      example: '2026-11-26T14:30:00.000Z',
    }),
  zonaIds: z
    .array(z.uuid('Cada ID de zona debe ser un UUID válido'))
    .optional()
    .meta({
      description:
        'Lista opcional de IDs de zonas a filtrar (ej. Pantalla Frente, Pantalla Cocina). Si se omite o viene vacío, retorna todas las zonas activas.',
      example: [],
    }),
});

export class TableroTareaZonaDto extends createZodDto(
  tableroTareaZonaSchema,
) {}

export const completarTareaZonaSchema = z.object({
  ejecutadaPorId: z
    .uuid('El ID del usuario ejecutor debe ser un UUID válido')
    .meta({
      description: 'ID (UUID) del usuario que completó la tarea',
      example: '01936c8a-0000-7000-8000-000000000001',
    }),
});

export class CompletarTareaZonaDto extends createZodDto(
  completarTareaZonaSchema,
) {}

