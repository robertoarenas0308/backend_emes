# AGENTS.md — Guía de Arquitectura y Creación de Módulos (EMES Operations Backend)

## Stack y Configuración Base del Proyecto

- **Framework**: NestJS 12 (ESM nativo: `"type": "module"`, `"moduleResolution": "nodenext"`). Todos los imports locales deben llevar la extensión `.js`.
- **ORM y Base de Datos**: Prisma 7 (`@prisma/client` generado en `src/generated/prisma/client.js`) con Driver Adapter `@prisma/adapter-pg` y `pg` (`^8.23.1`) en `src/prisma/prisma.service.ts`.
- **Validación y Documentación**: `zod` + `nestjs-zod` (`createZodDto`, `ZodValidationPipe`, `cleanupOpenApiDoc`) + `@nestjs/swagger` en `/docs`. **No** se utiliza `class-validator` ni `class-transformer`.
- **Autenticación y Seguridad**: `@nestjs/passport`, `passport-jwt`, `@nestjs/jwt`, `bcrypt` y `cookie-parser` (`access_token_emes`).
- **Utilidades y Testing**: `dayjs`, `slugify` (tipado en `src/types/slugify.d.ts`), Vitest (`npm test`, `npm run test:e2e`).

---

## Regla Obligatoria: Estandarización para la Creación de Cualquier Módulo

Cada vez que el usuario solicite crear un nuevo módulo en el backend, **debes seguir estrictamente esta guía paso a paso**, aplicándola de forma universal a cualquier entidad del archivo `prisma/schema.prisma`.

### 0. Solicitud de Datos y Análisis Previo (Obligatorio Antes de Ejecutar)
1. **Regla de Oro**: **SIEMPRE analiza, presenta el plan detallado al usuario y espera su confirmación explícita ("ejecutar") antes de crear, editar archivos o correr comandos.** Nunca ejecutes sin confirmación previa.
2. Si el usuario no los indicó en su mensaje inicial, **pregunta siempre antes de iniciar**:
   - **Nombre del módulo** (`<modulo>`, ej: `zonas`, `usuarios`, `modulos`, `pedidos-catering`).
   - **Nombre del modelo (schema) en `prisma/schema.prisma`** (`<Modelo>`, ej: `Zona`, `Usuario`, `Modulo`, `PedidoCatering`).
   - **Protección con `UseGuards(JwtAuthGuard)`**: Preguntar siempre si el módulo lleva `UseGuards(JwtAuthGuard)` en todos sus endpoints, solo en acciones específicas, o si no lo requiere (por ejemplo, cuando una acción se consume mediante un cron job con `@nestjs/schedule` o tareas internas/públicas).
3. Inspecciona `prisma/schema.prisma` para identificar en el `<Modelo>`:
   - **Tipo de llave primaria (`@id`)**:
     - Si es `Int` → usar `ParseIntPipe` (`id: number`) en el controlador y `type: 'number'` en `@ApiParam`.
     - Si es `String` (`@default(uuid(7))`) → usar `@Param('id') id: string` en el controlador y `type: 'string'` (sin `format: 'uuid'`, ya que el validador de Swagger UI rechaza UUID v7) en `@ApiParam`.
   - **Campos únicos (`@unique` / `@@unique`)** para validar duplicados (`ConflictException`).
   - **Relaciones salientes (Foreign Keys)** para validar que existan antes de insertar o actualizar (`NotFoundException`).
   - **Relaciones entrantes / hijos dependientes (`onDelete: Restrict`)** y banderas de protección para validar antes de eliminar (`ConflictException`).
   - **Campo de fecha de creación** (`createdAt` o `creadoEn`) para el filtro de rango de fechas (`desde` / `hasta`).

---

### Paso 1: Generar el Recurso con Nest CLI y Eliminar `entities`
1. Ejecutar desde `backend/`:
   ```bash
   npx nest g res <modulo> --no-spec
   ```
