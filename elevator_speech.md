# template-express — Elevator Pitch

## ENGLISH

**Context:**
Starting a new Node.js API always involves the same tax: wiring up error handling, validation,
logging, security headers, CI, and documentation before writing a single line of business logic.
`template-express` eliminates that tax. It is a production-grade backend template for teams that
want their new APIs to ship with guardrails already in place — not added six months later when the
first incident happens.

**The Decision:**
The template exposes both REST (`/api/v1`) and GraphQL (`/graphql`) from a single,
transport-agnostic service layer. This is the central trade-off: one codebase, two contracts.
The alternative — two separate backends, or one bloated controller that handles both — either
duplicates business logic or collapses the separation of concerns. Here, routes and resolvers are
thin adapters: they validate input at the boundary, delegate to the service, and translate the
result into the right response shape. Adding a new transport means adding a new adapter, not
touching the service.

**One Real Challenge:**
Two protocols with completely different error and validation surfaces, from one service layer,
without duplication. REST expects HTTP status codes; GraphQL expects `extensions.code`. Both need
field-level validation errors. The solution: a typed `DomainError` hierarchy
(`NotFoundError`, `ValidationError`, `ConflictError`, `ExternalAPIError`) that carries its own
`httpStatus` and `code`. A global Express handler translates it to an HTTP envelope. A GraphQL
error formatter translates the same class to a structured `extensions` block. Shared Zod schemas
validate input at every boundary — REST middleware and GraphQL resolver alike — throwing the same
`ValidationError` either way. One error model. Two transports. Zero duplication.

**Why It's Production-Ready:**
- **Tested at every layer**: 6 suites, 38 tests — routes, service, repository, resolver, errors,
  and validation. Tests mock Prisma; no database required to run the suite.
- **Fail-fast configuration**: Joi validates all environment variables at startup and calls
  `process.exit(1)` on any misconfiguration. A misconfigured service never starts silently.
- **Automated pipeline with gates**: GitHub Actions runs lint → Prisma generate → GraphQL codegen
  → build → test on every push and PR, with a real Postgres 16 service container.
- **Structured observability**: Pino with `pino-http` auto-logs every request. Each request
  gets a correlation ID from the `x-request-id` header or a freshly generated UUID — traceable
  from entry to error.
- **Security by default**: Helmet, env-driven CORS, and rate limiting on `/api` and `/graphql`
  out of the box. Health and docs endpoints are intentionally excluded.

**The Insight:**
A template is only worth using if it is as strict as the production code it will generate.
This one ships with the same guardrails you would build anyway — typed errors, validated config,
structured logs, automated quality gates — so the first commit to a new service is business logic,
not infrastructure plumbing.

---

## ESPAÑOL

**Contexto:**
Arrancar una nueva API en Node.js siempre implica el mismo peaje: error handling, validación,
logging, headers de seguridad, CI y documentación antes de escribir una sola línea de lógica de
negocio. `template-express` elimina ese peaje. Es una plantilla backend production-grade para
equipos que quieren que sus nuevas APIs lleguen al primer deploy con los guardrails ya instalados,
no seis meses después cuando ocurre el primer incidente.

**La Decisión:**
La plantilla expone REST (`/api/v1`) y GraphQL (`/graphql`) desde una sola capa de servicio
transport-agnostic. Ese es el trade-off central: un codebase, dos contratos. La alternativa —
dos backends separados, o un controlador que mezcla ambos — duplica lógica de negocio o colapsa
la separación de responsabilidades. Aquí, routes y resolvers son adaptadores delgados: validan
input en el boundary, delegan al servicio, y traducen el resultado al formato correcto. Agregar
un nuevo transporte es agregar un adaptador, sin tocar el servicio.

**Un Problema Real:**
Dos protocolos con superficies de validación y error completamente distintas, desde una sola capa
de servicio, sin duplicar. REST espera HTTP status codes; GraphQL espera `extensions.code`. Ambos
necesitan errores a nivel de campo. La solución: una jerarquía tipada de `DomainError`
(`NotFoundError`, `ValidationError`, `ConflictError`, `ExternalAPIError`) que lleva su propio
`httpStatus` y `code`. Un handler global de Express lo traduce a un envelope HTTP. Un error
formatter de GraphQL traduce la misma clase a un bloque `extensions` estructurado. Schemas Zod
compartidos validan el input en cada boundary — middleware REST y resolver GraphQL por igual —
lanzando el mismo `ValidationError` en ambos casos. Un modelo de error. Dos transportes.
Cero duplicación.

**Por Qué Está Production-Ready:**
- **Testado en cada capa**: 6 suites, 38 tests — routes, service, repository, resolver, errores
  y validación. Los tests mockean Prisma; no se necesita base de datos para correr la suite.
- **Configuración fail-fast**: Joi valida todas las variables de entorno al arranque y llama a
  `process.exit(1)` ante cualquier error de configuración. Un servicio mal configurado no arranca
  en silencio.
- **Pipeline automatizado con gates**: GitHub Actions corre lint → Prisma generate → GraphQL
  codegen → build → test en cada push y PR, con un service container real de Postgres 16.
- **Observabilidad estructurada**: Pino con `pino-http` auto-loguea cada request. Cada request
  recibe un correlation ID desde el header `x-request-id` o un UUID recién generado —
  trazable desde la entrada hasta el error.
- **Seguridad por defecto**: Helmet, CORS configurable por env y Rate Limiting sobre `/api` y
  `/graphql` out of the box. Health y docs están excluidos intencionalmente.

**El Insight:**
Una plantilla vale la pena solo si es tan estricta como el código de producción que va a generar.
Esta llega con los guardrails que de todas formas construirías — errores tipados, config
validada, logs estructurados, gates de calidad automatizados — para que el primer commit a un
nuevo servicio sea lógica de negocio, no plumbing de infraestructura.
