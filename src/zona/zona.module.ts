import { Module } from '@nestjs/common';
import { ZonaService } from './zona.service.js';
import { ZonaController } from './zona.controller.js';

@Module({
  controllers: [ZonaController],
  providers: [ZonaService],
})
export class ZonaModule {}
