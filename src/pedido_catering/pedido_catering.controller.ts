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
  PedidoCateringActualizar,
  PedidoCateringBuscarPorId,
  PedidoCateringBuscarTodos,
  PedidoCateringCreacion,
  PedidoCateringEliminar,
} from './decorators/pedido_catering.decorators.js';
import { CreatePedidoCateringDto } from './dto/create-pedido_catering.dto.js';
import { UpdatePedidoCateringDto } from './dto/update-pedido_catering.dto.js';
import { PedidoCateringService } from './pedido_catering.service.js';

@ApiTags('pedido_catering')
@Controller('pedido_catering')
export class PedidoCateringController {
  constructor(
    private readonly pedidoCateringService: PedidoCateringService,
  ) {}

  @Post()
  @PedidoCateringCreacion()
  create(
    @Body() createPedidoCateringDto: CreatePedidoCateringDto,
    @Req() req: Request & { user?: { userId: string } },
  ) {
    return this.pedidoCateringService.create(
      createPedidoCateringDto,
      req.user?.userId,
    );
  }

  @Post('listar')
  @PedidoCateringBuscarTodos()
  findAll(@Body() paginateDto: PaginateDto) {
    return this.pedidoCateringService.findAll(paginateDto);
  }

  @Get(':id')
  @PedidoCateringBuscarPorId()
  findOne(@Param('id') id: string) {
    return this.pedidoCateringService.findOne(id);
  }

  @Patch(':id')
  @PedidoCateringActualizar()
  update(
    @Param('id') id: string,
    @Body() updatePedidoCateringDto: UpdatePedidoCateringDto,
  ) {
    return this.pedidoCateringService.update(id, updatePedidoCateringDto);
  }

  @Delete(':id')
  @PedidoCateringEliminar()
  remove(@Param('id') id: string) {
    return this.pedidoCateringService.remove(id);
  }
}
