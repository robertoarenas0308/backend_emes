import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { createPlantillaTareaCateringSchema } from './create-plantilla_tarea_catering.dto.js';

export const updatePlantillaTareaCateringSchema =
  createPlantillaTareaCateringSchema.partial().extend({
    orden: z
      .number()
      .int('El orden debe ser un número entero')
      .min(1, 'El orden debe ser mayor o igual a 1')
      .optional()
      .meta({
        description:
          'Nueva posición de orden del paso en la plantilla de catering (reorganiza automáticamente los demás pasos)',
        example: 2,
      }),
  });

export class UpdatePlantillaTareaCateringDto extends createZodDto(
  updatePlantillaTareaCateringSchema,
) {}
