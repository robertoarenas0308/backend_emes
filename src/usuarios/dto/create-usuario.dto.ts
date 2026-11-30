import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const createUsuarioSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, 'El nombre del usuario es obligatorio')
    .max(150, 'El nombre del usuario no puede superar los 150 caracteres')
    .meta({
      description: 'Nombre completo del usuario',
      example: 'Carlos Mendoza',
    }),
  ssn: z
    .string()
    .trim()
    .min(1, 'El SSN o documento de identificación es obligatorio')
    .max(50, 'El SSN no puede superar los 50 caracteres')
    .meta({
      description: 'Número de seguro social o identificación única del usuario',
      example: '123-45-6789',
    }),
  telefono: z
    .string()
    .trim()
    .max(30, 'El teléfono no puede superar los 30 caracteres')
    .optional()
    .meta({
      description: 'Número de teléfono de contacto del usuario',
      example: '+57 300 123 4567',
    }),
  pin: z
    .string()
    .trim()
    .min(4, 'El PIN debe tener al menos 4 caracteres')
    .max(20, 'El PIN no puede superar los 20 caracteres')
    .meta({
      description: 'PIN único de acceso del usuario',
      example: '1234',
    }),
  rolId: z
    .uuid('El ID del rol debe ser un UUID válido')
    .meta({
      description: 'ID (UUID) del rol asignado al usuario',
      example: '01936c8a-0000-7000-8000-000000000001',
    }),
  zonaPorDefectoId: z
    .uuid('El ID de la zona por defecto debe ser un UUID válido')
    .nullable()
    .optional()
    .meta({
      description: 'ID (UUID) de la zona operativa asignada por defecto al usuario',
      example: '01936c8a-0000-7000-8000-000000000002',
    }),
  activo: z
    .boolean()
    .optional()
    .meta({
      description:
        'Estado del usuario (por defecto true al crear; usado al actualizar para activar o inactivar)',
      example: true,
    }),
});

export class CreateUsuarioDto extends createZodDto(createUsuarioSchema) {}
