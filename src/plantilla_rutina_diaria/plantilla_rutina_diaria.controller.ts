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
  PlantillaRutinaDiariaActualizar,
  PlantillaRutinaDiariaBuscarPorId,
  PlantillaRutinaDiariaBuscarTodos,
  PlantillaRutinaDiariaCreacion,
  PlantillaRutinaDiariaEliminar,
} from './decorators/plantilla_rutina_diaria.decorators.js';
import { CreatePlantillaRutinaDiariaDto } from './dto/create-plantilla_rutina_diaria.dto.js';
import { UpdatePlantillaRutinaDiariaDto } from './dto/update-plantilla_rutina_diaria.dto.js';
import { PlantillaRutinaDiariaService } from './plantilla_rutina_diaria.service.js';

@ApiTags('plantilla_rutina_diaria')
@Controller('plantilla_rutina_diaria')
export class PlantillaRutinaDiariaController {
  constructor(
    private readonly plantillaRutinaDiariaService: PlantillaRutinaDiariaService,
  ) {}

  @Post()
  @PlantillaRutinaDiariaCreacion()
  create(
    @Body() createPlantillaRutinaDiariaDto: CreatePlantillaRutinaDiariaDto,
  ) {
    return this.plantillaRutinaDiariaService.create(
      createPlantillaRutinaDiariaDto,
    );
  }

  @Post('listar')
  @PlantillaRutinaDiariaBuscarTodos()
  findAll(@Body() paginateDto: PaginateDto) {
    return this.plantillaRutinaDiariaService.findAll(paginateDto);
  }

  @Get(':id')
  @PlantillaRutinaDiariaBuscarPorId()
  findOne(@Param('id') id: string) {
    return this.plantillaRutinaDiariaService.findOne(id);
  }

  @Patch(':id')
  @PlantillaRutinaDiariaActualizar()
  update(
    @Param('id') id: string,
    @Body() updatePlantillaRutinaDiariaDto: UpdatePlantillaRutinaDiariaDto,
  ) {
    return this.plantillaRutinaDiariaService.update(
      id,
      updatePlantillaRutinaDiariaDto,
    );
  }

  @Delete(':id')
  @PlantillaRutinaDiariaEliminar()
  remove(@Param('id') id: string) {
    return this.plantillaRutinaDiariaService.remove(id);
  }
}
