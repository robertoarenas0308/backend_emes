import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import dayjs from 'dayjs';
import { PaginateDto } from '../common/dto/pagination.dto.js';
import { calculatePagination } from '../common/helpers/index.js';
import {
  EstadoTarea,
  OrigenTarea,
  Prisma,
} from '../generated/prisma/client.js';
import { PedidoCateringService } from '../pedido_catering/pedido_catering.service.js';
import { PlanDelDiaService } from '../plan_del_dia/plan_del_dia.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  CompletarTareaZonaDto,
  CreateCateringTareaZonaDto,
  CreatePlanDiaTareaZonaDto,
  TableroTareaZonaDto,
} from './dto/create-tarea_zona.dto.js';

const TAREA_ZONA_INCLUDE = {
  zona: {
    select: {
      id: true,
      nombre: true,
      orden: true,
      activa: true,
    },
  },
  ejecutadaPor: {
    select: {
      id: true,
      nombre: true,
      ssn: true,
    },
  },
  pedidoCatering: {
    select: {
      id: true,
      nombreCliente: true,
      fechaServicio: true,
      horaSalida: true,
      estado: true,
      notas: true,
    },
  },
  plantillaCatering: {
    select: {
      id: true,
      titulo: true,
      minutosAntes: true,
      orden: true,
    },
  },
  plantillaRutina: {
    select: {
      id: true,
      titulo: true,
      horaInicio: true,
      horaFin: true,
      orden: true,
    },
  },
  planDelDia: {
    select: {
      id: true,
      titulo: true,
      fechaServicio: true,
      horaLimite: true,
    },
  },
} satisfies Prisma.TareaZonaInclude;

@Injectable()
export class TareaZonaService {
  private readonly logger = new Logger(TareaZonaService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly planDelDiaService: PlanDelDiaService,
    private readonly pedidoCateringService: PedidoCateringService,
  ) {}

  private combinarFechaYHora(
    fechaBase: Date,
    horaStr?: string | null,
  ): Date | null {
    if (!horaStr || horaStr.trim() === '') return null;

    const fechaYmd = dayjs(fechaBase).format('YYYY-MM-DD');
    const combined = dayjs(`${fechaYmd}T${horaStr.trim()}`);
    if (!combined.isValid()) return null;

    return combined.toDate();
  }

  private async validarZonasExistentes(zonasIds: string[]) {
    if (!zonasIds || zonasIds.length === 0) return;

    const idsUnicos = [...new Set(zonasIds)];
    const existentes = await this.prisma.zona.findMany({
      where: { id: { in: idsUnicos } },
      select: { id: true },
    });

    if (existentes.length !== idsUnicos.length) {
      const encontradasSet = new Set(existentes.map((z) => z.id));
      const faltantes = idsUnicos.filter((id) => !encontradasSet.has(id));
      throw new NotFoundException(
        `Las siguientes zonas especificadas no existen: ${faltantes.join(', ')}`,
      );
    }
  }

