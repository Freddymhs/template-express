# template-express

Plantilla backend con Express.js + Apollo Server (REST + GraphQL) + Prisma + PostgreSQL.

Sirve como base para construir APIs que exponen tanto REST como GraphQL desde la misma capa de servicios.

## Quick Start

```bash
# 1. Clonar y copiar variables
cp .env.example .env

# 2. Instalar dependencias
pnpm install

# 3. Levantar todo con Docker (api + postgres)
docker-compose up

# O solo la DB con Docker y la app en local:
docker-compose up postgres
pnpm prisma:generate
pnpm prisma:migrate
pnpm codegen
pnpm dev
```

La app arranca en `http://localhost:3000`.

## Stack

| Capa | Tecnologia |
| --- | --- |
| Framework | Express 5 |
| GraphQL | Apollo Server 4 (schema-first + codegen) |
| Validacion | Zod (compartido REST/GraphQL) |
| Validacion env | Joi (fail-fast) |
| ORM | Prisma 7 |
| Base de datos | PostgreSQL 16 |
| Documentacion REST | Swagger (GET /docs) |
| Logging | Pino (pino-http) |
| Security | Helmet + CORS + Rate Limiting |
| Testing | Vitest + Supertest |
| CI | GitHub Actions |

## Arquitectura

```
REST (/api/v1/*)              GraphQL (/graphql)
     |                              |
 routes.ts                    resolver.ts
     |                              |
     +-------- service.ts ----------+
                  |
            repository.ts
                  |
             PrismaClient
```

La capa de servicios es transport-agnostic. Los routes (REST) y resolvers (GraphQL) son adaptadores delgados que validan input con los mismos schemas Zod y delegan al servicio.

## Endpoints

### REST

| Metodo | Path | Descripcion |
| --- | --- | --- |
| GET | `/health` | Health check con estado de DB |
| GET | `/docs` | Swagger UI |
| GET | `/api/v1/examples` | Listar recursos (paginado) |
| GET | `/api/v1/examples/:id` | Obtener recurso por ID |
| POST | `/api/v1/examples` | Crear recurso |
| PUT | `/api/v1/examples/:id` | Actualizar recurso |
| DELETE | `/api/v1/examples/:id` | Eliminar recurso |

### GraphQL

Endpoint: `POST /graphql`

```graphql
query {
  examples(offset: 0, limit: 10) {
    data { id name description active createdAt updatedAt }
    total
  }
}

query {
  example(id: "uuid") { id name }
}

mutation {
  createExample(input: { name: "Nuevo", description: "Desc" }) { id name }
}

mutation {
  updateExample(id: "uuid", input: { name: "Actualizado" }) { id name }
}

mutation {
  deleteExample(id: "uuid")
}
```

## Scripts

| Script | Descripcion |
| --- | --- |
| `pnpm dev` | Desarrollo con watch mode (tsx) |
| `pnpm build` | Build de produccion |
| `pnpm start` | Ejecutar build |
| `pnpm lint` | ESLint |
| `pnpm lint:fix` | Fix lint issues |
| `pnpm format` | Format con Prettier |
| `pnpm type-check` | TypeScript type checking |
| `pnpm codegen` | Generar tipos GraphQL |
| `pnpm test` | Tests unitarios |
| `pnpm test:watch` | Tests en watch mode |
| `pnpm test:coverage` | Tests con coverage |
| `pnpm prisma:generate` | Generar Prisma client |
| `pnpm prisma:migrate` | Ejecutar migraciones |
| `pnpm prisma:studio` | Prisma Studio (GUI de DB) |

## Project Structure

```
src/
  app.ts                  # createApp() factory
  main.ts                 # Entrypoint + graceful shutdown
  config/                 # Env validation + constants
  database/               # Prisma client + BaseRepository
  common/
    errors/               # DomainError hierarchy
    types/                # Response envelopes
    validation/           # Zod middleware (REST) + helpers (GraphQL)
    middleware/            # Pino logger, 404 handler
    handlers/             # Global error handler
    graphql/              # Apollo context, scalars, error formatter
  health/                 # Health check route
  modules/
    example/              # Example CRUD module
      dto/                # Zod schemas
      example.routes.ts   # REST endpoints
      example.resolver.ts # GraphQL resolvers
      example.service.ts  # Business logic (shared)
      example.repository.ts
      example.schema.graphql
  generated/              # Auto-generated GraphQL types
```

