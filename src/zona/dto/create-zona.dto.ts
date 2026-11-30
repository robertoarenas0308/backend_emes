import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const createZonaSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, 'El nombre de la zona es obligatorio')
    .max(100, 'El nombre de la zona no puede superar los 100 caracteres')
    .meta({
      description:
        'Nombre único de la zona operativa (ej: Frente, Mediocampo, Defensa, Barra)',
      example: 'Frente',
    }),
  activa: z
    .boolean()
    .optional()
    .meta({
      description:
        'Estado operativo de la zona (por defecto true al crear; usado al actualizar para activar o inactivar)',
      example: true,
    }),
});

export class CreateZonaDto extends createZodDto(createZonaSchema) {}