  private buildConditions(
    search: Record<string, any>,
  ): Prisma.TareaZonaWhereInput[] {
    const conditions: Prisma.TareaZonaWhereInput[] = [];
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

      if (key === 'origen') {
        const origenUpper = String(value).toUpperCase() as OrigenTarea;
        if (
          ['CATERING', 'RUTINA_DIARIA', 'PLAN_DEL_DIA'].includes(origenUpper)
        ) {
          conditions.push({ origen: origenUpper });
        }
      }

      if (key === 'estado') {
        const estadoUpper = String(value).toUpperCase() as EstadoTarea;
        if (
          ['PENDIENTE', 'EN_PROGRESO', 'COMPLETADA', 'OMITIDA'].includes(
            estadoUpper,
          )
        ) {
          conditions.push({ estado: estadoUpper });
        }
      }

      if (key === 'pedidoCateringId' || key === 'pedido_catering_id') {
        conditions.push({
          pedidoCateringId: String(value),
        });
      }

      if (key === 'planDelDiaId' || key === 'plan_del_dia_id') {
        conditions.push({
          planDelDiaId: String(value),
        });
      }

      if (key === 'plantillaRutinaId' || key === 'plantilla_rutina_id') {
        conditions.push({
          plantillaRutinaId: String(value),
        });
      }

      if (key === 'ejecutadaPorId' || key === 'ejecutada_por_id') {
        conditions.push({
          ejecutadaPorId: String(value),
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
    conditions: Prisma.TareaZonaWhereInput[],
  ): Prisma.TareaZonaWhereInput {
    return conditions.length > 0 ? { AND: conditions } : {};
  }

  async crearPlanDia(
    createPlanDiaTareaZonaDto: CreatePlanDiaTareaZonaDto,
    creadoPorId?: string,
  ) {
    const planCreado = await this.planDelDiaService.create(
      createPlanDiaTareaZonaDto,
      creadoPorId,
    );

    const maxOrden = await this.prisma.tareaZona.aggregate({
      where: {
        zonaId: planCreado.zonaId,
        fechaServicio: planCreado.fechaServicio,
      },
      _max: { orden: true },
    });
    const siguienteOrden = (maxOrden._max.orden ?? 0) + 1;

    const tareaZona = await this.prisma.tareaZona.create({
      data: {
        fechaServicio: planCreado.fechaServicio,
        origen: 'PLAN_DEL_DIA',
        zonaId: planCreado.zonaId,
        titulo: planCreado.titulo,
        horaLimite: planCreado.horaLimite,
        orden: siguienteOrden,
        planDelDiaId: planCreado.id,
      },
      include: TAREA_ZONA_INCLUDE,
    });

    return {
      planDelDia: planCreado,
      tareaZona,
    };
  }

  async crearCatering(
    createCateringTareaZonaDto: CreateCateringTareaZonaDto,
    creadoPorId?: string,
  ) {
    const { tareas = [], ...datosPedidoCatering } = createCateringTareaZonaDto;

    if (tareas.length > 0) {
      await this.validarZonasExistentes(tareas.map((t) => t.zonaId));
    }

    const pedidoCreado = await this.pedidoCateringService.create(
      datosPedidoCatering,
      creadoPorId,
    );

    if (tareas.length > 0) {
      await this.prisma.tareaZona.createMany({
        data: tareas.map((tarea, index) => ({
          fechaServicio: pedidoCreado.fechaServicio,
          origen: 'CATERING',
          zonaId: tarea.zonaId,
          titulo: tarea.titulo.trim(),
          minutosAntes: tarea.minutosAntes,
          horaLimite: dayjs(pedidoCreado.horaSalida)
            .subtract(tarea.minutosAntes, 'minute')
            .toDate(),
          orden: index + 1,
          pedidoCateringId: pedidoCreado.id,
          plantillaCateringId: null,
        })),
      });
    }

    const tareasZonaCreadas = await this.prisma.tareaZona.findMany({
      where: { pedidoCateringId: pedidoCreado.id },
      orderBy: [{ orden: 'asc' }, { horaLimite: 'asc' }],
      include: TAREA_ZONA_INCLUDE,
    });

    return {
      pedidoCatering: pedidoCreado,
      tareasZona: tareasZonaCreadas,
    };
  }

  @Cron('0 7 * * *', {
    name: 'generar_tareas_rutina_diaria_7am',
  })
  async handleCronGenerarRutinaDiaria() {
    this.logger.log(
      '⏰ Ejecutando Cron 7:00 AM: Generando tareas de rutina diaria en TareaZona...',
    );
    await this.generarRutinaDiaria();
  }

  async generarRutinaDiaria(fechaServicioStr?: string) {
    const fechaTarget = fechaServicioStr ? dayjs(fechaServicioStr) : dayjs();

    if (!fechaTarget.isValid()) {
      throw new BadRequestException(
        `El formato de fechaServicio "${fechaServicioStr}" no es válido`,
      );
    }

    const fechaServicioDate = fechaTarget.startOf('day').toDate();

    const plantillasRutina =
      await this.prisma.plantillaRutinaDiaria.findMany({
        where: {
          activa: true,
          zona: {
            activa: true,
          },
        },
        orderBy: [{ zonaId: 'asc' }, { orden: 'asc' }],
      });

    if (plantillasRutina.length === 0) {
      return {
        fechaServicio: dayjs(fechaServicioDate).format('YYYY-MM-DD'),
        totalPlantillasActivas: 0,
        tareasInsertadas: 0,
      };
    }

    const resultado = await this.prisma.tareaZona.createMany({
      data: plantillasRutina.map((plantilla) => ({
        fechaServicio: fechaServicioDate,
        origen: 'RUTINA_DIARIA',
        zonaId: plantilla.zonaId,
        titulo: plantilla.titulo,
        horaInicio: this.combinarFechaYHora(
          fechaServicioDate,
          plantilla.horaInicio,
        ),
        horaLimite: this.combinarFechaYHora(
          fechaServicioDate,
          plantilla.horaFin,
        ),
        orden: plantilla.orden,
        plantillaRutinaId: plantilla.id,
      })),
      skipDuplicates: true,
    });

    this.logger.log(
      `✅ Rutina diaria (${dayjs(fechaServicioDate).format('YYYY-MM-DD')}): ${resultado.count} tareas nuevas insertadas en TareaZona.`,
    );

    return {
      fechaServicio: dayjs(fechaServicioDate).format('YYYY-MM-DD'),
      totalPlantillasActivas: plantillasRutina.length,
      tareasInsertadas: resultado.count,
    };
  }

  async findAll(paginationDto: PaginateDto) {
    const { currentPage, currentLimit, skip } =
      calculatePagination(paginationDto);
    const search = paginationDto.search || {};
    const conditions = this.buildConditions(search);
    const whereClause = this.buildWhereClause(conditions);

    const [tareas, total] = await Promise.all([
      this.prisma.tareaZona.findMany({
        where: whereClause,
        include: TAREA_ZONA_INCLUDE,
        orderBy: [
          { fechaServicio: 'asc' },
          { orden: 'asc' },
          { horaLimite: 'asc' },
        ],
        take: currentLimit,
        skip,
      }),
      this.prisma.tareaZona.count({
        where: whereClause,
      }),
    ]);

    return {
      item: tareas,
      total,
      page: currentPage,
      limit: currentLimit,
    };
  }

  async obtenerTablero(dto: TableroTareaZonaDto) {
    const fechaBase = dto.fechaServicio
      ? dayjs(dto.fechaServicio)
      : dto.ahora && !/^([01]\d|2[0-3]):([0-5]\d)/.test(dto.ahora.trim())
        ? dayjs(dto.ahora)
        : dayjs();

    if (!fechaBase.isValid()) {
      throw new BadRequestException(
        `El formato de fechaServicio "${dto.fechaServicio}" no es válido`,
      );
    }

    const fechaServicioDate = fechaBase.startOf('day').toDate();
    const fechaYmd = fechaBase.format('YYYY-MM-DD');

    let ahoraDate: Date;
    if (dto.ahora && dto.ahora.trim() !== '') {
      const ahoraStr = dto.ahora.trim();
      const timeOnlyMatch = /^(\d{1,2}):([0-5]\d)(?::([0-5]\d))?$/.exec(
        ahoraStr,
      );
      let parsedAhora: dayjs.Dayjs;
      if (timeOnlyMatch) {
        const horas = Number(timeOnlyMatch[1]);
        if (horas > 23) {
          throw new BadRequestException(
            `El formato de ahora "${dto.ahora}" no es válido`,
          );
        }
        const hh = String(horas).padStart(2, '0');
        const mm = timeOnlyMatch[2];
        const ss = timeOnlyMatch[3] ?? '00';
        parsedAhora = dayjs(`${fechaYmd}T${hh}:${mm}:${ss}`);
      } else {
        parsedAhora = dayjs(ahoraStr);
      }

      if (!parsedAhora.isValid()) {
        throw new BadRequestException(
          `El formato de ahora "${dto.ahora}" no es válido`,
        );
      }
      ahoraDate = parsedAhora.toDate();
    } else {
      ahoraDate = new Date();
    }

    const zonaIdsFilter =
      dto.zonaIds && dto.zonaIds.length > 0 ? dto.zonaIds : undefined;

    const [zonasActivas, tareasDelDia, cateringHoyCount] = await Promise.all([
      this.prisma.zona.findMany({
        where: {
          activa: true,
          ...(zonaIdsFilter ? { id: { in: zonaIdsFilter } } : {}),
        },
        orderBy: [{ orden: 'asc' }, { nombre: 'asc' }],
        select: {
          id: true,
          nombre: true,
          orden: true,
          activa: true,
        },
      }),
      this.prisma.tareaZona.findMany({
        where: {
          fechaServicio: fechaServicioDate,
          ...(zonaIdsFilter ? { zonaId: { in: zonaIdsFilter } } : {}),
        },
        include: TAREA_ZONA_INCLUDE,
        orderBy: [{ orden: 'asc' }, { horaLimite: 'asc' }],
      }),
      this.prisma.pedidoCatering.count({
        where: {
          fechaServicio: fechaServicioDate,
          estado: { not: 'CANCELADO' },
        },
      }),
    ]);

    const tareasVisibles = tareasDelDia
      .filter((tarea) => {
        if (tarea.estado === 'COMPLETADA' || tarea.estado === 'OMITIDA') {
          return true;
        }
        if (tarea.horaInicio !== null) {
          return ahoraDate.getTime() >= tarea.horaInicio.getTime();
        }
        return true;
      })
      .map((tarea) => {
        const vencida =
          tarea.estado === 'PENDIENTE' &&
          tarea.horaLimite !== null &&
          ahoraDate.getTime() > tarea.horaLimite.getTime();

        return {
          ...tarea,
          vencida,
        };
      });

    const tareasMasTarde = tareasDelDia
      .filter(
        (tarea) =>
          (tarea.estado === 'PENDIENTE' || tarea.estado === 'EN_PROGRESO') &&
          tarea.horaInicio !== null &&
          ahoraDate.getTime() < tarea.horaInicio.getTime(),
      )
      .sort((a, b) => {
        const aTime = a.horaInicio ? a.horaInicio.getTime() : 0;
        const bTime = b.horaInicio ? b.horaInicio.getTime() : 0;
        return aTime - bTime;
      })
      .map((tarea) => ({
        ...tarea,
        vencida: false,
      }));

    const zonasConTareas = zonasActivas.map((zona) => {
      const tareasZona = tareasVisibles.filter((t) => t.zonaId === zona.id);
      const tareasZonaMasTarde = tareasMasTarde.filter(
        (t) => t.zonaId === zona.id,
      );
      const total = tareasZona.length;
      const completadas = tareasZona.filter(
        (t) => t.estado === 'COMPLETADA',
      ).length;
      const vencidas = tareasZona.filter((t) => t.vencida).length;
      const porcentaje = total > 0 ? Math.round((completadas / total) * 100) : 0;

      return {
        ...zona,
        resumen: {
          total,
          completadas,
          pendientes: total - completadas,
          vencidas,
          porcentaje,
        },
        tareas: tareasZona,
        tareasMasTarde: tareasZonaMasTarde,
      };
    });

    const totalTareas = tareasVisibles.length;
    const totalCompletadas = tareasVisibles.filter(
      (t) => t.estado === 'COMPLETADA',
    ).length;
    const totalVencidas = tareasVisibles.filter((t) => t.vencida).length;

    return {
      fechaServicio: fechaYmd,
      ahora: ahoraDate.toISOString(),
      resumen: {
        totalTareas,
        completadas: totalCompletadas,
        pendientes: totalTareas - totalCompletadas,
        vencidas: totalVencidas,
        porcentaje:
          totalTareas > 0
            ? Math.round((totalCompletadas / totalTareas) * 100)
            : 0,
        cateringHoy: cateringHoyCount,
      },
      zonas: zonasConTareas,
      tareasMasTarde,
    };
  }

  async completarTarea(id: string, dto: CompletarTareaZonaDto) {
    const [tarea, usuario] = await Promise.all([
      this.prisma.tareaZona.findUnique({
        where: { id },
        select: { id: true },
      }),
      this.prisma.usuario.findUnique({
        where: { id: dto.ejecutadaPorId },
        select: { id: true, activo: true },
      }),
    ]);

    if (!tarea) {
      throw new NotFoundException(`La tarea con ID #${id} no existe`);
    }

    if (!usuario || !usuario.activo) {
      throw new NotFoundException(
        `El usuario ejecutor con ID #${dto.ejecutadaPorId} no existe o está inactivo`,
      );
    }

    return this.prisma.tareaZona.update({
      where: { id },
      data: {
        estado: 'COMPLETADA',
        ejecutadaPorId: dto.ejecutadaPorId,
        ejecutadaEn: new Date(),
      },
      include: TAREA_ZONA_INCLUDE,
    });
  }

  async eliminarPlanDia(planDelDiaId: string) {
    const plan = await this.prisma.planDelDia.findUnique({
      where: { id: planDelDiaId },
      select: { id: true },
    });

    if (!plan) {
      throw new NotFoundException(
        `El registro de PlanDelDia con ID #${planDelDiaId} no existe`,
      );
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.tareaZona.deleteMany({
        where: { planDelDiaId },
      });

      return tx.planDelDia.delete({
        where: { id: planDelDiaId },
      });
    });
  }

  async eliminarCatering(pedidoCateringId: string) {
    const pedido = await this.prisma.pedidoCatering.findUnique({
      where: { id: pedidoCateringId },
      select: { id: true },
    });

    if (!pedido) {
      throw new NotFoundException(
        `El pedido de catering con ID #${pedidoCateringId} no existe`,
      );
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.tareaZona.deleteMany({
        where: { pedidoCateringId },
      });

      return tx.pedidoCatering.delete({
        where: { id: pedidoCateringId },
      });
    });
  }

  async reabrirTarea(id: string) {
    const tarea = await this.prisma.tareaZona.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!tarea) {
      throw new NotFoundException(`La tarea con ID #${id} no existe`);
    }

    return this.prisma.tareaZona.update({
      where: { id },
      data: {
        estado: 'PENDIENTE',
        ejecutadaPorId: null,
        ejecutadaEn: null,
      },
      include: TAREA_ZONA_INCLUDE,
    });
  }

