import { createZodDto } from 'nestjs-zod';
import { createUsuarioSchema } from './create-usuario.dto.js';

export const updateUsuarioSchema = createUsuarioSchema.partial();

export class UpdateUsuarioDto extends createZodDto(updateUsuarioSchema) {}
