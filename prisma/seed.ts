import { join } from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import { config } from 'dotenv';
import pg from 'pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

config({
  path: [join(process.cwd(), '..', '.env'), join(process.cwd(), '.env')],
});

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

interface SeedModulo {
  codigo: string;
  nombre: string;
  descripcion: string;
  orden: number;
}

interface SeedPermiso {
  codigo: string;
  nombre: string;
  accion: 'VER' | 'CREAR' | 'EDITAR' | 'ELIMINAR' | 'ACCION_ESPECIAL';
  moduloCodigo: string;
}

interface SeedZona {
  nombre: string;
  orden: number;
}

interface SeedPlantillaTareaCatering {
  titulo: string;
  minutosAntes: number;
  orden: number;
  zonaNombre: string;
  activa: boolean;
}

interface SeedPlantillaRutinaDiaria {
  titulo: string;
  descripcion: string | null;
  horaInicio: string;
  horaFin: string;
  orden: number;
  zonaNombre: string;
  activa: boolean;
}

const ZONAS: SeedZona[] = [
  { nombre: 'Frente.Delantera', orden: 1 },
  { nombre: 'Mediocampo', orden: 2 },
  { nombre: 'Defensa', orden: 3 },
  { nombre: 'Tareas compartidas', orden: 4 },
];

const PLANTILLAS_TAREA_CATERING: SeedPlantillaTareaCatering[] = [
  {
    titulo: 'Cortar vegetales del pedido',
    minutosAntes: 90,
    orden: 1,
    zonaNombre: 'Defensa',
    activa: true,
  },
  {
    titulo: 'Preparar y cocinar proteínas del pedido',
    minutosAntes: 75,
    orden: 2,
    zonaNombre: 'Mediocampo',
    activa: true,
  },
  {
    titulo: 'Empacar plastic ware y utensilios de servicio',
    minutosAntes: 60,
    orden: 3,
    zonaNombre: 'Frente.Delantera',
    activa: true,
  },
  {
    titulo: 'Empacar vasos, hielo y salsas',
    minutosAntes: 60,
    orden: 4,
    zonaNombre: 'Frente.Delantera',
    activa: true,
  },
  {
    titulo: 'Emplatar bandejas de servicio',
    minutosAntes: 45,
    orden: 5,
    zonaNombre: 'Mediocampo',
    activa: true,
  },
  {
    titulo: 'Carnes del grill listas',
    minutosAntes: 30,
    orden: 6,
    zonaNombre: 'Defensa',
    activa: true,
  },
  {
    titulo: 'Revisión final contra el pedido',
    minutosAntes: 15,
    orden: 7,
    zonaNombre: 'Frente.Delantera',
    activa: true,
  },
  {
    titulo: 'La orden sale para entrega',
    minutosAntes: 0,
    orden: 8,
    zonaNombre: 'Frente.Delantera',
    activa: true,
  },
];

