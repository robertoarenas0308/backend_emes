import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import dayjs from 'dayjs';
import { PaginateDto } from '../common/dto/pagination.dto.js';
import { calculatePagination, slugNames } from '../common/helpers/index.js';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateRoleDto } from './dto/create-role.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';

const ROL_INCLUDE = {
  permisos: {
    include: {
      permiso: {
        include: {
          modulo: true,
        },
      },
    },
  },
  _count: {
    select: {
      usuarios: true,
      permisos: true,
    },
  },
} satisfies Prisma.RolInclude;

@Injectable()
export class RolesService {
  constructor(private readonly prisma: PrismaService) {}

  private normalizarNombreRol(nombre: string): string {
    return slugNames(nombre).toUpperCase().slice(0, 50);
  }

  private async validarPermisosExistentes(
    permisosIds?: string[],
  ): Promise<string[]> {
    if (!permisosIds || permisosIds.length === 0) return [];

    const idsUnicos = [...new Set(permisosIds)];
    const existentes = await this.prisma.permiso.findMany({
      where: { id: { in: idsUnicos } },
      select: { id: true },
    });

    if (existentes.length !== idsUnicos.length) {
      const encontradosSet = new Set(existentes.map((p) => p.id));
      const faltantes = idsUnicos.filter((id) => !encontradosSet.has(id));
      throw new NotFoundException(
        `Los siguientes IDs de permisos no existen: ${faltantes.join(', ')}`,
      );
    }

    return idsUnicos;
  }

  private buildConditions(
    search: Record<string, any>,
  ): Prisma.RolWhereInput[] {
    const conditions: Prisma.RolWhereInput[] = [];
    let valueDesde: string | null = null;
    let valueHasta: string | null = null;

    Object.entries(search).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') return;

      if (key === 'nombre') {
        conditions.push({
          nombre: { contains: String(value), mode: 'insensitive' },
        });
      }

      if (key === 'descripcion') {
        conditions.push({
          descripcion: { contains: String(value), mode: 'insensitive' },
        });
      }

      if (key === 'esSistema' || key === 'es_sistema') {
        const esSistema =
          value === true || value === 'true' || value === 1 || value === '1';
        conditions.push({ esSistema });
      }

      if (key === 'q' || key === 'query' || key === 'term') {
        conditions.push({
          OR: [
            { nombre: { contains: String(value), mode: 'insensitive' } },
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
        createdAt: {
          gte: dayjs(valueDesde).startOf('day').toDate(),
          lte: dayjs(valueHasta).endOf('day').toDate(),
        },
      });
    }

    return conditions;
  }

  private buildWhereClause(
    conditions: Prisma.RolWhereInput[],
  ): Prisma.RolWhereInput {
    return conditions.length > 0 ? { AND: conditions } : {};
  }

  async create(createRoleDto: CreateRoleDto) {
    const { nombre, descripcion, permisosIds } = createRoleDto;
    const nombreNormalizado = this.normalizarNombreRol(nombre);

    const existingRol = await this.prisma.rol.findUnique({
      where: {
        nombre: nombreNormalizado,
      },
    });

    if (existingRol) {
      throw new ConflictException(
        `Ya existe un rol registrado con el nombre "${nombreNormalizado}"`,
      );
    }

    const idsPermisosValidados =
      await this.validarPermisosExistentes(permisosIds);

    return this.prisma.$transaction(async (tx) => {
      const rolCreado = await tx.rol.create({
        data: {
          nombre: nombreNormalizado,
          ...(descripcion !== undefined ? { descripcion } : {}),
        },
      });

      if (idsPermisosValidados.length > 0) {
        await tx.rolPermiso.createMany({
          data: idsPermisosValidados.map((permisoId) => ({
            rolId: rolCreado.id,
            permisoId,
          })),
          skipDuplicates: true,
        });
      }

      return tx.rol.findUnique({
        where: { id: rolCreado.id },
        include: ROL_INCLUDE,
      });
    });
  }

  async findAll(paginationDto: PaginateDto) {
    const { currentPage, currentLimit, skip } =
      calculatePagination(paginationDto);
    const search = paginationDto.search || {};
    const conditions = this.buildConditions(search);
    const whereClause = this.buildWhereClause(conditions);

    const [roles, total] = await Promise.all([
      this.prisma.rol.findMany({
        where: whereClause,
        include: ROL_INCLUDE,
        orderBy: { createdAt: 'asc' },
        take: currentLimit,
        skip,
      }),
      this.prisma.rol.count({
        where: whereClause,
      }),
    ]);

    return {
      item: roles,
      total,
      page: currentPage,
      limit: currentLimit,
    };
  }

  async findOne(id: string) {
    const rol = await this.prisma.rol.findUnique({
      where: { id },
      include: ROL_INCLUDE,
    });

    if (!rol) {
      throw new NotFoundException(`El rol con ID #${id} no existe`);
    }

    return rol;
  }

  async update(id: string, updateRoleDto: UpdateRoleDto) {
    await this.findOne(id);
    const { permisosIds, ...datosRol } = updateRoleDto;

    const nuevoNombre =
      datosRol.nombre !== undefined
        ? this.normalizarNombreRol(datosRol.nombre)
        : undefined;

    if (nuevoNombre !== undefined) {
      const duplicateRol = await this.prisma.rol.findFirst({
        where: {
          id: { not: id },
          nombre: nuevoNombre,
        },
      });

      if (duplicateRol) {
        throw new ConflictException(
          `Ya existe otro rol registrado con el nombre "${nuevoNombre}"`,
        );
      }
    }

    const idsPermisosValidados =
      permisosIds !== undefined
        ? await this.validarPermisosExistentes(permisosIds)
        : undefined;

    return this.prisma.$transaction(async (tx) => {
      await tx.rol.update({
        where: { id },
        data: {
          ...(datosRol.descripcion !== undefined
            ? { descripcion: datosRol.descripcion }
            : {}),
          ...(nuevoNombre ? { nombre: nuevoNombre } : {}),
        },
      });

      if (idsPermisosValidados !== undefined) {
        await tx.rolPermiso.deleteMany({
          where: { rolId: id },
        });

        if (idsPermisosValidados.length > 0) {
          await tx.rolPermiso.createMany({
            data: idsPermisosValidados.map((permisoId) => ({
              rolId: id,
              permisoId,
            })),
            skipDuplicates: true,
          });
        }
      }

      return tx.rol.findUnique({
        where: { id },
        include: ROL_INCLUDE,
      });
    });
  }

  async remove(id: string) {
    const rol = await this.findOne(id);

    if (rol.esSistema) {
      throw new ConflictException(
        'No se puede eliminar porque es un rol base del sistema',
      );
    }

    const usuariosCount = await this.prisma.usuario.count({
      where: { rolId: id },
    });

    if (usuariosCount > 0) {
      throw new ConflictException(
        'No se puede eliminar el rol porque tiene usuarios asignados',
      );
    }

    return this.prisma.rol.delete({
      where: { id },
    });
  }
}
