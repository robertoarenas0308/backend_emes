import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PaginateDto } from '../common/dto/pagination.dto.js';
import {
  ZonaActualizar,
  ZonaBuscarPorId,
  ZonaBuscarTodos,
  ZonaCreacion,
  ZonaEliminar,
} from './decorators/zona.decorators.js';
import { CreateZonaDto } from './dto/create-zona.dto.js';
import { UpdateZonaDto } from './dto/update-zona.dto.js';
import { ZonaService } from './zona.service.js';

@ApiTags('zona')
@Controller('zona')
export class ZonaController {
  constructor(private readonly zonaService: ZonaService) {}

  @Post()
  @ZonaCreacion()
  create(@Body() createZonaDto: CreateZonaDto) {
    return this.zonaService.create(createZonaDto);
  }

  @Post('listar')
  @ZonaBuscarTodos()
  findAll(@Body() paginateDto: PaginateDto) {
    return this.zonaService.findAll(paginateDto);
  }

  @Get(':id')
  @ZonaBuscarPorId()
  findOne(@Param('id') id: string) {
    return this.zonaService.findOne(id);
  }

  @Patch(':id')
  @ZonaActualizar()
  update(@Param('id') id: string, @Body() updateZonaDto: UpdateZonaDto) {
    return this.zonaService.update(id, updateZonaDto);
  }

  @Delete(':id')
  @ZonaEliminar()
  remove(@Param('id') id: string) {
    return this.zonaService.remove(id);
  }
}
