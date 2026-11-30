import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const estadoCateringEnum = z.enum([
  'PROGRAMADO',
  'EN_PREPARACION',
  'LISTO',
  'ENTREGADO',
  'CANCELADO',
]);

export const createPedidoCateringSchema = z.object({
  nombreCliente: z
    .string()
    .trim()
    .min(1, 'El nombre del cliente es obligatorio')
    .max(150, 'El nombre del cliente no puede superar los 150 caracteres')
    .meta({
      description: 'Nombre del cliente o evento del pedido de catering',
      example: 'Corporación Eventos S.A.S.',
    }),
  fechaServicio: z
    .string()
    .trim()
    .min(1, 'La fecha de servicio es obligatoria')
    .meta({
      description: 'Fecha programada del servicio de catering (YYYY-MM-DD)',
      example: '2026-11-26',
    }),
  horaSalida: z
    .string()
    .trim()
    .min(1, 'La hora de salida es obligatoria')
    .meta({
      description:
        'Hora o fecha-hora programada de salida del pedido (formato ISO 8601 o HH:mm)',
      example: '2026-11-26T14:00:00.000Z',
    }),
  estado: estadoCateringEnum
    .optional()
    .meta({
      description:
        'Estado actual del pedido de catering (por defecto PROGRAMADO al crear)',
      example: 'PROGRAMADO',
    }),
  notas: z
    .string()
    .trim()
    .max(1000, 'Las notas no pueden superar los 1000 caracteres')
    .nullable()
    .optional()
    .meta({
      description:
        'Notas adicionales, observaciones o requerimientos especiales del pedido',
      example: 'Incluir 20 paquetes adicionales de servilletas y salsas aparte',
    }),
});

export class CreatePedidoCateringDto extends createZodDto(
  createPedidoCateringSchema,
) {}
