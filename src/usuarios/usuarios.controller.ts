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
  UsuariosActualizar,
  UsuariosBuscarPorId,
  UsuariosBuscarTodos,
  UsuariosCreacion,
  UsuariosEliminar,
} from './decorators/usuarios.decorators.js';
import { CreateUsuarioDto } from './dto/create-usuario.dto.js';
import { UpdateUsuarioDto } from './dto/update-usuario.dto.js';
import { UsuariosService } from './usuarios.service.js';

@ApiTags('usuarios')
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Post()
  @UsuariosCreacion()
  create(@Body() createUsuarioDto: CreateUsuarioDto) {
    return this.usuariosService.create(createUsuarioDto);
  }

  @Post('listar')
  @UsuariosBuscarTodos()
  findAll(@Body() paginateDto: PaginateDto) {
    return this.usuariosService.findAll(paginateDto);
  }

  @Get(':id')
  @UsuariosBuscarPorId()
  findOne(@Param('id') id: string) {
    return this.usuariosService.findOne(id);
  }

  @Patch(':id')
  @UsuariosActualizar()
  update(@Param('id') id: string, @Body() updateUsuarioDto: UpdateUsuarioDto) {
    return this.usuariosService.update(id, updateUsuarioDto);
  }

  @Delete(':id')
  @UsuariosEliminar()
  remove(@Param('id') id: string) {
    return this.usuariosService.remove(id);
  }
}
