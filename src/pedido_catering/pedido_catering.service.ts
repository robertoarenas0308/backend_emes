import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import dayjs from 'dayjs';
import { PaginateDto } from '../common/dto/pagination.dto.js';
import { calculatePagination } from '../common/helpers/index.js';
import { EstadoCatering, Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePedidoCateringDto } from './dto/create-pedido_catering.dto.js';
import { UpdatePedidoCateringDto } from './dto/update-pedido_catering.dto.js';

const PEDIDO_CATERING_INCLUDE = {
  creadoPor: {
    select: {
      id: true,
      nombre: true,
      ssn: true,
      telefono: true,
    },
  },
  tareas: {
    orderBy: [{ orden: 'asc' }, { horaLimite: 'asc' }],
    include: {
      zona: {
        select: {
          id: true,
          nombre: true,
          orden: true,
          activa: true,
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
      ejecutadaPor: {
        select: {
          id: true,
          nombre: true,
        },
      },
    },
  },
  _count: {
    select: {
      tareas: true,
    },
  },
} satisfies Prisma.PedidoCateringInclude;

@Injectable()
export class PedidoCateringService {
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

  private parseHoraSalida(fechaServicioStr: string, horaSalidaStr: string): Date {
    const trimmed = horaSalidaStr.trim();
    const timeOnlyMatch = /^(\d{1,2}):([0-5]\d)(?::([0-5]\d))?$/.exec(
      trimmed,
    );

    if (timeOnlyMatch) {
      const horas = Number(timeOnlyMatch[1]);
      if (horas > 23) {
        throw new BadRequestException(
          `El formato de horaSalida "${horaSalidaStr}" no es válido`,
        );
      }
      const hh = String(horas).padStart(2, '0');
      const mm = timeOnlyMatch[2];
      const ss = timeOnlyMatch[3] ?? '00';
      const baseFecha = dayjs(fechaServicioStr).format('YYYY-MM-DD');
      const combined = dayjs(`${baseFecha}T${hh}:${mm}:${ss}`);
      if (!combined.isValid()) {
        throw new BadRequestException(
          `El formato de horaSalida "${horaSalidaStr}" no es válido`,
        );
      }
      return combined.toDate();
    }

    const parsed = dayjs(horaSalidaStr);
    if (!parsed.isValid()) {
      throw new BadRequestException(
        `El formato de horaSalida "${horaSalidaStr}" no es válido`,
      );
    }
    return parsed.toDate();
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
  ): Prisma.PedidoCateringWhereInput[] {
    const conditions: Prisma.PedidoCateringWhereInput[] = [];
    let valueDesde: string | null = null;
    let valueHasta: string | null = null;

    Object.entries(search).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') return;

      if (key === 'nombreCliente' || key === 'nombre_cliente') {
        conditions.push({
          nombreCliente: { contains: String(value), mode: 'insensitive' },
        });
      }

      if (key === 'notas') {
        conditions.push({
          notas: { contains: String(value), mode: 'insensitive' },
        });
      }

      if (key === 'estado') {
        const estadoUpper = String(value).toUpperCase() as EstadoCatering;
        if (
          [
            'PROGRAMADO',
            'EN_PREPARACION',
            'LISTO',
            'ENTREGADO',
            'CANCELADO',
          ].includes(estadoUpper)
        ) {
          conditions.push({ estado: estadoUpper });
        }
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
          OR: [
            { nombreCliente: { contains: String(value), mode: 'insensitive' } },
            { notas: { contains: String(value), mode: 'insensitive' } },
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
        fechaServicio: {
          gte: dayjs(valueDesde).startOf('day').toDate(),
          lte: dayjs(valueHasta).endOf('day').toDate(),
        },
      });
    }

    return conditions;
  }

  private buildWhereClause(
    conditions: Prisma.PedidoCateringWhereInput[],
  ): Prisma.PedidoCateringWhereInput {
    return conditions.length > 0 ? { AND: conditions } : {};
  }

  async create(
    createPedidoCateringDto: CreatePedidoCateringDto,
    creadoPorId?: string,
  ) {
    const { nombreCliente, fechaServicio, horaSalida, estado, notas } =
      createPedidoCateringDto;

    const fechaServicioDate = this.parseFechaServicio(fechaServicio);
    const horaSalidaDate = this.parseHoraSalida(fechaServicio, horaSalida);

    await this.validarUsuarioExistente(creadoPorId);

    return this.prisma.pedidoCatering.create({
      data: {
        nombreCliente: nombreCliente.trim(),
        fechaServicio: fechaServicioDate,
        horaSalida: horaSalidaDate,
        ...(estado !== undefined ? { estado } : {}),
        ...(notas !== undefined
          ? { notas: notas ? notas.trim() : null }
          : {}),
        ...(creadoPorId ? { creadoPorId } : {}),
      },
      include: PEDIDO_CATERING_INCLUDE,
    });
  }

  async findAll(paginationDto: PaginateDto) {
    const { currentPage, currentLimit, skip } =
      calculatePagination(paginationDto);
    const search = paginationDto.search || {};
    const conditions = this.buildConditions(search);
    const whereClause = this.buildWhereClause(conditions);

    const [pedidos, total] = await Promise.all([
      this.prisma.pedidoCatering.findMany({
        where: whereClause,
        include: PEDIDO_CATERING_INCLUDE,
        orderBy: [{ fechaServicio: 'asc' }, { horaSalida: 'asc' }],
        take: currentLimit,
        skip,
      }),
      this.prisma.pedidoCatering.count({
        where: whereClause,
      }),
    ]);
    
    return {
      item: pedidos,
      total,
      page: currentPage,
      limit: currentLimit,
    };
  }

  async findOne(id: string) {
    const pedido = await this.prisma.pedidoCatering.findUnique({
      where: { id },
      include: PEDIDO_CATERING_INCLUDE,
    });

    if (!pedido) {
      throw new NotFoundException(
        `El pedido de catering con ID #${id} no existe`,
      );
    }

    return pedido;
  }

  async update(id: string, updatePedidoCateringDto: UpdatePedidoCateringDto) {
    const pedidoActual = await this.findOne(id);
    const { nombreCliente, fechaServicio, horaSalida, estado, notas } =
      updatePedidoCateringDto;

    const baseFechaStr =
      fechaServicio ?? dayjs(pedidoActual.fechaServicio).format('YYYY-MM-DD');

    const nuevaFechaServicio =
      fechaServicio !== undefined
        ? this.parseFechaServicio(fechaServicio)
        : undefined;

    const nuevaHoraSalida =
      horaSalida !== undefined
        ? this.parseHoraSalida(baseFechaStr, horaSalida)
        : undefined;

    return this.prisma.pedidoCatering.update({
      where: { id },
      data: {
        ...(nombreCliente !== undefined
          ? { nombreCliente: nombreCliente.trim() }
          : {}),
        ...(nuevaFechaServicio !== undefined
          ? { fechaServicio: nuevaFechaServicio }
          : {}),
        ...(nuevaHoraSalida !== undefined
          ? { horaSalida: nuevaHoraSalida }
          : {}),
        ...(estado !== undefined ? { estado } : {}),
        ...(notas !== undefined
          ? { notas: notas ? notas.trim() : null }
          : {}),
      },
      include: PEDIDO_CATERING_INCLUDE,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.pedidoCatering.delete({
      where: { id },
      include: PEDIDO_CATERING_INCLUDE,
    });
  }
}
