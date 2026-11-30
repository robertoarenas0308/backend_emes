import { createZodDto } from 'nestjs-zod';
import { createZonaSchema } from './create-zona.dto.js';

export const updateZonaSchema = createZonaSchema.partial();

export class UpdateZonaDto extends createZodDto(updateZonaSchema) {}
