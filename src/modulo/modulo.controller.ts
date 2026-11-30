import { Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ModuloBuscarTodos } from './decorators/modulo.decorators.js';
import { ModuloService } from './modulo.service.js';

@ApiTags('modulo')
@Controller('modulo')
export class ModuloController {
  constructor(private readonly moduloService: ModuloService) {}

  @Post('listar')
  @ModuloBuscarTodos()
  findAll() {
    return this.moduloService.findAll();
  }
}
