import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { createPlantillaRutinaDiariaSchema } from './create-plantilla_rutina_diaria.dto.js';

export const updatePlantillaRutinaDiariaSchema =
  createPlantillaRutinaDiariaSchema.partial().extend({
    orden: z
      .number()
      .int('El orden debe ser un número entero')
      .min(1, 'El orden debe ser mayor o igual a 1')
      .optional()
      .meta({
        description:
          'Nueva posición de orden de la tarea dentro de su zona (reorganiza automáticamente las demás tareas de la zona)',
        example: 2,
      }),
  });

export class UpdatePlantillaRutinaDiariaDto extends createZodDto(
  updatePlantillaRutinaDiariaSchema,
) {}
