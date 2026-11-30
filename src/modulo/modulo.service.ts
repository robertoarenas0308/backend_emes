import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ModuloService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.modulo.findMany({
      orderBy: [{ orden: 'asc' }, { nombre: 'asc' }],
      include: {
        permisos: {
          orderBy: [{ codigo: 'asc' }],
        },
      },
    });
  }
}
