import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { PaginateDto } from '../common/dto/pagination.dto.js';
import {
  TareaZonaActualizarHoraLimite,
  TareaZonaActualizarZona,
  TareaZonaBuscarTodos,
  TareaZonaCompletar,
  TareaZonaCrearCatering,
  TareaZonaCrearPlanDia,
  TareaZonaEliminarCatering,
  TareaZonaEliminarPlanDia,
  TareaZonaGenerarRutinaDiaria,
  TareaZonaMoverManana,
  TareaZonaReabrir,
  TareaZonaResumenUsuarios,
  TareaZonaTablero,
} from './decorators/tarea_zona.decorators.js';
import {
  CompletarTareaZonaDto,
  CreateCateringTareaZonaDto,
  CreatePlanDiaTareaZonaDto,
  GenerarRutinaDiariaDto,
  TableroTareaZonaDto,
} from './dto/create-tarea_zona.dto.js';
import {
  ActualizarHoraLimiteTareaDto,
  ActualizarZonaTareaDto,
} from './dto/update-tarea_zona.dto.js';
import { TareaZonaService } from './tarea_zona.service.js';

@ApiTags('tarea_zona')
@Controller('tarea_zona')
export class TareaZonaController {
  constructor(private readonly tareaZonaService: TareaZonaService) {}

  @Post('crear-plan-dia')
  @TareaZonaCrearPlanDia()
  crearPlanDia(
    @Body() createPlanDiaTareaZonaDto: CreatePlanDiaTareaZonaDto,
    @Req() req: Request & { user?: { userId: string } },
  ) {
    return this.tareaZonaService.crearPlanDia(
      createPlanDiaTareaZonaDto,
      req.user?.userId,
    );
  }

  @Post('crear-catering')
  @TareaZonaCrearCatering()
  crearCatering(
    @Body() createCateringTareaZonaDto: CreateCateringTareaZonaDto,
    @Req() req: Request & { user?: { userId: string } },
  ) {
    return this.tareaZonaService.crearCatering(
      createCateringTareaZonaDto,
      req.user?.userId,
    );
  }

  @Post('generar-rutina-diaria')
  @TareaZonaGenerarRutinaDiaria()
  generarRutinaDiaria(
    @Body() generarRutinaDiariaDto?: GenerarRutinaDiariaDto,
  ) {
    return this.tareaZonaService.generarRutinaDiaria(
      generarRutinaDiariaDto?.fechaServicio,
    );
  }

  @Post('listar')
  @TareaZonaBuscarTodos()
  findAll(@Body() paginateDto: PaginateDto) {
    return this.tareaZonaService.findAll(paginateDto);
  }

  @Post('tablero')
  @TareaZonaTablero()
  obtenerTablero(@Body() tableroTareaZonaDto: TableroTareaZonaDto) {
    return this.tareaZonaService.obtenerTablero(tableroTareaZonaDto);
  }

  @Patch(':id/completar')
  @TareaZonaCompletar()
  completarTarea(
    @Param('id') id: string,
    @Body() completarTareaZonaDto: CompletarTareaZonaDto,
  ) {
    return this.tareaZonaService.completarTarea(id, completarTareaZonaDto);
  }

  @Delete('plan-dia/:id')
  @TareaZonaEliminarPlanDia()
  eliminarPlanDia(@Param('id') id: string) {
    return this.tareaZonaService.eliminarPlanDia(id);
  }

  @Delete('catering/:id')
  @TareaZonaEliminarCatering()
  eliminarCatering(@Param('id') id: string) {
    return this.tareaZonaService.eliminarCatering(id);
  }

  @Patch(':id/reabrir')
  @TareaZonaReabrir()
  reabrirTarea(@Param('id') id: string) {
    return this.tareaZonaService.reabrirTarea(id);
  }

  @Patch(':id/mover-manana')
  @TareaZonaMoverManana()
  moverManana(@Param('id') id: string) {
    return this.tareaZonaService.moverManana(id);
  }

  @Get('resumen-usuarios')
  @TareaZonaResumenUsuarios()
  resumenUsuarios(@Query('fechaServicio') fechaServicio?: string) {
    return this.tareaZonaService.resumenUsuarios(fechaServicio);
  }

  @Patch(':id/zona')
  @TareaZonaActualizarZona()
  actualizarZona(
    @Param('id') id: string,
    @Body() dto: ActualizarZonaTareaDto,
  ) {
    return this.tareaZonaService.actualizarZona(id, dto.zonaId);
  }

  @Patch(':id/hora-limite')
  @TareaZonaActualizarHoraLimite()
  actualizarHoraLimite(
    @Param('id') id: string,
    @Body() dto: ActualizarHoraLimiteTareaDto,
  ) {
    return this.tareaZonaService.actualizarHoraLimite(id, dto.horaLimite);
  }
}
