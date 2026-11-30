import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { RolesModule } from './roles/roles.module.js';
import { ZonaModule } from './zona/zona.module.js';
import { UsuariosModule } from './usuarios/usuarios.module.js';
import { AuthModule } from './auth/auth.module.js';
import { PlantillaTareaCateringModule } from './plantilla_tarea_catering/plantilla_tarea_catering.module.js';
import { ScheduleModule } from '@nestjs/schedule';
import { PedidoCateringModule } from './pedido_catering/pedido_catering.module.js';
import { PlantillaRutinaDiariaModule } from './plantilla_rutina_diaria/plantilla_rutina_diaria.module.js';
import { PlanDelDiaModule } from './plan_del_dia/plan_del_dia.module.js';
import { TareaZonaModule } from './tarea_zona/tarea_zona.module.js';
import { ModuloModule } from './modulo/modulo.module.js';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    PrismaModule,
    RolesModule,
    ZonaModule,
    UsuariosModule,
    AuthModule,
    PlantillaTareaCateringModule,
    PedidoCateringModule,
    PlantillaRutinaDiariaModule,
    PlanDelDiaModule,
    TareaZonaModule,
    ModuloModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