2. **Eliminar inmediatamente la carpeta `src/<modulo>/entities`**, ya que el proyecto utiliza modelos de Prisma y DTOs con Zod.

---

### Paso 2: Definir los DTOs con `nestjs-zod` y `zod` (`src/<modulo>/dto/`)

#### 2.1. `create-<singular>.dto.ts`
- Crear el esquema `create<Singular>Schema = z.object({ ... })` basado estrictamente en los campos del `<Modelo>` en `prisma/schema.prisma`:
  - Respetar tipos (`z.string().trim()`, `z.number().int()`, `z.boolean()`, `z.enum(...)`, `z.uuid()`, etc.) y longitudes máximas (`@db.VarChar(N)` → `.max(N, '...')`).
  - Omitir campos autogenerados o de uso interno (`id`, `createdAt`/`creadoEn`, `updatedAt`/`actualizadoEn`, flags internos como `esSistema`, campos de auditoría de sesión como `creadoPorId`/`ejecutadaPorId` —que se toman siempre de `req.user?.userId`— y columnas secuenciales como `orden`, las cuales se calculan internamente como `(maxOrden ?? 0) + 1` al crear y se renumeran desde `1` (`i + 1`) al eliminar).
  - Si el modelo sincroniza relaciones muchos-a-muchos (tablas intermedias), incluir el arreglo opcional de IDs (ej. `permisosIds: z.array(...).optional()`).
  - **Documentación obligatoria para Swagger**: Todos los campos deben incluir `.meta({ description: '...', example: ... })`.
- Exportar la clase DTO:
  ```ts
  export class Create<Singular>Dto extends createZodDto(create<Singular>Schema) {}
  ```

#### 2.2. `update-<singular>.dto.ts`
- No usar `PartialType` de `@nestjs/swagger`. Construirlo siempre a partir del esquema Zod:
  ```ts
  import { createZodDto } from 'nestjs-zod';
  import { create<Singular>Schema } from './create-<singular>.dto.js';

  export const update<Singular>Schema = create<Singular>Schema.partial();

  export class Update<Singular>Dto extends createZodDto(update<Singular>Schema) {}
  ```

---

### Paso 3: Crear la Carpeta y Archivo de Decoradores (`src/<modulo>/decorators/<modulo>.decorators.ts`)
Crear la carpeta `src/<modulo>/decorators/` y el archivo `<modulo>.decorators.ts` encapsulando la documentación de Swagger (`@ApiOperation`, `@ApiParam`, `@ApiResponse`), los códigos HTTP (`@HttpCode`), los interceptores estándar (`ResponseInterceptor` y `PaginationInterceptor`) y, **según lo confirmado por el usuario para el módulo o cada acción**, la protección de sesión (`UseGuards(JwtAuthGuard)` y `ApiCookieAuth('access_token_emes')`):

1. **`<Modulo>Creacion()`**:
   - `UseGuards(JwtAuthGuard)` y `ApiCookieAuth('access_token_emes')`
   - `HttpCode(HttpStatus.CREATED)`
   - `ApiOperation({ summary: '...', description: '...' })`
   - `ApiResponse` para `201 CREATED`, `400 BAD_REQUEST`, `401 UNAUTHORIZED`, `404 NOT_FOUND` (si valida FKs) y `409 CONFLICT` (si tiene campos únicos).
   - `UseInterceptors(ResponseInterceptor)`
2. **`<Modulo>BuscarTodos()`**:
   - `UseGuards(JwtAuthGuard)` y `ApiCookieAuth('access_token_emes')`
   - `HttpCode(HttpStatus.OK)`
   - `ApiOperation({ summary: '...', description: '...' })`
   - `ApiResponse` para `200 OK` y `401 UNAUTHORIZED`
   - `UseInterceptors(PaginationInterceptor)`
