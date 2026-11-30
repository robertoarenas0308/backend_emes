import { Module } from '@nestjs/common';
import { PlantillaRutinaDiariaService } from './plantilla_rutina_diaria.service.js';
import { PlantillaRutinaDiariaController } from './plantilla_rutina_diaria.controller.js';

@Module({
  controllers: [PlantillaRutinaDiariaController],
  providers: [PlantillaRutinaDiariaService],
})
export class PlantillaRutinaDiariaModule {}
