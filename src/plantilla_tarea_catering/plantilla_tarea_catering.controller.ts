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
  PlantillaTareaCateringActualizar,
  PlantillaTareaCateringBuscarPorId,
  PlantillaTareaCateringBuscarTodos,
  PlantillaTareaCateringCreacion,
  PlantillaTareaCateringEliminar,
} from './decorators/plantilla_tarea_catering.decorators.js';
import { CreatePlantillaTareaCateringDto } from './dto/create-plantilla_tarea_catering.dto.js';
import { UpdatePlantillaTareaCateringDto } from './dto/update-plantilla_tarea_catering.dto.js';
import { PlantillaTareaCateringService } from './plantilla_tarea_catering.service.js';

@ApiTags('plantilla_tarea_catering')
@Controller('plantilla_tarea_catering')
export class PlantillaTareaCateringController {
  constructor(
    private readonly plantillaTareaCateringService: PlantillaTareaCateringService,
  ) {}

  @Post()
  @PlantillaTareaCateringCreacion()
  create(
    @Body() createPlantillaTareaCateringDto: CreatePlantillaTareaCateringDto,
  ) {
    return this.plantillaTareaCateringService.create(
      createPlantillaTareaCateringDto,
    );
  }

  @Post('listar')
  @PlantillaTareaCateringBuscarTodos()
  findAll(@Body() paginateDto: PaginateDto) {
    return this.plantillaTareaCateringService.findAll(paginateDto);
  }

  @Get(':id')
  @PlantillaTareaCateringBuscarPorId()
  findOne(@Param('id') id: string) {
    return this.plantillaTareaCateringService.findOne(id);
  }

  @Patch(':id')
  @PlantillaTareaCateringActualizar()
  update(
    @Param('id') id: string,
    @Body() updatePlantillaTareaCateringDto: UpdatePlantillaTareaCateringDto,
  ) {
    return this.plantillaTareaCateringService.update(
      id,
      updatePlantillaTareaCateringDto,
    );
  }

  @Delete(':id')
  @PlantillaTareaCateringEliminar()
  remove(@Param('id') id: string) {
    return this.plantillaTareaCateringService.remove(id);
  }
}
