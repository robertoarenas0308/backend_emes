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
import { CreatePlantillaTareaCateringDto } from './dto/create-plantilla_tarea_catering.dto.js';
import { UpdatePlantillaTareaCateringDto } from './dto/update-plantilla_tarea_catering.dto.js';

const PLANTILLA_TAREA_CATERING_INCLUDE = {
  zonaPorDefecto: {
    select: {
      id: true,
      nombre: true,
      orden: true,
      activa: true,
    },
  },
} satisfies Prisma.PlantillaTareaCateringInclude;

@Injectable()
export class PlantillaTareaCateringService {
  constructor(private readonly prisma: PrismaService) {}

  private async validarZonaExistente(zonaId: string) {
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

  private async reubicarOrden(
    tx: Prisma.TransactionClient,
    targetId: string,
    ordenSolicitado: number,
  ): Promise<void> {
    const otrasPlantillas = await tx.plantillaTareaCatering.findMany({
      where: {
        id: { not: targetId },
      },
      orderBy: [{ orden: 'asc' }, { creadoEn: 'asc' }],
      select: { id: true, orden: true },
    });

    const totalConActual = otrasPlantillas.length + 1;
    const ordenFinal = Math.min(Math.max(1, ordenSolicitado), totalConActual);
    const indiceInsercion = ordenFinal - 1;

    const listaOrdenadaIds = otrasPlantillas.map((p) => p.id);
    listaOrdenadaIds.splice(indiceInsercion, 0, targetId);

    const mapaOrdenActual = new Map<string, number>(
      otrasPlantillas.map((p) => [p.id, p.orden]),
    );

    for (let i = 0; i < listaOrdenadaIds.length; i++) {
      const itemId = listaOrdenadaIds[i];
      const nuevoOrden = i + 1;

      if (itemId === targetId || mapaOrdenActual.get(itemId) !== nuevoOrden) {
        await tx.plantillaTareaCatering.update({
          where: { id: itemId },
          data: { orden: nuevoOrden },
        });
      }
    }
  }

  private buildConditions(
    search: Record<string, any>,
  ): Prisma.PlantillaTareaCateringWhereInput[] {
    const conditions: Prisma.PlantillaTareaCateringWhereInput[] = [];
    let valueDesde: string | null = null;
    let valueHasta: string | null = null;

    Object.entries(search).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') return;

      if (key === 'titulo') {
        conditions.push({
          titulo: { contains: String(value), mode: 'insensitive' },
        });
      }

      if (key === 'minutosAntes' || key === 'minutos_antes') {
        const minutosNumber = Number(value);
        if (!Number.isNaN(minutosNumber)) {
          conditions.push({ minutosAntes: minutosNumber });
        }
      }

      if (key === 'orden') {
        const ordenNumber = Number(value);
        if (!Number.isNaN(ordenNumber)) {
          conditions.push({ orden: ordenNumber });
        }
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

      if (key === 'activa' || key === 'activo' || key === 'estado') {
        const activa =
          value === true || value === 'true' || value === 1 || value === '1';
        conditions.push({ activa });
      }

      if (key === 'q' || key === 'query' || key === 'term') {
        conditions.push({
          OR: [{ titulo: { contains: String(value), mode: 'insensitive' } }],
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
    conditions: Prisma.PlantillaTareaCateringWhereInput[],
  ): Prisma.PlantillaTareaCateringWhereInput {
    return conditions.length > 0 ? { AND: conditions } : {};
  }

  async create(
    createPlantillaTareaCateringDto: CreatePlantillaTareaCateringDto,
  ) {
    const { titulo, minutosAntes, zonaPorDefectoId } =
      createPlantillaTareaCateringDto;
    const tituloLimpio = titulo.trim();

    const existingTitulo =
      await this.prisma.plantillaTareaCatering.findFirst({
        where: {
          titulo: {
            equals: tituloLimpio,
            mode: 'insensitive',
          },
        },
        select: { id: true },
      });

    if (existingTitulo) {
      throw new ConflictException(
        `Ya existe una plantilla de tarea de catering con el título "${tituloLimpio}"`,
      );
    }

    await this.validarZonaExistente(zonaPorDefectoId);

    const maxOrden = await this.prisma.plantillaTareaCatering.aggregate({
      _max: { orden: true },
    });
    const siguienteOrden = (maxOrden._max.orden ?? 0) + 1;

    return this.prisma.plantillaTareaCatering.create({
      data: {
        titulo: tituloLimpio,
        minutosAntes,
        orden: siguienteOrden,
        zonaPorDefectoId,
      },
      include: PLANTILLA_TAREA_CATERING_INCLUDE,
    });
  }

  async findAll(paginationDto: PaginateDto) {
    const { currentPage, currentLimit, skip } =
      calculatePagination(paginationDto);
    const search = paginationDto.search || {};
    const conditions = this.buildConditions(search);
    const whereClause = this.buildWhereClause(conditions);

    const [plantillas, total] = await Promise.all([
      this.prisma.plantillaTareaCatering.findMany({
        where: whereClause,
        include: PLANTILLA_TAREA_CATERING_INCLUDE,
        orderBy: [{ orden: 'asc' }, { minutosAntes: 'desc' }],
        take: currentLimit,
        skip,
      }),
      this.prisma.plantillaTareaCatering.count({
        where: whereClause,
      }),
    ]);

    return {
      item: plantillas,
      total,
      page: currentPage,
      limit: currentLimit,
    };
  }

  async findOne(id: string) {
    const plantilla = await this.prisma.plantillaTareaCatering.findUnique({
      where: { id },
      include: PLANTILLA_TAREA_CATERING_INCLUDE,
    });

    if (!plantilla) {
      throw new NotFoundException(
        `La plantilla de tarea de catering con ID #${id} no existe`,
      );
    }

    return plantilla;
  }

  async update(
    id: string,
    updatePlantillaTareaCateringDto: UpdatePlantillaTareaCateringDto,
  ) {
    await this.findOne(id);
    const { titulo, minutosAntes, zonaPorDefectoId, orden, activa } =
      updatePlantillaTareaCateringDto;

    const tituloLimpio = titulo !== undefined ? titulo.trim() : undefined;

    if (tituloLimpio !== undefined) {
      const duplicateTitulo =
        await this.prisma.plantillaTareaCatering.findFirst({
          where: {
            id: { not: id },
            titulo: {
              equals: tituloLimpio,
              mode: 'insensitive',
            },
          },
          select: { id: true },
        });

      if (duplicateTitulo) {
        throw new ConflictException(
          `Ya existe otra plantilla de tarea de catering con el título "${tituloLimpio}"`,
        );
      }
    }

    if (zonaPorDefectoId !== undefined) {
      await this.validarZonaExistente(zonaPorDefectoId);
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.plantillaTareaCatering.update({
        where: { id },
        data: {
          ...(tituloLimpio !== undefined ? { titulo: tituloLimpio } : {}),
          ...(minutosAntes !== undefined ? { minutosAntes } : {}),
          ...(zonaPorDefectoId !== undefined ? { zonaPorDefectoId } : {}),
          ...(activa !== undefined ? { activa } : {}),
        },
      });

      if (orden !== undefined) {
        await this.reubicarOrden(tx, id, orden);
      }

      return tx.plantillaTareaCatering.findUnique({
        where: { id },
        include: PLANTILLA_TAREA_CATERING_INCLUDE,
      });
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.$transaction(async (tx) => {
      const plantillaEliminada = await tx.plantillaTareaCatering.delete({
        where: { id },
        include: PLANTILLA_TAREA_CATERING_INCLUDE,
      });

      const restantes = await tx.plantillaTareaCatering.findMany({
        orderBy: [{ orden: 'asc' }, { creadoEn: 'asc' }],
        select: { id: true, orden: true },
      });

      for (let i = 0; i < restantes.length; i++) {
        const nuevoOrden = i + 1;
        if (restantes[i].orden !== nuevoOrden) {
          await tx.plantillaTareaCatering.update({
            where: { id: restantes[i].id },
            data: { orden: nuevoOrden },
          });
        }
      }

      return plantillaEliminada;
    });
  }
}
