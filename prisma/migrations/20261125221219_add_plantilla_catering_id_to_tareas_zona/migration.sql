-- AlterTable
ALTER TABLE "tareas_zona" ADD COLUMN     "plantilla_catering_id" TEXT;

-- AddForeignKey
ALTER TABLE "tareas_zona" ADD CONSTRAINT "tareas_zona_plantilla_catering_id_fkey" FOREIGN KEY ("plantilla_catering_id") REFERENCES "plantilla_tarea_catering"("id") ON DELETE SET NULL ON UPDATE CASCADE;
