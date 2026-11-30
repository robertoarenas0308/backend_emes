import { Module } from '@nestjs/common';
import { PedidoCateringService } from './pedido_catering.service.js';
import { PedidoCateringController } from './pedido_catering.controller.js';

@Module({
  controllers: [PedidoCateringController],
  providers: [PedidoCateringService],
  exports: [PedidoCateringService],
})
export class PedidoCateringModule {}