const PLANTILLAS_RUTINA_DIARIA: SeedPlantillaRutinaDiaria[] = [
  {
    titulo: 'Abrir caja y contar fondo',
    descripcion: null,
    horaInicio: '10:30',
    horaFin: '10:45',
    orden: 1,
    zonaNombre: 'Frente.Delantera',
    activa: true,
  },
  {
    titulo: 'Limpiar salón, mesas y sillas',
    descripcion: null,
    horaInicio: '10:45',
    horaFin: '11:00',
    orden: 2,
    zonaNombre: 'Frente.Delantera',
    activa: true,
  },
  {
    titulo: 'Reponer servilletas, salsas y cubiertos',
    descripcion: null,
    horaInicio: '10:50',
    horaFin: '',
    orden: 3,
    zonaNombre: 'Frente.Delantera',
    activa: true,
  },
  {
    titulo: 'Revisar y limpiar baños',
    descripcion: null,
    horaInicio: '12:30',
    horaFin: '',
    orden: 4,
    zonaNombre: 'Frente.Delantera',
    activa: true,
  },
  {
    titulo: 'Reponer vasos y hielo del dispensador',
    descripcion: null,
    horaInicio: '13:30',
    horaFin: '14:00',
    orden: 5,
    zonaNombre: 'Frente.Delantera',
    activa: true,
  },
  {
    titulo: 'Limpiar vitrinas y mostrador',
    descripcion: null,
    horaInicio: '14:15',
    horaFin: '15:00',
    orden: 6,
    zonaNombre: 'Frente.Delantera',
    activa: true,
  },
  {
    titulo: 'Barrer y trapear salón',
    descripcion: null,
    horaInicio: '15:00',
    horaFin: '',
    orden: 7,
    zonaNombre: 'Frente.Delantera',
    activa: true,
  },
  {
    titulo: 'Cerrar caja y hacer cuadre',
    descripcion: null,
    horaInicio: '17:30',
    horaFin: '17:50',
    orden: 8,
    zonaNombre: 'Frente.Delantera',
    activa: true,
  },
  {
    titulo: 'Apagar letreros y asegurar puerta',
    descripcion: null,
    horaInicio: '17:50',
    horaFin: '18:00',
    orden: 9,
    zonaNombre: 'Frente.Delantera',
    activa: true,
  },
  {
    titulo: 'Cocinar proteína del día (pollo / carne)',
    descripcion: null,
    horaInicio: '10:00',
    horaFin: '11:00',
    orden: 1,
    zonaNombre: 'Mediocampo',
    activa: true,
  },
  {
    titulo: 'Preparar relleno y registrar merma',
    descripcion: null,
    horaInicio: '11:00',
    horaFin: '',
    orden: 2,
    zonaNombre: 'Mediocampo',
    activa: true,
  },
  {
    titulo: 'Reponer relleno en línea de servicio',
    descripcion: null,
    horaInicio: '13:00',
    horaFin: '',
    orden: 3,
    zonaNombre: 'Mediocampo',
    activa: true,
  },
  {
    titulo: 'Rotular y guardar relleno sobrante',
    descripcion: null,
    horaInicio: '14:30',
    horaFin: '15:30',
    orden: 4,
    zonaNombre: 'Mediocampo',
    activa: true,
  },
  {
    titulo: 'Limpiar estación de cocción',
    descripcion: null,
    horaInicio: '16:30',
    horaFin: '',
    orden: 5,
    zonaNombre: 'Mediocampo',
    activa: true,
  },
  {
    titulo: 'Cortar vegetales del día',
    descripcion: null,
    horaInicio: '10:00',
    horaFin: '10:45',
    orden: 1,
    zonaNombre: 'Defensa',
    activa: true,
  },
  {
    titulo: 'Encender y calentar grill',
    descripcion: null,
    horaInicio: '10:30',
    horaFin: '',
    orden: 2,
    zonaNombre: 'Defensa',
    activa: true,
  },
  {
    titulo: 'Surtir estación de verduras y empaques',
    descripcion: null,
    horaInicio: '12:45',
    horaFin: '',
    orden: 3,
    zonaNombre: 'Defensa',
    activa: true,
  },
  {
    titulo: 'Lavar utensilios y tablas',
    descripcion: null,
    horaInicio: '14:00',
    horaFin: '14:45',
    orden: 4,
    zonaNombre: 'Defensa',
    activa: true,
  },
  {
    titulo: 'Limpiar y apagar grill',
    descripcion: null,
    horaInicio: '16:30',
    horaFin: '17:00',
    orden: 5,
    zonaNombre: 'Defensa',
    activa: true,
  },
  {
    titulo: 'Sacar galones pesados de basura',
    descripcion: null,
    horaInicio: '15:30',
    horaFin: '',
    orden: 1,
    zonaNombre: 'Tareas compartidas',
    activa: true,
  },
  {
    titulo: 'Sacudir alfombras de la cocina',
    descripcion: null,
    horaInicio: '15:30',
    horaFin: '',
    orden: 2,
    zonaNombre: 'Tareas compartidas',
    activa: true,
  },
  {
    titulo: 'Recoger trapos y paños sucios',
    descripcion: null,
    horaInicio: '16:00',
    horaFin: '',
    orden: 3,
    zonaNombre: 'Tareas compartidas',
    activa: true,
  },
  {
    titulo: 'Trapear piso de cocina',
    descripcion: null,
    horaInicio: '16:30',
    horaFin: '',
    orden: 4,
    zonaNombre: 'Tareas compartidas',
    activa: true,
  },
];

