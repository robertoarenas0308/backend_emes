import { Module } from '@nestjs/common';
import { PlanDelDiaService } from './plan_del_dia.service.js';
import { PlanDelDiaController } from './plan_del_dia.controller.js';

@Module({
  controllers: [PlanDelDiaController],
  providers: [PlanDelDiaService],
  exports: [PlanDelDiaService],
})
export class PlanDelDiaModule {}