3. **`<Modulo>BuscarPorId()`**:
   - `UseGuards(JwtAuthGuard)` y `ApiCookieAuth('access_token_emes')`
   - `HttpCode(HttpStatus.OK)`
   - `ApiOperation({ summary: '...', description: '...' })`
   - `ApiParam({ type: 'number' | 'string', name: 'id', description: 'ID de ...' })`
   - `ApiResponse` para `200 OK`, `401 UNAUTHORIZED` y `404 NOT_FOUND`
   - `UseInterceptors(ResponseInterceptor)`
4. **`<Modulo>Actualizar()`**:
   - `UseGuards(JwtAuthGuard)` y `ApiCookieAuth('access_token_emes')`
   - `HttpCode(HttpStatus.OK)`
   - `ApiOperation({ summary: '...', description: '...' })`
   - `ApiParam({ type: 'number' | 'string', name: 'id', description: 'ID de ...' })`
   - `ApiResponse` para `200 OK`, `400 BAD_REQUEST`, `401 UNAUTHORIZED`, `404 NOT_FOUND` y `409 CONFLICT`
   - `UseInterceptors(ResponseInterceptor)`
5. **`<Modulo>Eliminar()`**:
   - `UseGuards(JwtAuthGuard)` y `ApiCookieAuth('access_token_emes')`
   - `HttpCode(HttpStatus.OK)`
   - `ApiOperation({ summary: '...', description: '...' })`
   - `ApiParam({ type: 'number' | 'string', name: 'id', description: 'ID de ...' })`
   - `ApiResponse` para `200 OK`, `401 UNAUTHORIZED`, `404 NOT_FOUND` y `409 CONFLICT`
   - `UseInterceptors(ResponseInterceptor)`

---

### Paso 4: Configurar el Controlador (`src/<modulo>/<modulo>.controller.ts`) y el Tag en `src/main.ts`
1. En `src/<modulo>/<modulo>.controller.ts`:
   - Agregar `@ApiTags('<modulo>')` sobre `@Controller('<modulo>')`.
   - **Regla fija para `findAll`**: El listado paginado **siempre** debe ser un `@Post('listar')` que recibe `@Body() paginateDto: PaginateDto`:
     ```ts
     @Post('listar')
     @<Modulo>BuscarTodos()
     findAll(@Body() paginateDto: PaginateDto) {
       return this.<modulo>Service.findAll(paginateDto);
     }
     ```
   - Aplicar los decoradores `@<Modulo>Creacion()`, `@<Modulo>BuscarPorId()`, `@<Modulo>Actualizar()` y `@<Modulo>Eliminar()` en `@Post()`, `@Get(':id')`, `@Patch(':id')` y `@Delete(':id')`.
   - Usar `ParseIntPipe` (para IDs numéricos) o `@Param('id') id: string` (para IDs UUID v7).
2. En `src/main.ts`:
   - Registrar el tag del módulo en el `DocumentBuilder` de Swagger:
     ```ts
     .addTag('<modulo>', '<Descripción clara del alcance del módulo>')
     ```

---

### Paso 5: Implementar el Servicio (`src/<modulo>/<modulo>.service.ts`)
1. **Constante `<MODELO>_INCLUDE`**:
   - Declarar fuera de la clase las relaciones y `_count` necesarios tipados con `satisfies Prisma.<Modelo>Include`.
2. **Métodos `buildConditions` y `buildWhereClause`**:
   - `private buildConditions(search: Record<string, any>): Prisma.<Modelo>WhereInput[]`:
     - Ignorar valores `undefined`, `null` o `''`.
     - Filtrar campos de texto con `{ contains: String(value), mode: 'insensitive' }`.
     - Filtrar campos booleanos convirtiendo `value === true || value === 'true' || value === 1 || value === '1'`.
     - Filtrar llaves foráneas o enums según corresponda al schema.
     - Soportar búsqueda global en `key === 'q' || key === 'query' || key === 'term'` mediante un bloque `OR` sobre las columnas de texto principales del modelo.
     - Soportar filtro por rango de fechas `desde` y `hasta` usando `dayjs(valueDesde).startOf('day').toDate()` y `dayjs(valueHasta).endOf('day').toDate()` sobre la columna de creación del modelo (`createdAt` o `creadoEn`).
   - `private buildWhereClause(conditions: Prisma.<Modelo>WhereInput[]): Prisma.<Modelo>WhereInput`:
     - Retornar `conditions.length > 0 ? { AND: conditions } : {}`.