const MODULOS: SeedModulo[] = [
  {
    codigo: 'ROLES',
    nombre: 'Roles y Permisos',
    descripcion:
      'Gestión de roles del sistema y asignación de permisos (RBAC)',
    orden: 1,
  },
  {
    codigo: 'ZONAS',
    nombre: 'Zonas Operativas',
    descripcion:
      'Gestión de zonas operativas dinámicas, orden de visualización y estado',
    orden: 2,
  },
  {
    codigo: 'USUARIOS',
    nombre: 'Usuarios',
    descripcion:
      'Gestión de usuarios del sistema, credenciales PIN, asignación de rol y zona por defecto',
    orden: 3,
  },
  {
    codigo: 'PLANTILLA_TAREA_CATERING',
    nombre: 'Plantillas de Tareas de Catering',
    descripcion:
      'Gestión de pasos y plantillas base para programar pedidos de catering',
    orden: 4,
  },
  {
    codigo: 'PEDIDOS_CATERING',
    nombre: 'Pedidos de Catering',
    descripcion:
      'Programación y gestión de pedidos de catering y sus tareas operativas por zona',
    orden: 5,
  },
  {
    codigo: 'PLANTILLA_RUTINA_DIARIA',
    nombre: 'Plantillas de Rutina Diaria',
    descripcion:
      'Gestión de plantillas de configuración para las tareas recurrentes de la rutina diaria por zona',
    orden: 6,
  },
  {
    codigo: 'PLAN_DEL_DIA',
    nombre: 'Plan del Día',
    descripcion:
      'Gestión de tareas puntuales programadas para el plan del día (Hoy o Mañana) por zona',
    orden: 7,
  },
  {
    codigo: 'TAREAS_ZONA',
    nombre: 'Tareas por Zona',
    descripcion:
      'Gestión y ejecución maestra de tareas operativas por zona (Catering, Rutina Diaria y Plan del Día)',
    orden: 8,
  },
];

