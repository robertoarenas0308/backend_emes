import { Module } from '@nestjs/common';
import { PedidoCateringModule } from '../pedido_catering/pedido_catering.module.js';
import { PlanDelDiaModule } from '../plan_del_dia/plan_del_dia.module.js';
import { TareaZonaController } from './tarea_zona.controller.js';
import { TareaZonaService } from './tarea_zona.service.js';

@Module({
  imports: [PlanDelDiaModule, PedidoCateringModule],
  controllers: [TareaZonaController],
  providers: [TareaZonaService],
  exports: [TareaZonaService],
})
export class TareaZonaModule {}
