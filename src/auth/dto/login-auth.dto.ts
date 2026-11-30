import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const loginAuthSchema = z.object({
  pin: z
    .string()
    .trim()
    .min(4, 'El PIN debe tener al menos 4 caracteres')
    .max(20, 'El PIN no puede superar los 20 caracteres')
    .meta({
      description: 'PIN único de acceso del usuario',
      example: '1234',
    }),
});

export class LoginAuthDto extends createZodDto(loginAuthSchema) {}