const PERMISOS: SeedPermiso[] = [
  {
    codigo: 'ROLES_VER',
    nombre: 'Ver lista y detalle de roles',
    accion: 'VER',
    moduloCodigo: 'ROLES',
  },
  {
    codigo: 'ROLES_CREAR',
    nombre: 'Crear roles',
    accion: 'CREAR',
    moduloCodigo: 'ROLES',
  },
  {
    codigo: 'ROLES_EDITAR',
    nombre: 'Actualizar roles',
    accion: 'EDITAR',
    moduloCodigo: 'ROLES',
  },
  {
    codigo: 'ROLES_ELIMINAR',
    nombre: 'Eliminar roles',
    accion: 'ELIMINAR',
    moduloCodigo: 'ROLES',
  },
  {
    codigo: 'ZONAS_VER',
    nombre: 'Ver lista y detalle de zonas',
    accion: 'VER',
    moduloCodigo: 'ZONAS',
  },
  {
    codigo: 'ZONAS_CREAR',
    nombre: 'Crear zonas',
    accion: 'CREAR',
    moduloCodigo: 'ZONAS',
  },
  {
    codigo: 'ZONAS_EDITAR',
    nombre: 'Actualizar zonas',
    accion: 'EDITAR',
    moduloCodigo: 'ZONAS',
  },
  {
    codigo: 'ZONAS_ELIMINAR',
    nombre: 'Eliminar zonas',
    accion: 'ELIMINAR',
    moduloCodigo: 'ZONAS',
  },
  {
    codigo: 'USUARIOS_VER',
    nombre: 'Ver lista y detalle de usuarios',
    accion: 'VER',
    moduloCodigo: 'USUARIOS',
  },
  {
    codigo: 'USUARIOS_CREAR',
    nombre: 'Crear usuarios',
    accion: 'CREAR',
    moduloCodigo: 'USUARIOS',
  },
  {
    codigo: 'USUARIOS_EDITAR',
    nombre: 'Actualizar usuarios',
    accion: 'EDITAR',
    moduloCodigo: 'USUARIOS',
  },
  {
    codigo: 'USUARIOS_ELIMINAR',
    nombre: 'Eliminar usuarios',
    accion: 'ELIMINAR',
    moduloCodigo: 'USUARIOS',
  },
  {
    codigo: 'PLANTILLA_TAREA_CATERING_VER',
    nombre: 'Ver lista y detalle de plantillas de tareas de catering',
    accion: 'VER',
    moduloCodigo: 'PLANTILLA_TAREA_CATERING',
  },
  {
    codigo: 'PLANTILLA_TAREA_CATERING_CREAR',
    nombre: 'Crear plantillas de tareas de catering',
    accion: 'CREAR',
    moduloCodigo: 'PLANTILLA_TAREA_CATERING',
  },
  {
    codigo: 'PLANTILLA_TAREA_CATERING_EDITAR',
    nombre: 'Actualizar plantillas de tareas de catering',
    accion: 'EDITAR',
    moduloCodigo: 'PLANTILLA_TAREA_CATERING',
  },
  {
    codigo: 'PLANTILLA_TAREA_CATERING_ELIMINAR',
    nombre: 'Eliminar plantillas de tareas de catering',
    accion: 'ELIMINAR',
    moduloCodigo: 'PLANTILLA_TAREA_CATERING',
  },
  {
    codigo: 'PEDIDOS_CATERING_VER',
    nombre: 'Ver lista y detalle de pedidos de catering',
    accion: 'VER',
    moduloCodigo: 'PEDIDOS_CATERING',
  },
  {
    codigo: 'PEDIDOS_CATERING_CREAR',
    nombre: 'Programar pedidos de catering',
    accion: 'CREAR',
    moduloCodigo: 'PEDIDOS_CATERING',
  },
  {
    codigo: 'PEDIDOS_CATERING_EDITAR',
    nombre: 'Actualizar pedidos de catering',
    accion: 'EDITAR',
    moduloCodigo: 'PEDIDOS_CATERING',
  },
  {
    codigo: 'PEDIDOS_CATERING_ELIMINAR',
    nombre: 'Eliminar pedidos de catering',
    accion: 'ELIMINAR',
    moduloCodigo: 'PEDIDOS_CATERING',
  },
  {
    codigo: 'PLANTILLA_RUTINA_DIARIA_VER',
    nombre: 'Ver lista y detalle de plantillas de rutina diaria',
    accion: 'VER',
    moduloCodigo: 'PLANTILLA_RUTINA_DIARIA',
  },
  {
    codigo: 'PLANTILLA_RUTINA_DIARIA_CREAR',
    nombre: 'Crear plantillas de rutina diaria',
    accion: 'CREAR',
    moduloCodigo: 'PLANTILLA_RUTINA_DIARIA',
  },
  {
    codigo: 'PLANTILLA_RUTINA_DIARIA_EDITAR',
    nombre: 'Actualizar plantillas de rutina diaria',
    accion: 'EDITAR',
    moduloCodigo: 'PLANTILLA_RUTINA_DIARIA',
  },
  {
    codigo: 'PLANTILLA_RUTINA_DIARIA_ELIMINAR',
    nombre: 'Eliminar plantillas de rutina diaria',
    accion: 'ELIMINAR',
    moduloCodigo: 'PLANTILLA_RUTINA_DIARIA',
  },
  {
    codigo: 'PLAN_DEL_DIA_VER',
    nombre: 'Ver lista y detalle del plan del día',
    accion: 'VER',
    moduloCodigo: 'PLAN_DEL_DIA',
  },
  {
    codigo: 'PLAN_DEL_DIA_CREAR',
    nombre: 'Crear tareas del plan del día',
    accion: 'CREAR',
    moduloCodigo: 'PLAN_DEL_DIA',
  },
  {
    codigo: 'PLAN_DEL_DIA_EDITAR',
    nombre: 'Actualizar tareas del plan del día',
    accion: 'EDITAR',
    moduloCodigo: 'PLAN_DEL_DIA',
  },
  {
    codigo: 'PLAN_DEL_DIA_ELIMINAR',
    nombre: 'Eliminar tareas del plan del día',
    accion: 'ELIMINAR',
    moduloCodigo: 'PLAN_DEL_DIA',
  },
  {
    codigo: 'TAREAS_ZONA_VER',
    nombre: 'Ver lista y detalle de tareas por zona',
    accion: 'VER',
    moduloCodigo: 'TAREAS_ZONA',
  },
  {
    codigo: 'TAREAS_ZONA_CREAR',
    nombre: 'Crear tareas por zona (Plan del Día / Catering)',
    accion: 'CREAR',
    moduloCodigo: 'TAREAS_ZONA',
  },
  {
    codigo: 'TAREAS_ZONA_EDITAR',
    nombre: 'Actualizar y ejecutar tareas por zona',
    accion: 'EDITAR',
    moduloCodigo: 'TAREAS_ZONA',
  },
  {
    codigo: 'TAREAS_ZONA_ELIMINAR',
    nombre: 'Eliminar tareas por zona',
    accion: 'ELIMINAR',
    moduloCodigo: 'TAREAS_ZONA',
  },
  {
    codigo: 'TAREAS_ZONA_VER_FRENTE',
    nombre: 'Ver Pantalla Frente',
    accion: 'VER',
    moduloCodigo: 'TAREAS_ZONA',
  },
  {
    codigo: 'TAREAS_ZONA_VER_COCINA',
    nombre: 'Ver Pantalla Cocina',
    accion: 'VER',
    moduloCodigo: 'TAREAS_ZONA',
  },
  {
    codigo: 'TAREAS_ZONA_VER_CONSOLA_MANAGER',
    nombre: 'Ver Consola Manager',
    accion: 'VER',
    moduloCodigo: 'TAREAS_ZONA',
  },
  {
    codigo: 'TAREAS_ZONA_VER_MAS_TARDE',
    nombre: 'Ver tareas programadas para más tarde en pantallas operativas',
    accion: 'ACCION_ESPECIAL',
    moduloCodigo: 'TAREAS_ZONA',
  },
];

