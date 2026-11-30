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
import { CreatePlantillaRutinaDiariaDto } from './dto/create-plantilla_rutina_diaria.dto.js';
import { UpdatePlantillaRutinaDiariaDto } from './dto/update-plantilla_rutina_diaria.dto.js';

const PLANTILLA_RUTINA_DIARIA_INCLUDE = {
  zona: {
    select: {
      id: true,
      nombre: true,
      orden: true,
      activa: true,
    },
  },
  _count: {
    select: {
      tareas: true,
    },
  },
} satisfies Prisma.PlantillaRutinaDiariaInclude;

@Injectable()
export class PlantillaRutinaDiariaService {
  constructor(private readonly prisma: PrismaService) {}

  private async validarZonaExistente(zonaId: string) {
    const zona = await this.prisma.zona.findUnique({
      where: { id: zonaId },
      select: { id: true },
    });

    if (!zona) {
      throw new NotFoundException(`La zona con ID #${zonaId} no existe`);
    }
  }

  private async renumerarZona(
    tx: Prisma.TransactionClient,
    zonaId: string,
  ): Promise<void> {
    const tareasZona = await tx.plantillaRutinaDiaria.findMany({
      where: { zonaId },
      orderBy: [{ orden: 'asc' }, { creadoEn: 'asc' }],
      select: { id: true, orden: true },
    });

    for (let i = 0; i < tareasZona.length; i++) {
      const ordenEsperado = i + 1;
      if (tareasZona[i].orden !== ordenEsperado) {
        await tx.plantillaRutinaDiaria.update({
          where: { id: tareasZona[i].id },
          data: { orden: ordenEsperado },
        });
      }
    }
  }

  private async reubicarOrdenEnZona(
    tx: Prisma.TransactionClient,
    zonaId: string,
    targetId: string,
    ordenSolicitado: number,
  ): Promise<void> {
    const otrasTareas = await tx.plantillaRutinaDiaria.findMany({
      where: {
        zonaId,
        id: { not: targetId },
      },
      orderBy: [{ orden: 'asc' }, { creadoEn: 'asc' }],
      select: { id: true, orden: true },
    });

    const totalConActual = otrasTareas.length + 1;
    const ordenFinal = Math.min(Math.max(1, ordenSolicitado), totalConActual);
    const indiceInsercion = ordenFinal - 1;

    const listaOrdenadaIds = otrasTareas.map((t) => t.id);
    listaOrdenadaIds.splice(indiceInsercion, 0, targetId);

    const mapaOrdenActual = new Map<string, number>(
      otrasTareas.map((t) => [t.id, t.orden]),
    );

    for (let i = 0; i < listaOrdenadaIds.length; i++) {
      const itemId = listaOrdenadaIds[i];
      const nuevoOrden = i + 1;

      if (itemId === targetId || mapaOrdenActual.get(itemId) !== nuevoOrden) {
        await tx.plantillaRutinaDiaria.update({
          where: { id: itemId },
          data: { orden: nuevoOrden },
        });
      }
    }
  }

