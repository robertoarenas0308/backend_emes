import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const createRoleSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, 'El nombre del rol es obligatorio')
    .max(50, 'El nombre del rol no puede superar los 50 caracteres')
    .meta({
      description: 'Nombre único del rol (ej: ADMIN, JEFE_COCINA, OPERARIO)',
      example: 'JEFE_COCINA',
    }),
  descripcion: z
    .string()
    .trim()
    .max(255, 'La descripción no puede superar los 255 caracteres')
    .optional()
    .meta({
      description: 'Descripción de las responsabilidades y alcance del rol',
      example: 'Supervisor encargado de la operación y control de cocina',
    }),
  permisosIds: z
    .array(z.uuid('Cada ID de permiso debe ser un UUID válido'))
    .optional()
    .meta({
      description: 'Lista de IDs (UUID) de permisos asignados al rol',
      example: ['01936c8a-0000-7000-8000-000000000001'],
    }),
});

export class CreateRoleDto extends createZodDto(createRoleSchema) {}
