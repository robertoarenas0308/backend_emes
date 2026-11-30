import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { createRoleSchema } from './create-role.dto.js';

export const updateRoleSchema = createRoleSchema.partial().extend({
  activo: z
    .boolean()
    .optional()
    .meta({
      description: 'Estado del rol (activo/inactivo)',
      example: true,
    }),
});

export class UpdateRoleDto extends createZodDto(updateRoleSchema) {}