3. **CRUD Completo con Validaciones Basadas en el Schema**:
   - **`create(createDto)`**:
     - Validar unicidad de campos `@unique` / `@@unique` → lanzar `ConflictException` si ya existe.
     - Validar existencia de relaciones foráneas (FKs) → lanzar `NotFoundException` si alguna no existe.
     - Usar `this.prisma.$transaction` cuando se creen registros junto con tablas intermedias o dependientes, retornando el registro con `<MODELO>_INCLUDE`.
   - **`findAll(paginationDto: PaginateDto)`**:
     - Mantener siempre la misma estructura:
       ```ts
       const { currentPage, currentLimit, skip } = calculatePagination(paginationDto);
       const search = paginationDto.search || {};
       const conditions = this.buildConditions(search);
       const whereClause = this.buildWhereClause(conditions);

       const [items, total] = await Promise.all([
         this.prisma.<modelo>.findMany({
           where: whereClause,
           include: <MODELO>_INCLUDE,
           orderBy: { ... },
           take: currentLimit,
           skip,
         }),
         this.prisma.<modelo>.count({
           where: whereClause,
         }),
       ]);

       return {
         item: items,
         total,
         page: currentPage,
         limit: currentLimit,
       };
       ```
   - **`findOne(id)`**:
     - Buscar por `id` incluyendo `<MODELO>_INCLUDE`. Si no existe, lanzar `NotFoundException`.
   - **`update(id, updateDto)`**:
     - Verificar existencia previa llamando a `await this.findOne(id)`.
     - Si se modifican campos únicos, verificar que no exista otro registro con `id: { not: id }` → lanzar `ConflictException`.
     - Si se modifican FKs o relaciones intermedias, validar que existan → lanzar `NotFoundException`.
     - Actualizar (usando `$transaction` si sincroniza relaciones) y retornar el registro actualizado con `<MODELO>_INCLUDE`.
   - **`remove(id)`**:
     - Verificar existencia previa con `const record = await this.findOne(id)`.
     - Validar protecciones del schema (ej. `esSistema`, estados bloqueados) y contar registros hijos dependientes (`onDelete: Restrict`) → lanzar `ConflictException` si no se puede eliminar.
     - Ejecutar `this.prisma.<modelo>.delete({ where: { id } })`.

---

### Paso 6: Registrar Módulo y Permisos en el Seeder (`prisma/seed.ts`)
1. Agregar el nuevo módulo al arreglo `MODULOS` en `prisma/seed.ts`:
   ```ts
   {
     codigo: '<CODIGO_MODULO>',
     nombre: '<Nombre Legible del Módulo>',
     descripcion: '<Descripción del módulo>',
     orden: <siguiente_orden>,
   }
   ```
2. Agregar los permisos correspondientes al arreglo `PERMISOS` en `prisma/seed.ts` (sin campo `descripcion`, respetando el modelo `Permiso` de `schema.prisma`):
   - `<CODIGO_MODULO>_VER` (`accion: 'VER'`)
   - `<CODIGO_MODULO>_CREAR` (`accion: 'CREAR'`)
   - `<CODIGO_MODULO>_EDITAR` (`accion: 'EDITAR'`)
   - `<CODIGO_MODULO>_ELIMINAR` (`accion: 'ELIMINAR'`)
   - *(Y cualquier permiso de `'ACCION_ESPECIAL'` que requiera el módulo).*

---

### Paso 7: Verificación de Compilación
- Ejecutar `npm run build` dentro de `backend/` para comprobar que todos los tipos de Prisma, Zod, controladores y servicios compilen sin errores.
