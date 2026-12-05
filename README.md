# E-commerce · Frontend (Angular)

Frontend de la prueba técnica de Ingeniero de Desarrollo. Consume los microservicios Spring Boot del repositorio
[ecommerce-back-end](https://github.com/cristianguzma09/ecommerce-back-end) a través del API Gateway.

## Stack

| Herramienta | Versión |
| --- | --- |
| Angular (standalone, signals, zoneless) | 22 |
| TypeScript | 6 |
| Node.js | 22 LTS (≥ 22.22.3) |
| Pruebas unitarias | Vitest (builder `@angular/build:unit-test`) |
| Análisis estático | ESLint + angular-eslint |
| Contenedor | nginx (imagen multi-stage) |
| CI/CD | GitHub Actions |

## Funcionalidades (alcance de la prueba)

| Requisito | Pantalla / ruta | Rol |
| --- | --- | --- |
| Login | `/login` | Público |
| Creación de usuario | `/register` | Público |
| Gestión de usuarios (CRUD) | `/users` | ADMIN |
| CRUD de productos | `/products`, `/products/new`, `/products/:id/edit` | ADMIN (consulta: todos) |
| Inventario | `/inventory` | ADMIN |
| Órdenes (crear, listar, detalle, cancelar) | `/orders`, `/orders/new`, `/orders/:id` | Todos (CUSTOMER ve solo las suyas) |
| Pedido aleatorio (50%) | botón en `/orders/new` | Todos |
| Rango de fechas con descuento (10%) y cliente frecuente (+5%) | `/discounts` | ADMIN |
| Reportes: productos activos, top 5 más vendidos, top 5 clientes frecuentes | `/reports` | Todos |
| Búsqueda de productos por nombre, categoría, rango de precio y estado | `/products` | Todos |
| Auditoría | `/audit` | ADMIN |

El backend calcula los descuentos. El frontend muestra en el detalle de cada orden el porcentaje aplicado y el motivo
(`TIME_RANGE_10`, `RANDOM_ORDER_50`, `FREQUENT_CUSTOMER_5`).

Usuarios semilla del backend: `admin / Admin123!` (ADMIN) y `cliente / Cliente123!` (CUSTOMER).

## Estructura

```
src/app
├── core
│   ├── guards        # authGuard, guestGuard, roleGuard
│   ├── interceptors  # JWT Bearer + cierre de sesión ante 401
│   ├── models        # contratos de la API
│   └── services      # un servicio por recurso del backend
├── features          # auth, products, inventory, orders, users, reports, discounts, audit
├── layout            # barra de navegación según rol
└── shared            # toasts, pipe de descuentos
```

## Ejecutar en local

```bash
npm ci
npm start            # http://localhost:4200, API en http://localhost:8080
```

La URL de la API se configura en `src/environments/environment.development.ts` (desarrollo).
En producción la app usa rutas relativas (`/api`) y nginx las redirige al gateway definido en `API_GATEWAY_URL`.

## Pruebas y calidad

```bash
npm test             # modo watch
npm run test:ci      # una ejecución con cobertura (coverage/)
npm run lint         # ESLint
npm run build        # build de producción
```

## Docker

Imagen multi-stage: Node compila la app y nginx la sirve, con proxy de `/api/` hacia el gateway.

```bash
# 1) Levanta el backend (crea la red "ecommerce-net")
# 2) Levanta el frontend
docker compose up -d --build
# http://localhost:4200
```

Variable de entorno: `API_GATEWAY_URL` (por defecto `http://api-gateway:8080`).

> **Windows:** Docker funciona en Windows mediante Docker Desktop o Docker Engine dentro de WSL2.
> Para ahorrar disco, se puede limpiar con `docker system prune` y `docker builder prune`.

## Flujo de trabajo (GitFlow simplificado)

- `main`: versiones estables, cada release lleva un tag semántico (`v1.0.0`, `v1.1.0`…).
- `dev`: integración.
- `feature/*`: una rama por funcionalidad, con Pull Request hacia `dev`.
- Release: PR de `dev` a `main` y luego `git tag vX.Y.Z && git push origin vX.Y.Z`.

Commits con [Conventional Commits](https://www.conventionalcommits.org/es/) (`feat:`, `fix:`, `test:`, `ci:`, `docs:`).

## CI/CD (GitHub Actions)

`.github/workflows/ci.yml`:

1. **quality**: `npm ci`, ESLint, pruebas con cobertura y build de producción (en cada push y PR).
2. **docker**: construye la imagen y hace una prueba de humo del contenedor.
3. **release** (solo con tags `v*.*.*`): publica la imagen en GitHub Container Registry y crea el GitHub Release.
