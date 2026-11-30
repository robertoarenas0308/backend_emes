import { createZodDto } from 'nestjs-zod';
import { createPlanDelDiaSchema } from './create-plan_del_dia.dto.js';

export const updatePlanDelDiaSchema = createPlanDelDiaSchema.partial();

export class UpdatePlanDelDiaDto extends createZodDto(updatePlanDelDiaSchema) {}
