import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const horaFormatoRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const createPlantillaRutinaDiariaSchema = z.object({
  titulo: z
    .string()
    .trim()
    .min(1, 'El título de la plantilla de rutina diaria es obligatorio')
    .max(200, 'El título no puede superar los 200 caracteres')
    .meta({
      description: 'Título de la tarea recurrente para la rutina diaria',
      example: 'Abrir caja y contar fondo',
    }),
  descripcion: z
    .string()
    .trim()
    .max(500, 'La descripción no puede superar los 500 caracteres')
    .nullable()
    .optional()
    .meta({
      description:
        'Descripción detallada o instrucciones adicionales de la rutina diaria',
      example: null,
    }),
  horaInicio: z
    .string()
    .trim()
    .regex(
      horaFormatoRegex,
      'La hora de inicio debe estar en formato de 24 horas HH:mm (ej: 10:30)',
    )
    .meta({
      description:
        'Hora programada de inicio de la rutina diaria en formato 24h (HH:mm)',
      example: '10:30',
    }),
  horaFin: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || horaFormatoRegex.test(val),
      'La hora de fin debe estar vacía o en formato de 24 horas HH:mm (ej: 10:45)',
    )
    .nullable()
    .optional()
    .meta({
      description:
        'Hora programada de finalización o límite de la rutina diaria en formato 24h (HH:mm), o vacío si no tiene hora fin',
      example: '10:45',
    }),
  zonaId: z
    .uuid('El ID de la zona debe ser un UUID válido')
    .meta({
      description:
        'ID (UUID) de la zona operativa a la que pertenece esta plantilla de rutina diaria',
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

export class CreatePlantillaRutinaDiariaDto extends createZodDto(
  createPlantillaRutinaDiariaSchema,
) {}
