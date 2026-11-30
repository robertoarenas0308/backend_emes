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
import { CreateZonaDto } from './dto/create-zona.dto.js';
import { UpdateZonaDto } from './dto/update-zona.dto.js';

const ZONA_INCLUDE = {
  _count: {
    select: {
      usuarios: true,
      plantillasCatering: true,
      plantillasRutina: true,
      planesDelDia: true,
      tareas: true,
    },
  },
} satisfies Prisma.ZonaInclude;

@Injectable()
export class ZonaService {
  constructor(private readonly prisma: PrismaService) {}

  private buildConditions(
    search: Record<string, any>,
  ): Prisma.ZonaWhereInput[] {
    const conditions: Prisma.ZonaWhereInput[] = [];
    let valueDesde: string | null = null;
    let valueHasta: string | null = null;

    Object.entries(search).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') return;

      if (key === 'nombre') {
        conditions.push({
          nombre: { contains: String(value), mode: 'insensitive' },
        });
      }

      if (key === 'orden') {
        const ordenNumber = Number(value);
        if (!Number.isNaN(ordenNumber)) {
          conditions.push({ orden: ordenNumber });
        }
      }

      if (key === 'activa' || key === 'activo' || key === 'estado') {
        const activa =
          value === true || value === 'true' || value === 1 || value === '1';
        conditions.push({ activa });
      }

      if (key === 'q' || key === 'query' || key === 'term') {
        conditions.push({
          OR: [{ nombre: { contains: String(value), mode: 'insensitive' } }],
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
    conditions: Prisma.ZonaWhereInput[],
  ): Prisma.ZonaWhereInput {
    return conditions.length > 0 ? { AND: conditions } : {};
  }

  async create(createZonaDto: CreateZonaDto) {
    const { nombre } = createZonaDto;
    const nombreLimpio = nombre.trim();

    const existingZona = await this.prisma.zona.findFirst({
      where: {
        nombre: {
          equals: nombreLimpio,
          mode: 'insensitive',
        },
      },
    });

    if (existingZona) {
      throw new ConflictException(
        `Ya existe una zona registrada con el nombre "${nombreLimpio}"`,
      );
    }

    const maxOrden = await this.prisma.zona.aggregate({
      _max: { orden: true },
    });
    const siguienteOrden = (maxOrden._max.orden ?? 0) + 1;

    return this.prisma.zona.create({
      data: {
        nombre: nombreLimpio,
        orden: siguienteOrden,
      },
      include: ZONA_INCLUDE,
    });
  }

  async findAll(paginationDto: PaginateDto) {
    const { currentPage, currentLimit, skip } =
      calculatePagination(paginationDto);
    const search = paginationDto.search || {};
    const conditions = this.buildConditions(search);
    const whereClause = this.buildWhereClause(conditions);

    const [zonas, total] = await Promise.all([
      this.prisma.zona.findMany({
        where: whereClause,
        include: ZONA_INCLUDE,
        orderBy: [{ orden: 'asc' }, { nombre: 'asc' }],
        take: currentLimit,
        skip,
      }),
      this.prisma.zona.count({
        where: whereClause,
      }),
    ]);

    return {
      item: zonas,
      total,
      page: currentPage,
      limit: currentLimit,
    };
  }

  async findOne(id: string) {
    const zona = await this.prisma.zona.findUnique({
      where: { id },
      include: ZONA_INCLUDE,
    });

    if (!zona) {
      throw new NotFoundException(`La zona con ID #${id} no existe`);
    }

    return zona;
  }

  async update(id: string, updateZonaDto: UpdateZonaDto) {
    await this.findOne(id);
    const { nombre, activa } = updateZonaDto;
    const nombreLimpio = nombre !== undefined ? nombre.trim() : undefined;

    if (nombreLimpio !== undefined) {
      const duplicateZona = await this.prisma.zona.findFirst({
        where: {
          id: { not: id },
          nombre: {
            equals: nombreLimpio,
            mode: 'insensitive',
          },
        },
      });

      if (duplicateZona) {
        throw new ConflictException(
          `Ya existe otra zona registrada con el nombre "${nombreLimpio}"`,
        );
      }
    }

    return this.prisma.zona.update({
      where: { id },
      data: {
        ...(nombreLimpio !== undefined ? { nombre: nombreLimpio } : {}),
        ...(activa !== undefined ? { activa } : {}),
      },
      include: ZONA_INCLUDE,
    });
  }

  async remove(id: string) {
    const zona = await this.findOne(id);

    const totalDependenciasRestrict =
      zona._count.plantillasCatering +
      zona._count.plantillasRutina +
      zona._count.planesDelDia +
      zona._count.tareas;

    if (totalDependenciasRestrict > 0) {
      throw new ConflictException(
        'No se puede eliminar la zona porque tiene plantillas, planes del día o tareas asociadas',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const zonaEliminada = await tx.zona.delete({
        where: { id },
      });

      const restantes = await tx.zona.findMany({
        orderBy: [{ orden: 'asc' }, { creadoEn: 'asc' }],
        select: { id: true, orden: true },
      });

      for (let i = 0; i < restantes.length; i++) {
        const nuevoOrden = i + 1;
        if (restantes[i].orden !== nuevoOrden) {
          await tx.zona.update({
            where: { id: restantes[i].id },
            data: { orden: nuevoOrden },
          });
        }
      }

      return zonaEliminada;
    });
  }
}