## Variables de entorno

Ver `.env.example` para la lista completa. Las variables requeridas se validan al arrancar con Joi (fail-fast).

## Docker

```bash
# Desarrollo (api + postgres con hot-reload)
docker-compose up

# Solo build de imagen
docker build -t template-express-api .

# Produccion
docker build -t template-express-api .
docker run -p 3000:3000 --env-file .env template-express-api
```

## Licencia

Privado. Todos los derechos reservados.

---

## Verificación

Todo lo siguiente está comprobado y funcionando al 100%.

### Calidad de código
| Check | Comando |
|---|---|
| Lint + formato | `pnpm lint` |
| Tipado estricto | `pnpm type-check` |
| Build (tsc + alias + copy graphql) | `pnpm build` |
| Prisma client generation | `pnpm prisma:generate` |
| GraphQL codegen | `pnpm codegen` |

### Tests unitarios (38/38)
```bash
pnpm test
```
| Suite | Cubre |
|---|---|
| `example.service.spec.ts` | Lógica CRUD, NotFoundError en ID inexistente |
| `example.repository.spec.ts` | Llamadas a Prisma, paginación, filtro por active |
| `example.routes.spec.ts` | Endpoints REST, status codes, validación de body |
| `example.resolver.spec.ts` | Resolvers GraphQL, queries y mutations |
| `health.routes.spec.ts` | HTTP 200 (DB ok), HTTP 503 (DB caída) |
| `domain.errors.spec.ts` | Clases de error personalizadas |

Todos mockean Prisma — no necesitan base de datos.

### Runtime — REST
```bash
docker compose up -d postgres
DATABASE_URL="postgresql://template_express:template_express@localhost:5432/template_express?schema=public" \
  pnpm prisma migrate deploy
DATABASE_URL="..." PORT=3200 ... node dist/main.js
```
| Endpoint | Resultado verificado |
|---|---|
| `GET /health` (DB ok) | HTTP 200 `{"status":"ok","db":"connected","uptime":...}` |
| `GET /health` (DB caída) | HTTP 503 `{"status":"degraded",...}` |
| `GET /api/v1/examples` | HTTP 200 con paginación |
| `POST /api/v1/examples` | HTTP 201 con entidad creada |
| `GET /api/v1/examples/:id` | HTTP 200 con entidad |
| `PUT /api/v1/examples/:id` | HTTP 200 con campos actualizados |
| `DELETE /api/v1/examples/:id` | HTTP 204 |
| `GET /docs` | HTTP 301 → Swagger UI |

### Runtime — GraphQL
```bash
# Query
curl -X POST http://localhost:3200/graphql -H "Content-Type: application/json" \
  -d '{"query":"{ examples { data { id name } total } }"}'
# Mutation
curl -X POST http://localhost:3200/graphql -H "Content-Type: application/json" \
  -d '{"query":"mutation { createExample(input:{name:\"Test\"}) { id name } }"}'
```

### Docker
```bash
docker build -t template-express .
# prisma generate corre en el stage deps (no en build), sin necesidad de DB
```

### CI (GitHub Actions)
`pnpm install` → `pnpm prisma generate` → `pnpm codegen` → `pnpm lint` → `pnpm build` → `pnpm test`  
Postgres 16 disponible como service en el job.

### Pipeline de commits (local)
`git commit` → husky → lint-staged → `eslint --fix` + `prettier --write` (solo archivos staged)

### Seguridad verificada
| Aspecto | Estado |
|---|---|
| Rate limit en `/api` y `/graphql` | Activo — `/health` y `/docs` excluidos intencionalmente |
| CORS (`corsOrigins` del env) | Activo con `.trim()` en cada origen |
| Helmet (CSP, HSTS, X-Frame-Options…) | Activo — headers verificables en respuesta de cualquier endpoint |

### Gaps conocidos (no cubiertos, riesgo bajo)
- **Tests e2e contra DB real**: unit tests mockean Prisma — añadir suite Supertest + testcontainers por proyecto
- **GraphQL depth limit / query complexity**: Apollo no tiene límite de profundidad por defecto — añadir `graphql-depth-limit` si el proyecto lo expone públicamente
- **Auth**: no incluido en el template — se agrega por proyecto
