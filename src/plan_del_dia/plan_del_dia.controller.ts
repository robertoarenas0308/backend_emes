import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { PaginateDto } from '../common/dto/pagination.dto.js';
import {
  PlanDelDiaActualizar,
  PlanDelDiaBuscarPorId,
  PlanDelDiaBuscarTodos,
  PlanDelDiaCreacion,
  PlanDelDiaEliminar,
} from './decorators/plan_del_dia.decorators.js';
import { CreatePlanDelDiaDto } from './dto/create-plan_del_dia.dto.js';
import { UpdatePlanDelDiaDto } from './dto/update-plan_del_dia.dto.js';
import { PlanDelDiaService } from './plan_del_dia.service.js';

@ApiTags('plan_del_dia')
@Controller('plan_del_dia')
export class PlanDelDiaController {
  constructor(private readonly planDelDiaService: PlanDelDiaService) {}

  @Post()
  @PlanDelDiaCreacion()
  create(
    @Body() createPlanDelDiaDto: CreatePlanDelDiaDto,
    @Req() req: Request & { user?: { userId: string } },
  ) {
    return this.planDelDiaService.create(
      createPlanDelDiaDto,
      req.user?.userId,
    );
  }

  @Post('listar')
  @PlanDelDiaBuscarTodos()
  findAll(@Body() paginateDto: PaginateDto) {
    return this.planDelDiaService.findAll(paginateDto);
  }

  @Get(':id')
  @PlanDelDiaBuscarPorId()
  findOne(@Param('id') id: string) {
    return this.planDelDiaService.findOne(id);
  }

  @Patch(':id')
  @PlanDelDiaActualizar()
  update(
    @Param('id') id: string,
    @Body() updatePlanDelDiaDto: UpdatePlanDelDiaDto,
  ) {
    return this.planDelDiaService.update(id, updatePlanDelDiaDto);
  }

  @Delete(':id')
  @PlanDelDiaEliminar()
  remove(@Param('id') id: string) {
    return this.planDelDiaService.remove(id);
  }
}
