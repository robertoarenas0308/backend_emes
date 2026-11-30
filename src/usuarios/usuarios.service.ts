import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import dayjs from 'dayjs';
import { PaginateDto } from '../common/dto/pagination.dto.js';
import { calculatePagination } from '../common/helpers/index.js';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateUsuarioDto } from './dto/create-usuario.dto.js';
import { UpdateUsuarioDto } from './dto/update-usuario.dto.js';

const USUARIO_SELECT = {
  id: true,
  nombre: true,
  ssn: true,
  telefono: true,
  activo: true,
  rolId: true,
  rol: {
    select: {
      id: true,
      nombre: true,
      descripcion: true,
      esSistema: true,
    },
  },
  zonaPorDefectoId: true,
  zonaPorDefecto: {
    select: {
      id: true,
      nombre: true,
      orden: true,
      activa: true,
    },
  },
  _count: {
    select: {
      tareasEjecutadas: true,
      pedidosCreados: true,
      planesCreados: true,
    },
  },
  creadoEn: true,
  actualizadoEn: true,
} satisfies Prisma.UsuarioSelect;

@Injectable()
export class UsuariosService {
  constructor(private readonly prisma: PrismaService) {}

  private async validarRolExistente(rolId: string) {
    const rol = await this.prisma.rol.findUnique({
      where: { id: rolId },
      select: { id: true },
    });

    if (!rol) {
      throw new NotFoundException(`El rol con ID #${rolId} no existe`);
    }
  }

  private async validarZonaExistente(zonaId?: string | null) {
    if (!zonaId) return;

    const zona = await this.prisma.zona.findUnique({
      where: { id: zonaId },
      select: { id: true },
    });

    if (!zona) {
      throw new NotFoundException(
        `La zona por defecto con ID #${zonaId} no existe`,
      );
    }
  }