async function main() {
  console.log('🌱 Iniciando seeder de módulos, permisos y rol base...');

  const modulosMap = new Map<string, string>();

  for (const mod of MODULOS) {
    const moduloGuardado = await prisma.modulo.upsert({
      where: { codigo: mod.codigo },
      update: {
        nombre: mod.nombre,
        descripcion: mod.descripcion,
        orden: mod.orden,
        activo: true,
      },
      create: {
        codigo: mod.codigo,
        nombre: mod.nombre,
        descripcion: mod.descripcion,
        orden: mod.orden,
        activo: true,
      },
    });
    modulosMap.set(mod.codigo, moduloGuardado.id);
  }
  console.log(`✅ Módulos sincronizados: ${MODULOS.length}`);

  const permisosIds: string[] = [];

  for (const perm of PERMISOS) {
    const moduloId = modulosMap.get(perm.moduloCodigo);
    if (!moduloId) {
      throw new Error(
        `No se encontró el módulo con código "${perm.moduloCodigo}" para el permiso "${perm.codigo}"`,
      );
    }

    const permisoGuardado = await prisma.permiso.upsert({
      where: { codigo: perm.codigo },
      update: {
        nombre: perm.nombre,
        accion: perm.accion,
        moduloId,
        activo: true,
      },
      create: {
        codigo: perm.codigo,
        nombre: perm.nombre,
        accion: perm.accion,
        moduloId,
        activo: true,
      },
    });
    permisosIds.push(permisoGuardado.id);
  }
  console.log(`✅ Permisos sincronizados: ${PERMISOS.length}`);

  const rolAdmin = await prisma.rol.upsert({
    where: { nombre: 'ADMIN' },
    update: {
      descripcion: 'Administrador general del sistema con acceso total',
      esSistema: true,
    },
    create: {
      nombre: 'ADMIN',
      descripcion: 'Administrador general del sistema con acceso total',
      esSistema: true,
    },
  });

  if (permisosIds.length > 0) {
    await prisma.rolPermiso.createMany({
      data: permisosIds.map((permisoId) => ({
        rolId: rolAdmin.id,
        permisoId,
      })),
      skipDuplicates: true,
    });
  }
  console.log(
    `✅ Rol base "${rolAdmin.nombre}" sincronizado con ${permisosIds.length} permisos.`,
  );

  const zonasMap = new Map<string, string>();

  for (const zona of ZONAS) {
    const zonaGuardada = await prisma.zona.upsert({
      where: { nombre: zona.nombre },
      update: {
        orden: zona.orden,
        activa: true,
      },
      create: {
        nombre: zona.nombre,
        orden: zona.orden,
        activa: true,
      },
    });
    zonasMap.set(zona.nombre, zonaGuardada.id);
  }

  // Roles operativos y Supervisor
  const rolesOperativosConfig = [
    {
      nombre: 'FRENTE',
      descripcion: 'Operario de pantalla Frente',
      permisosCodigos: ['TAREAS_ZONA_VER_FRENTE'],
    },
    {
      nombre: 'COCINA',
      descripcion: 'Operario de pantalla Cocina',
      permisosCodigos: ['TAREAS_ZONA_VER_COCINA'],
    },
    {
      nombre: 'SUPERVISOR',
      descripcion:
        'Supervisor de solo lectura (Consola Manager, Plan del día y Rutina diaria)',
      permisosCodigos: [
        'TAREAS_ZONA_VER_CONSOLA_MANAGER',
        'PLAN_DEL_DIA_VER',
        'PLANTILLA_RUTINA_DIARIA_VER',
      ],
    },
  ];

  const rolesMap = new Map<string, string>([['ADMIN', rolAdmin.id]]);

  for (const rolCfg of rolesOperativosConfig) {
    const rolGuardado = await prisma.rol.upsert({
      where: { nombre: rolCfg.nombre },
      update: {
        descripcion: rolCfg.descripcion,
        esSistema: true,
      },
      create: {
        nombre: rolCfg.nombre,
        descripcion: rolCfg.descripcion,
        esSistema: true,
      },
    });
    rolesMap.set(rolCfg.nombre, rolGuardado.id);

    const permisosEncontrados = await prisma.permiso.findMany({
      where: { codigo: { in: rolCfg.permisosCodigos } },
      select: { id: true },
    });
    const idsPermisos = permisosEncontrados.map((p) => p.id);

    await prisma.rolPermiso.deleteMany({
      where: { rolId: rolGuardado.id },
    });

    if (idsPermisos.length > 0) {
      await prisma.rolPermiso.createMany({
        data: idsPermisos.map((permisoId) => ({
          rolId: rolGuardado.id,
          permisoId,
        })),
        skipDuplicates: true,
      });
    }
    console.log(
      `✅ Rol "${rolGuardado.nombre}" sincronizado con ${idsPermisos.length} permisos.`,
    );
  }

  // Usuarios base
  const usuariosSeed = [
    {
      nombre: 'Administrador',
      ssn: '000-00-0001',
      pin: '1234',
      rolNombre: 'ADMIN',
      zonaNombre: null as string | null,
    },
    {
      nombre: 'Operario Frente',
      ssn: '000-00-0002',
      pin: '1111',
      rolNombre: 'FRENTE',
      zonaNombre: 'Frente.Delantera',
    },
    {
      nombre: 'Operario Defensa',
      ssn: '000-00-0003',
      pin: '2222',
      rolNombre: 'COCINA',
      zonaNombre: 'Defensa',
    },
    {
      nombre: 'Operario Mediocampo',
      ssn: '000-00-0004',
      pin: '3333',
      rolNombre: 'COCINA',
      zonaNombre: 'Mediocampo',
    },
    {
      nombre: 'Supervisor',
      ssn: '000-00-0005',
      pin: '4444',
      rolNombre: 'SUPERVISOR',
      zonaNombre: null as string | null,
    },
  ];

  for (const u of usuariosSeed) {
    const rolId = rolesMap.get(u.rolNombre)!;
    const zonaPorDefectoId = u.zonaNombre
      ? zonasMap.get(u.zonaNombre) ?? null
      : null;

    await prisma.usuario.upsert({
      where: { ssn: u.ssn },
      update: {
        nombre: u.nombre,
        pin: u.pin,
        rolId,
        zonaPorDefectoId,
        activo: true,
      },
      create: {
        nombre: u.nombre,
        ssn: u.ssn,
        pin: u.pin,
        rolId,
        zonaPorDefectoId,
        activo: true,
      },
    });
  }
  console.log(`✅ Usuarios base sincronizados: ${usuariosSeed.length}`);
  console.log(`✅ Zonas sincronizadas: ${ZONAS.length}`);

  for (const plantilla of PLANTILLAS_TAREA_CATERING) {
    const zonaPorDefectoId = zonasMap.get(plantilla.zonaNombre);
    if (!zonaPorDefectoId) {
      throw new Error(
        `No se encontró la zona "${plantilla.zonaNombre}" para la plantilla "${plantilla.titulo}"`,
      );
    }

    const existente = await prisma.plantillaTareaCatering.findFirst({
      where: {
        titulo: {
          equals: plantilla.titulo,
          mode: 'insensitive',
        },
      },
      select: { id: true },
    });

    if (existente) {
      await prisma.plantillaTareaCatering.update({
        where: { id: existente.id },
        data: {
          titulo: plantilla.titulo,
          minutosAntes: plantilla.minutosAntes,
          orden: plantilla.orden,
          activa: plantilla.activa,
          zonaPorDefectoId,
        },
      });
    } else {
      await prisma.plantillaTareaCatering.create({
        data: {
          titulo: plantilla.titulo,
          minutosAntes: plantilla.minutosAntes,
          orden: plantilla.orden,
          activa: plantilla.activa,
          zonaPorDefectoId,
        },
      });
    }
  }
  console.log(
    `✅ Plantillas de tareas de catering sincronizadas: ${PLANTILLAS_TAREA_CATERING.length}`,
  );

  for (const rutina of PLANTILLAS_RUTINA_DIARIA) {
    const zonaId = zonasMap.get(rutina.zonaNombre);
    if (!zonaId) {
      throw new Error(
        `No se encontró la zona "${rutina.zonaNombre}" para la plantilla de rutina diaria "${rutina.titulo}"`,
      );
    }

    const existente = await prisma.plantillaRutinaDiaria.findFirst({
      where: {
        zonaId,
        titulo: {
          equals: rutina.titulo,
          mode: 'insensitive',
        },
      },
      select: { id: true },
    });

    if (existente) {
      await prisma.plantillaRutinaDiaria.update({
        where: { id: existente.id },
        data: {
          titulo: rutina.titulo,
          descripcion: rutina.descripcion,
          horaInicio: rutina.horaInicio,
          horaFin: rutina.horaFin,
          orden: rutina.orden,
          activa: rutina.activa,
          zonaId,
        },
      });
    } else {
      await prisma.plantillaRutinaDiaria.create({
        data: {
          titulo: rutina.titulo,
          descripcion: rutina.descripcion,
          horaInicio: rutina.horaInicio,
          horaFin: rutina.horaFin,
          orden: rutina.orden,
          activa: rutina.activa,
          zonaId,
        },
      });
    }
  }
  console.log(
    `✅ Plantillas de rutina diaria sincronizadas: ${PLANTILLAS_RUTINA_DIARIA.length}`,
  );
}

main()
  .catch((error) => {
    console.error('❌ Error ejecutando el seeder:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