  async moverManana(id: string) {
    const tarea = await this.prisma.tareaZona.findUnique({
      where: { id },
      select: {
        id: true,
        fechaServicio: true,
        horaInicio: true,
        horaLimite: true,
        planDelDiaId: true,
      },
    });

    if (!tarea) {
      throw new NotFoundException(`La tarea con ID #${id} no existe`);
    }

    const fechaBaseStr = tarea.fechaServicio.toISOString().slice(0, 10);
    const nuevaFechaServicio = dayjs(fechaBaseStr)
      .add(1, 'day')
      .startOf('day')
      .toDate();

    const nuevaHoraInicio = tarea.horaInicio
      ? dayjs(tarea.horaInicio).add(1, 'day').toDate()
      : null;

    const nuevaHoraLimite = tarea.horaLimite
      ? dayjs(tarea.horaLimite).add(1, 'day').toDate()
      : null;

    return this.prisma.$transaction(async (tx) => {
      if (tarea.planDelDiaId) {
        await tx.planDelDia.update({
          where: { id: tarea.planDelDiaId },
          data: {
            fechaServicio: nuevaFechaServicio,
            horaLimite: nuevaHoraLimite,
          },
        });
      }

      return tx.tareaZona.update({
        where: { id },
        data: {
          fechaServicio: nuevaFechaServicio,
          horaInicio: nuevaHoraInicio,
          horaLimite: nuevaHoraLimite,
        },
        include: TAREA_ZONA_INCLUDE,
      });
    });
  }

