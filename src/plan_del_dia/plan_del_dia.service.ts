import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import dayjs from 'dayjs';
import { PaginateDto } from '../common/dto/pagination.dto.js';
import { calculatePagination } from '../common/helpers/index.js';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePlanDelDiaDto } from './dto/create-plan_del_dia.dto.js';
import { UpdatePlanDelDiaDto } from './dto/update-plan_del_dia.dto.js';

const PLAN_DEL_DIA_INCLUDE = {
  zona: {
    select: {
      id: true,
      nombre: true,
      orden: true,
      activa: true,
    },
  },
  creadoPor: {
    select: {
      id: true,
      nombre: true,
      ssn: true,
      telefono: true,
    },
  },
  tareaZona: {
    include: {
      ejecutadaPor: {
        select: {
          id: true,
          nombre: true,
        },
      },
    },
  },
} satisfies Prisma.PlanDelDiaInclude;

@Injectable()
export class PlanDelDiaService {
  constructor(private readonly prisma: PrismaService) {}

  private parseFechaServicio(fechaStr: string): Date {
    const parsed = dayjs(fechaStr);
    if (!parsed.isValid()) {
      throw new BadRequestException(
        `El formato de fechaServicio "${fechaStr}" no es válido`,
      );
    }
    return parsed.startOf('day').toDate();
  }

  private parseHoraLimite(
    fechaServicioStr: string,
    horaLimiteStr?: string | null,
  ): Date | null {
    if (horaLimiteStr === undefined || horaLimiteStr === null || horaLimiteStr.trim() === '') {
      return null;
    }

    const trimmed = horaLimiteStr.trim();
    const timeOnlyMatch = /^(\d{1,2}):([0-5]\d)(?::([0-5]\d))?$/.exec(
      trimmed,
    );

    if (timeOnlyMatch) {
      const horas = Number(timeOnlyMatch[1]);
      if (horas > 23) {
        throw new BadRequestException(
          `El formato de horaLimite "${horaLimiteStr}" no es válido`,
        );
      }
      const hh = String(horas).padStart(2, '0');
      const mm = timeOnlyMatch[2];
      const ss = timeOnlyMatch[3] ?? '00';
      const baseFecha = dayjs(fechaServicioStr).format('YYYY-MM-DD');
      const combined = dayjs(`${baseFecha}T${hh}:${mm}:${ss}`);
      if (!combined.isValid()) {
        throw new BadRequestException(
          `El formato de horaLimite "${horaLimiteStr}" no es válido`,
        );
      }
      return combined.toDate();
    }

    const parsed = dayjs(trimmed);
    if (!parsed.isValid()) {
      throw new BadRequestException(
        `El formato de horaLimite "${horaLimiteStr}" no es válido`,
      );
    }
    return parsed.toDate();
  }

  private async validarZonaExistente(zonaId: string) {
    const zona = await this.prisma.zona.findUnique({
      where: { id: zonaId },
      select: { id: true },
    });

    if (!zona) {
      throw new NotFoundException(`La zona con ID #${zonaId} no existe`);
    }
  }

  private async validarUsuarioExistente(creadoPorId?: string | null) {
    if (!creadoPorId) return;

    const usuario = await this.prisma.usuario.findUnique({
      where: { id: creadoPorId },
      select: { id: true },
    });

    if (!usuario) {
      throw new NotFoundException(
        `El usuario autenticado con ID #${creadoPorId} no existe`,
      );
    }
  }