  private buildConditions(
    search: Record<string, any>,
  ): Prisma.UsuarioWhereInput[] {
    const conditions: Prisma.UsuarioWhereInput[] = [];
    let valueDesde: string | null = null;
    let valueHasta: string | null = null;

    Object.entries(search).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') return;

      if (key === 'nombre') {
        conditions.push({
          nombre: { contains: String(value), mode: 'insensitive' },
        });
      }

      if (key === 'ssn') {
        conditions.push({
          ssn: { contains: String(value), mode: 'insensitive' },
        });
      }

      if (key === 'telefono') {
        conditions.push({
          telefono: { contains: String(value), mode: 'insensitive' },
        });
      }

      if (key === 'rolId' || key === 'rol_id') {
        conditions.push({
          rolId: String(value),
        });
      }

      if (
        key === 'zonaPorDefectoId' ||
        key === 'zona_por_defecto_id' ||
        key === 'zonaId'
      ) {
        conditions.push({
          zonaPorDefectoId: String(value),
        });
      }

      if (key === 'activo' || key === 'estado') {
        const activo =
          value === true || value === 'true' || value === 1 || value === '1';
        conditions.push({ activo });
      }

      if (key === 'q' || key === 'query' || key === 'term') {
        conditions.push({
          OR: [
            { nombre: { contains: String(value), mode: 'insensitive' } },
            { ssn: { contains: String(value), mode: 'insensitive' } },
            { telefono: { contains: String(value), mode: 'insensitive' } },
          ],
        });
      }

      if (key === 'desde') {
        valueDesde = String(value);
      }

      if (key === 'hasta') {
        valueHasta = String(value);
      }
    });

    if (valueDesde && valueHasta) {
      conditions.push({
        creadoEn: {
          gte: dayjs(valueDesde).startOf('day').toDate(),
          lte: dayjs(valueHasta).endOf('day').toDate(),
        },
      });
    }

    return conditions;
  }

  private buildWhereClause(
    conditions: Prisma.UsuarioWhereInput[],
  ): Prisma.UsuarioWhereInput {
    return conditions.length > 0 ? { AND: conditions } : {};
  }

  async create(createUsuarioDto: CreateUsuarioDto) {
    const { nombre, ssn, telefono, pin, rolId, zonaPorDefectoId } =
      createUsuarioDto;
    const ssnLimpio = ssn.trim();
    const pinLimpio = pin.trim();

    const [existingSsn, existingPin] = await Promise.all([
      this.prisma.usuario.findUnique({
        where: { ssn: ssnLimpio },
        select: { id: true },
      }),
      this.prisma.usuario.findUnique({
        where: { pin: pinLimpio },
        select: { id: true },
      }),
    ]);

    if (existingSsn) {
      throw new ConflictException(
        `Ya existe un usuario registrado con el SSN "${ssnLimpio}"`,
      );
    }

    if (existingPin) {
      throw new ConflictException(
        'El PIN ingresado ya está asignado a otro usuario',
      );
    }

    await this.validarRolExistente(rolId);
    await this.validarZonaExistente(zonaPorDefectoId);

    return this.prisma.usuario.create({
      data: {
        nombre: nombre.trim(),
        ssn: ssnLimpio,
        ...(telefono !== undefined ? { telefono: telefono.trim() } : {}),
        pin: pinLimpio,
        rolId,
        ...(zonaPorDefectoId !== undefined ? { zonaPorDefectoId } : {}),
      },
      select: USUARIO_SELECT,
    });
  }

  async findAll(paginationDto: PaginateDto) {
    const { currentPage, currentLimit, skip } =
      calculatePagination(paginationDto);
    const search = paginationDto.search || {};
    const conditions = this.buildConditions(search);
    const whereClause = this.buildWhereClause(conditions);

    const [usuarios, total] = await Promise.all([
      this.prisma.usuario.findMany({
        where: whereClause,
        select: USUARIO_SELECT,
        orderBy: { creadoEn: 'desc' },
        take: currentLimit,
        skip,
      }),
      this.prisma.usuario.count({
        where: whereClause,
      }),
    ]);

    return {
      item: usuarios,
      total,
      page: currentPage,
      limit: currentLimit,
    };
  }

  async findOne(id: string) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { id },
      select: USUARIO_SELECT,
    });

    if (!usuario) {
      throw new NotFoundException(`El usuario con ID #${id} no existe`);
    }

    return usuario;
  }

  async update(id: string, updateUsuarioDto: UpdateUsuarioDto) {
    await this.findOne(id);
    const { nombre, ssn, telefono, pin, rolId, zonaPorDefectoId, activo } =
      updateUsuarioDto;

    const ssnLimpio = ssn !== undefined ? ssn.trim() : undefined;
    const pinLimpio = pin !== undefined ? pin.trim() : undefined;

    if (ssnLimpio !== undefined) {
      const duplicateSsn = await this.prisma.usuario.findFirst({
        where: {
          id: { not: id },
          ssn: ssnLimpio,
        },
        select: { id: true },
      });

      if (duplicateSsn) {
        throw new ConflictException(
          `Ya existe otro usuario registrado con el SSN "${ssnLimpio}"`,
        );
      }
    }

    if (pinLimpio !== undefined) {
      const duplicatePin = await this.prisma.usuario.findFirst({
        where: {
          id: { not: id },
          pin: pinLimpio,
        },
        select: { id: true },
      });

      if (duplicatePin) {
        throw new ConflictException(
          'El PIN ingresado ya está asignado a otro usuario',
        );
      }
    }

    if (rolId !== undefined) {
      await this.validarRolExistente(rolId);
    }

    if (zonaPorDefectoId !== undefined) {
      await this.validarZonaExistente(zonaPorDefectoId);
    }

    return this.prisma.usuario.update({
      where: { id },
      data: {
        ...(nombre !== undefined ? { nombre: nombre.trim() } : {}),
        ...(ssnLimpio !== undefined ? { ssn: ssnLimpio } : {}),
        ...(telefono !== undefined ? { telefono: telefono.trim() } : {}),
        ...(pinLimpio !== undefined ? { pin: pinLimpio } : {}),
        ...(rolId !== undefined ? { rolId } : {}),
        ...(zonaPorDefectoId !== undefined ? { zonaPorDefectoId } : {}),
        ...(activo !== undefined ? { activo } : {}),
      },
      select: USUARIO_SELECT,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.usuario.delete({
      where: { id },
      select: USUARIO_SELECT,
    });
  }
}