  async actualizarZona(id: string, zonaId: string) {
    const tarea = await this.prisma.tareaZona.findUnique({
      where: { id },
      select: {
        id: true,
        planDelDiaId: true,
      },
    });

    if (!tarea) {
      throw new NotFoundException(`La tarea con ID #${id} no existe`);
    }

    await this.validarZonasExistentes([zonaId]);

    return this.prisma.$transaction(async (tx) => {
      if (tarea.planDelDiaId) {
        await tx.planDelDia.update({
          where: { id: tarea.planDelDiaId },
          data: { zonaId },
        });
      }

      return tx.tareaZona.update({
        where: { id },
        data: { zonaId },
        include: TAREA_ZONA_INCLUDE,
      });
    });
  }

  async resumenUsuarios(fechaServicioStr?: string) {
    const fechaBase = fechaServicioStr ? dayjs(fechaServicioStr) : dayjs();
    const hoyStr = fechaBase.format('YYYY-MM-DD');
    const hoyDate = dayjs(hoyStr).startOf('day').toDate();
    const hace5DiasDate = dayjs(hoyStr)
      .subtract(5, 'day')
      .startOf('day')
      .toDate();

    const tareas = await this.prisma.tareaZona.findMany({
      where: {
        estado: 'COMPLETADA',
        ejecutadaPorId: { not: null },
        fechaServicio: {
          gte: hace5DiasDate,
          lte: hoyDate,
        },
      },
      select: {
        fechaServicio: true,
        zonaId: true,
        ejecutadaPorId: true,
        ejecutadaPor: {
          select: {
            id: true,
            nombre: true,
            zonaPorDefectoId: true,
            zonaPorDefecto: {
              select: {
                nombre: true,
              },
            },
          },
        },
      },
    });

    const mapa = new Map<
      string,
      {
        usuarioId: string;
        nombre: string;
        zonaNombre: string | null;
        hoy: number;
        hoyEnSuZona: number;
        hoyApoyoCompartidas: number;
        previos5Dias: number;
        total: number;
      }
    >();

    for (const t of tareas) {
      if (!t.ejecutadaPorId || !t.ejecutadaPor) continue;
      const uid = t.ejecutadaPorId;
      const fechaTarea = t.fechaServicio.toISOString().slice(0, 10);

      if (!mapa.has(uid)) {
        mapa.set(uid, {
          usuarioId: uid,
          nombre: t.ejecutadaPor.nombre,
          zonaNombre: t.ejecutadaPor.zonaPorDefecto?.nombre || null,
          hoy: 0,
          hoyEnSuZona: 0,
          hoyApoyoCompartidas: 0,
          previos5Dias: 0,
          total: 0,
        });
      }

      const entry = mapa.get(uid)!;
      if (fechaTarea === hoyStr) {
        entry.hoy += 1;
        if (
          t.ejecutadaPor.zonaPorDefectoId &&
          t.zonaId === t.ejecutadaPor.zonaPorDefectoId
        ) {
          entry.hoyEnSuZona += 1;
        } else {
          entry.hoyApoyoCompartidas += 1;
        }
      } else {
        entry.previos5Dias += 1;
      }
      entry.total += 1;
    }

    return Array.from(mapa.values()).sort((a, b) => b.total - a.total);
  }

  async actualizarHoraLimite(id: string, horaLimiteStr: string | null) {
    const tarea = await this.prisma.tareaZona.findUnique({
      where: { id },
      select: {
        id: true,
        planDelDiaId: true,
      },
    });

    if (!tarea) {
      throw new NotFoundException(`La tarea con ID #${id} no existe`);
    }

    const horaLimiteDate = horaLimiteStr ? dayjs(horaLimiteStr).toDate() : null;

    return this.prisma.$transaction(async (tx) => {
      if (tarea.planDelDiaId) {
        await tx.planDelDia.update({
          where: { id: tarea.planDelDiaId },
          data: { horaLimite: horaLimiteDate },
        });
      }

      return tx.tareaZona.update({
        where: { id },
        data: { horaLimite: horaLimiteDate },
        include: TAREA_ZONA_INCLUDE,
      });
    });
  }
}
