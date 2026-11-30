import { Module } from '@nestjs/common';
import { PlantillaTareaCateringService } from './plantilla_tarea_catering.service.js';
import { PlantillaTareaCateringController } from './plantilla_tarea_catering.controller.js';

@Module({
  controllers: [PlantillaTareaCateringController],
  providers: [PlantillaTareaCateringService],
})
export class PlantillaTareaCateringModule {}
