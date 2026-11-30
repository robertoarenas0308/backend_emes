-- CreateEnum
CREATE TYPE "EstadoCatering" AS ENUM ('PROGRAMADO', 'EN_PREPARACION', 'LISTO', 'ENTREGADO', 'CANCELADO');

-- CreateEnum
CREATE TYPE "EstadoTarea" AS ENUM ('PENDIENTE', 'EN_PROGRESO', 'COMPLETADA', 'OMITIDA');

-- CreateEnum
CREATE TYPE "OrigenTarea" AS ENUM ('CATERING', 'RUTINA_DIARIA', 'PLAN_DEL_DIA');

-- CreateTable
CREATE TABLE "roles" (
    "id" TEXT NOT NULL,
    "nombre" VARCHAR(50) NOT NULL,
    "descripcion" VARCHAR(255),
    "es_sistema" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "modulos" (
    "id" TEXT NOT NULL,
    "codigo" VARCHAR(50) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "descripcion" VARCHAR(255),
    "orden" INTEGER NOT NULL DEFAULT 0,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "modulos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permisos" (
    "id" TEXT NOT NULL,
    "codigo" VARCHAR(100) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "accion" VARCHAR(50) NOT NULL,
    "modulo_id" TEXT NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "permisos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rol_permisos" (
    "rol_id" TEXT NOT NULL,
    "permiso_id" TEXT NOT NULL,
    "asignado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rol_permisos_pkey" PRIMARY KEY ("rol_id","permiso_id")
);

-- CreateTable
CREATE TABLE "zonas" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "zonas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "usuarios" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "ssn" TEXT NOT NULL,
    "telefono" TEXT,
    "pin" TEXT NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "rol_id" TEXT NOT NULL,
    "zona_por_defecto_id" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plantilla_tarea_catering" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "minutos_antes" INTEGER NOT NULL,
    "orden" INTEGER NOT NULL,
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "zona_por_defecto_id" TEXT NOT NULL,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "plantilla_tarea_catering_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pedidos_catering" (
    "id" TEXT NOT NULL,
    "nombre_cliente" TEXT NOT NULL,
    "fecha_servicio" DATE NOT NULL,
    "hora_salida" TIMESTAMP(3) NOT NULL,
    "estado" "EstadoCatering" NOT NULL DEFAULT 'PROGRAMADO',
    "notas" TEXT,
    "creado_por_id" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pedidos_catering_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plantilla_rutina_diaria" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "hora_inicio" TEXT NOT NULL,
    "hora_fin" TEXT NOT NULL,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "zona_id" TEXT NOT NULL,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "plantilla_rutina_diaria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plan_del_dia" (
    "id" TEXT NOT NULL,
    "fecha_servicio" DATE NOT NULL,
    "titulo" TEXT NOT NULL,
    "hora_limite" TIMESTAMP(3),
    "zona_id" TEXT NOT NULL,
    "creado_por_id" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "plan_del_dia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tareas_zona" (
    "id" TEXT NOT NULL,
    "fecha_servicio" DATE NOT NULL,
    "origen" "OrigenTarea" NOT NULL,
    "zona_id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "hora_inicio" TIMESTAMP(3),
    "hora_limite" TIMESTAMP(3),
    "minutos_antes" INTEGER,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "estado" "EstadoTarea" NOT NULL DEFAULT 'PENDIENTE',
    "ejecutada_en" TIMESTAMP(3),
    "ejecutada_por_id" TEXT,
    "pedido_catering_id" TEXT,
    "plantilla_rutina_id" TEXT,
    "plan_del_dia_id" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tareas_zona_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "roles_nombre_key" ON "roles"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "modulos_codigo_key" ON "modulos"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "permisos_codigo_key" ON "permisos"("codigo");

-- CreateIndex
CREATE INDEX "fk_permisos_modulos_idx" ON "permisos"("modulo_id");

-- CreateIndex
CREATE INDEX "fk_rol_permiso_permiso_idx" ON "rol_permisos"("permiso_id");

-- CreateIndex
CREATE INDEX "fk_rol_permiso_rol_idx" ON "rol_permisos"("rol_id");

-- CreateIndex
CREATE UNIQUE INDEX "zonas_nombre_key" ON "zonas"("nombre");

-- CreateIndex
CREATE INDEX "zonas_activa_orden_idx" ON "zonas"("activa", "orden");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_ssn_key" ON "usuarios"("ssn");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_pin_key" ON "usuarios"("pin");

-- CreateIndex
CREATE INDEX "usuarios_rol_id_idx" ON "usuarios"("rol_id");

-- CreateIndex
CREATE INDEX "plantilla_tarea_catering_activa_orden_idx" ON "plantilla_tarea_catering"("activa", "orden");

-- CreateIndex
CREATE INDEX "pedidos_catering_fecha_servicio_estado_idx" ON "pedidos_catering"("fecha_servicio", "estado");

-- CreateIndex
CREATE INDEX "pedidos_catering_hora_salida_estado_idx" ON "pedidos_catering"("hora_salida", "estado");

-- CreateIndex
CREATE INDEX "plantilla_rutina_diaria_activa_zona_id_hora_inicio_idx" ON "plantilla_rutina_diaria"("activa", "zona_id", "hora_inicio");

-- CreateIndex
CREATE INDEX "plan_del_dia_fecha_servicio_zona_id_idx" ON "plan_del_dia"("fecha_servicio", "zona_id");

-- CreateIndex
CREATE UNIQUE INDEX "tareas_zona_plan_del_dia_id_key" ON "tareas_zona"("plan_del_dia_id");

-- CreateIndex
CREATE INDEX "tareas_zona_fecha_servicio_zona_id_estado_hora_limite_idx" ON "tareas_zona"("fecha_servicio", "zona_id", "estado", "hora_limite");

-- CreateIndex
CREATE INDEX "tareas_zona_ejecutada_en_ejecutada_por_id_idx" ON "tareas_zona"("ejecutada_en", "ejecutada_por_id");

-- CreateIndex
CREATE UNIQUE INDEX "tareas_zona_plantilla_rutina_id_fecha_servicio_key" ON "tareas_zona"("plantilla_rutina_id", "fecha_servicio");

-- AddForeignKey
ALTER TABLE "permisos" ADD CONSTRAINT "permisos_modulo_id_fkey" FOREIGN KEY ("modulo_id") REFERENCES "modulos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rol_permisos" ADD CONSTRAINT "rol_permisos_rol_id_fkey" FOREIGN KEY ("rol_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rol_permisos" ADD CONSTRAINT "rol_permisos_permiso_id_fkey" FOREIGN KEY ("permiso_id") REFERENCES "permisos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_rol_id_fkey" FOREIGN KEY ("rol_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_zona_por_defecto_id_fkey" FOREIGN KEY ("zona_por_defecto_id") REFERENCES "zonas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plantilla_tarea_catering" ADD CONSTRAINT "plantilla_tarea_catering_zona_por_defecto_id_fkey" FOREIGN KEY ("zona_por_defecto_id") REFERENCES "zonas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pedidos_catering" ADD CONSTRAINT "pedidos_catering_creado_por_id_fkey" FOREIGN KEY ("creado_por_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plantilla_rutina_diaria" ADD CONSTRAINT "plantilla_rutina_diaria_zona_id_fkey" FOREIGN KEY ("zona_id") REFERENCES "zonas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_del_dia" ADD CONSTRAINT "plan_del_dia_zona_id_fkey" FOREIGN KEY ("zona_id") REFERENCES "zonas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_del_dia" ADD CONSTRAINT "plan_del_dia_creado_por_id_fkey" FOREIGN KEY ("creado_por_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tareas_zona" ADD CONSTRAINT "tareas_zona_zona_id_fkey" FOREIGN KEY ("zona_id") REFERENCES "zonas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tareas_zona" ADD CONSTRAINT "tareas_zona_ejecutada_por_id_fkey" FOREIGN KEY ("ejecutada_por_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tareas_zona" ADD CONSTRAINT "tareas_zona_pedido_catering_id_fkey" FOREIGN KEY ("pedido_catering_id") REFERENCES "pedidos_catering"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tareas_zona" ADD CONSTRAINT "tareas_zona_plantilla_rutina_id_fkey" FOREIGN KEY ("plantilla_rutina_id") REFERENCES "plantilla_rutina_diaria"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tareas_zona" ADD CONSTRAINT "tareas_zona_plan_del_dia_id_fkey" FOREIGN KEY ("plan_del_dia_id") REFERENCES "plan_del_dia"("id") ON DELETE CASCADE ON UPDATE CASCADE;