  private buildConditions(
    search: Record<string, any>,
  ): Prisma.PlantillaRutinaDiariaWhereInput[] {
    const conditions: Prisma.PlantillaRutinaDiariaWhereInput[] = [];
    let valueDesde: string | null = null;
    let valueHasta: string | null = null;

    Object.entries(search).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') return;

      if (key === 'titulo') {
        conditions.push({
          titulo: { contains: String(value), mode: 'insensitive' },
        });
      }

      if (key === 'descripcion') {
        conditions.push({
          descripcion: { contains: String(value), mode: 'insensitive' },
        });
      }

      if (key === 'horaInicio' || key === 'hora_inicio') {
        conditions.push({
          horaInicio: { contains: String(value), mode: 'insensitive' },
        });
      }

      if (key === 'horaFin' || key === 'hora_fin') {
        conditions.push({
          horaFin: { contains: String(value), mode: 'insensitive' },
        });
      }

      if (key === 'orden') {
        const ordenNumber = Number(value);
        if (!Number.isNaN(ordenNumber)) {
          conditions.push({ orden: ordenNumber });
        }
      }

      if (key === 'zonaId' || key === 'zona_id') {
        conditions.push({
          zonaId: String(value),
        });
      }

      if (key === 'activa' || key === 'activo' || key === 'estado') {
        const activa =
          value === true || value === 'true' || value === 1 || value === '1';
        conditions.push({ activa });
      }

      if (key === 'q' || key === 'query' || key === 'term') {
        conditions.push({
          OR: [
            { titulo: { contains: String(value), mode: 'insensitive' } },
            { descripcion: { contains: String(value), mode: 'insensitive' } },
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
    conditions: Prisma.PlantillaRutinaDiariaWhereInput[],
  ): Prisma.PlantillaRutinaDiariaWhereInput {
    return conditions.length > 0 ? { AND: conditions } : {};
  }

  async create(createPlantillaRutinaDiariaDto: CreatePlantillaRutinaDiariaDto) {
    const { titulo, descripcion, horaInicio, horaFin, zonaId } =
      createPlantillaRutinaDiariaDto;
    const tituloLimpio = titulo.trim();

    await this.validarZonaExistente(zonaId);

    const existingTitulo =
      await this.prisma.plantillaRutinaDiaria.findFirst({
        where: {
          zonaId,
          titulo: {
            equals: tituloLimpio,
            mode: 'insensitive',
          },
        },
        select: { id: true },
      });

    if (existingTitulo) {
      throw new ConflictException(
        `Ya existe una plantilla de rutina diaria con el título "${tituloLimpio}" en esta zona`,
      );
    }

    const maxOrden = await this.prisma.plantillaRutinaDiaria.aggregate({
      where: { zonaId },
      _max: { orden: true },
    });
    const siguienteOrden = (maxOrden._max.orden ?? 0) + 1;

    return this.prisma.plantillaRutinaDiaria.create({
      data: {
        titulo: tituloLimpio,
        ...(descripcion !== undefined
          ? { descripcion: descripcion ? descripcion.trim() : null }
          : {}),
        horaInicio: horaInicio.trim(),
        horaFin: horaFin ? horaFin.trim() : '',
        orden: siguienteOrden,
        zonaId,
      },
      include: PLANTILLA_RUTINA_DIARIA_INCLUDE,
    });
  }

  async findAll(paginationDto: PaginateDto) {
    const { currentPage, currentLimit, skip } =
      calculatePagination(paginationDto);
    const search = paginationDto.search || {};
    const conditions = this.buildConditions(search);
    const whereClause = this.buildWhereClause(conditions);

    const [plantillas, total] = await Promise.all([
      this.prisma.plantillaRutinaDiaria.findMany({
        where: whereClause,
        include: PLANTILLA_RUTINA_DIARIA_INCLUDE,
        orderBy: [
          { zona: { orden: 'asc' } },
          { orden: 'asc' },
          { horaInicio: 'asc' },
        ],
        take: currentLimit,
        skip,
      }),
      this.prisma.plantillaRutinaDiaria.count({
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
    const plantilla = await this.prisma.plantillaRutinaDiaria.findUnique({
      where: { id },
      include: PLANTILLA_RUTINA_DIARIA_INCLUDE,
    });

    if (!plantilla) {
      throw new NotFoundException(
        `La plantilla de rutina diaria con ID #${id} no existe`,
      );
    }

    return plantilla;
  }

  async update(
    id: string,
    updatePlantillaRutinaDiariaDto: UpdatePlantillaRutinaDiariaDto,
  ) {
    const plantillaActual = await this.findOne(id);
    const { titulo, descripcion, horaInicio, horaFin, zonaId, orden, activa } =
      updatePlantillaRutinaDiariaDto;

    if (zonaId !== undefined) {
      await this.validarZonaExistente(zonaId);
    }

    const tituloLimpio = titulo !== undefined ? titulo.trim() : undefined;
    const zonaObjetivo = zonaId ?? plantillaActual.zonaId;
    const tituloObjetivo = tituloLimpio ?? plantillaActual.titulo;
    const cambioDeZona =
      zonaId !== undefined && zonaId !== plantillaActual.zonaId;

    if (tituloLimpio !== undefined || zonaId !== undefined) {
      const duplicateTitulo =
        await this.prisma.plantillaRutinaDiaria.findFirst({
          where: {
            id: { not: id },
            zonaId: zonaObjetivo,
            titulo: {
              equals: tituloObjetivo,
              mode: 'insensitive',
            },
          },
          select: { id: true },
        });

      if (duplicateTitulo) {
        throw new ConflictException(
          `Ya existe otra plantilla de rutina diaria con el título "${tituloObjetivo}" en esta zona`,
        );
      }
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.plantillaRutinaDiaria.update({
        where: { id },
        data: {
          ...(tituloLimpio !== undefined ? { titulo: tituloLimpio } : {}),
          ...(descripcion !== undefined
            ? { descripcion: descripcion ? descripcion.trim() : null }
            : {}),
          ...(horaInicio !== undefined
            ? { horaInicio: horaInicio.trim() }
            : {}),
          ...(horaFin !== undefined
            ? { horaFin: horaFin ? horaFin.trim() : '' }
            : {}),
          ...(zonaId !== undefined ? { zonaId } : {}),
          ...(activa !== undefined ? { activa } : {}),
        },
      });

      if (cambioDeZona) {
        await this.renumerarZona(tx, plantillaActual.zonaId);
        const ordenEnNuevaZona =
          orden ??
          (await tx.plantillaRutinaDiaria.count({
            where: { zonaId: zonaObjetivo },
          }));
        await this.reubicarOrdenEnZona(
          tx,
          zonaObjetivo,
          id,
          ordenEnNuevaZona,
        );
      } else if (orden !== undefined) {
        await this.reubicarOrdenEnZona(tx, zonaObjetivo, id, orden);
      }

      return tx.plantillaRutinaDiaria.findUnique({
        where: { id },
        include: PLANTILLA_RUTINA_DIARIA_INCLUDE,
      });
    });
  }

  async remove(id: string) {
    const plantilla = await this.findOne(id);

    return this.prisma.$transaction(async (tx) => {
      const plantillaEliminada = await tx.plantillaRutinaDiaria.delete({
        where: { id },
        include: PLANTILLA_RUTINA_DIARIA_INCLUDE,
      });

      await this.renumerarZona(tx, plantilla.zonaId);

      return plantillaEliminada;
    });
  }
}