  private buildConditions(
    search: Record<string, any>,
  ): Prisma.PlanDelDiaWhereInput[] {
    const conditions: Prisma.PlanDelDiaWhereInput[] = [];
    let valueDesde: string | null = null;
    let valueHasta: string | null = null;

    Object.entries(search).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') return;

      if (key === 'titulo') {
        conditions.push({
          titulo: { contains: String(value), mode: 'insensitive' },
        });
      }

      if (key === 'zonaId' || key === 'zona_id') {
        conditions.push({
          zonaId: String(value),
        });
      }

      if (key === 'creadoPorId' || key === 'creado_por_id') {
        conditions.push({
          creadoPorId: String(value),
        });
      }

      if (key === 'fechaServicio' || key === 'fecha_servicio') {
        const fechaParsed = dayjs(String(value));
        if (fechaParsed.isValid()) {
          conditions.push({
            fechaServicio: {
              gte: fechaParsed.startOf('day').toDate(),
              lte: fechaParsed.endOf('day').toDate(),
            },
          });
        }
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
        fechaServicio: {
          gte: dayjs(valueDesde).startOf('day').toDate(),
          lte: dayjs(valueHasta).endOf('day').toDate(),
        },
      });
    }

    return conditions;
  }

  private buildWhereClause(
    conditions: Prisma.PlanDelDiaWhereInput[],
  ): Prisma.PlanDelDiaWhereInput {
    return conditions.length > 0 ? { AND: conditions } : {};
  }

  async create(
    createPlanDelDiaDto: CreatePlanDelDiaDto,
    creadoPorId?: string,
  ) {
    const { fechaServicio, titulo, horaLimite, zonaId } = createPlanDelDiaDto;

    const fechaServicioDate = this.parseFechaServicio(fechaServicio);
    const horaLimiteDate = this.parseHoraLimite(fechaServicio, horaLimite);

    await this.validarZonaExistente(zonaId);
    await this.validarUsuarioExistente(creadoPorId);

    return this.prisma.planDelDia.create({
      data: {
        fechaServicio: fechaServicioDate,
        titulo: titulo.trim(),
        horaLimite: horaLimiteDate,
        zonaId,
        ...(creadoPorId ? { creadoPorId } : {}),
      },
      include: PLAN_DEL_DIA_INCLUDE,
    });
  }

  async findAll(paginationDto: PaginateDto) {
    const { currentPage, currentLimit, skip } =
      calculatePagination(paginationDto);
    const search = paginationDto.search || {};
    const conditions = this.buildConditions(search);
    const whereClause = this.buildWhereClause(conditions);

    const [planes, total] = await Promise.all([
      this.prisma.planDelDia.findMany({
        where: whereClause,
        include: PLAN_DEL_DIA_INCLUDE,
        orderBy: [{ fechaServicio: 'asc' }, { horaLimite: 'asc' }],
        take: currentLimit,
        skip,
      }),
      this.prisma.planDelDia.count({
        where: whereClause,
      }),
    ]);

    return {
      item: planes,
      total,
      page: currentPage,
      limit: currentLimit,
    };
  }

  async findOne(id: string) {
    const plan = await this.prisma.planDelDia.findUnique({
      where: { id },
      include: PLAN_DEL_DIA_INCLUDE,
    });

    if (!plan) {
      throw new NotFoundException(
        `La tarea del plan del día con ID #${id} no existe`,
      );
    }

    return plan;
  }

  async update(id: string, updatePlanDelDiaDto: UpdatePlanDelDiaDto) {
    const planActual = await this.findOne(id);
    const { fechaServicio, titulo, horaLimite, zonaId } = updatePlanDelDiaDto;

    if (zonaId !== undefined) {
      await this.validarZonaExistente(zonaId);
    }

    const baseFechaStr =
      fechaServicio ?? dayjs(planActual.fechaServicio).format('YYYY-MM-DD');

    const nuevaFechaServicio =
      fechaServicio !== undefined
        ? this.parseFechaServicio(fechaServicio)
        : undefined;

    const nuevaHoraLimite =
      horaLimite !== undefined
        ? this.parseHoraLimite(baseFechaStr, horaLimite)
        : undefined;

    return this.prisma.planDelDia.update({
      where: { id },
      data: {
        ...(nuevaFechaServicio !== undefined
          ? { fechaServicio: nuevaFechaServicio }
          : {}),
        ...(titulo !== undefined ? { titulo: titulo.trim() } : {}),
        ...(nuevaHoraLimite !== undefined
          ? { horaLimite: nuevaHoraLimite }
          : {}),
        ...(zonaId !== undefined ? { zonaId } : {}),
      },
      include: PLAN_DEL_DIA_INCLUDE,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.planDelDia.delete({
      where: { id },
      include: PLAN_DEL_DIA_INCLUDE,
    });
  }
}
