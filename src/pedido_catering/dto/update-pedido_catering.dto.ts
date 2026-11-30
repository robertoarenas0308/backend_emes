import { createZodDto } from 'nestjs-zod';
import { createPedidoCateringSchema } from './create-pedido_catering.dto.js';

export const updatePedidoCateringSchema =
  createPedidoCateringSchema.partial();

export class UpdatePedidoCateringDto extends createZodDto(
  updatePedidoCateringSchema,
) {}
