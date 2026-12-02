# FitBook

Plataforma web full-stack para la gestión y reserva de servicios deportivos (clases y disciplinas) con control de aforo.
Proyecto integrador – Desarrollo Web Integrado (UTP).

## Tecnologías

| Capa | Tecnología |
|---|---|
| Frontend | Angular 22 (standalone, signals), TypeScript, formularios reactivos, SASS |
| Backend | Java 17, Spring Boot 3.2.5, Spring Web, Spring Data JPA, Spring Security |
| Seguridad | JWT (jjwt 0.11.5), BCrypt, roles `ROLE_ADMIN` y `ROLE_CLIENTE` |
| Base de datos | PostgreSQL (Neon en producción; H2 en memoria para pruebas) |
| Documentación API | Swagger UI (springdoc 2.5.0) |
| Despliegue | Netlify (frontend) · Render + Docker (backend) · Neon (BD) |

## Estructura

```
fitbook-app/
├── backend/        API REST (controller · service · repository · model · dto · security)
├── frontend/       SPA Angular (core: servicios, guards, interceptor · pages: pantallas)
├── docs/           Manual técnico, manual de usuario y guía de despliegue
├── netlify.toml    Configuración de Netlify
└── render.yaml     Blueprint de Render para el backend
```

## Ejecución local

1. Crea una base PostgreSQL vacía llamada `fitbook_db`.
2. Define las variables de entorno del backend (ver tabla) o cópialas de `backend/.env.example` a tu IDE.
3. Inicia el backend: `cd backend && ./mvnw spring-boot:run` → http://localhost:8080 (Swagger: `/swagger-ui.html`).
4. Inicia el frontend: `cd frontend && npm ci && npm start` → http://localhost:4200.
5. Ingresa con el usuario admin definido en `ADMIN_EMAIL` / `ADMIN_PASSWORD`, o crea una cuenta cliente en `/registro`.

### Variables de entorno (backend)

| Variable | Descripción | Por defecto |
|---|---|---|
| `DB_URL` | URL JDBC | `jdbc:postgresql://localhost:5432/fitbook_db` |
| `DB_USERNAME` / `DB_PASSWORD` | Credenciales de la BD | `postgres` / vacío |
| `JWT_SECRET` | Secreto de firma (≥ 32 caracteres). **Obligatorio en producción** | clave efímera local |
| `JWT_EXPIRATION_MS` | Duración del token | `86400000` (24 h) |
| `CORS_ORIGINS` | Orígenes permitidos, separados por coma | `http://localhost:4200` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Crean el usuario ADMIN al arrancar si no existe | vacío |
| `JPA_DDL_AUTO` | `update` crea/actualiza tablas; `validate` solo valida | `update` |
| `PORT` | Puerto HTTP (lo inyecta la nube) | `8080` |

## Roles y API

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Público |
| GET | `/api/servicios` | Autenticado |
| POST / PUT / DELETE | `/api/servicios`, `/api/servicios/{id}` | ADMIN |
| GET | `/api/reservas` (mis reservas) | Autenticado |
| POST | `/api/reservas` — `{"servicioId": 1}` | Autenticado |
| DELETE | `/api/reservas/{id}` | Solo el dueño de la reserva |
| GET / PUT / DELETE | `/api/users`, `/api/users/{id}` | ADMIN |

Reglas de negocio: una reserva por usuario y servicio, y control de aforo (`409` si no hay cupos).
Códigos de error: `400` validación · `401` sin sesión o credenciales inválidas · `403` rol insuficiente o reserva ajena · `404` no existe · `409` conflicto.

Pantallas del frontend: `/login`, `/registro`, `/dashboard`, `/servicios`, `/mis-reservas` y, solo ADMIN, `/reportes` (ocupación) y `/usuarios`.

## Pruebas

- Backend: `cd backend && ./mvnw test` (integración con MockMvc y H2: login, roles, validación, reservas, aforo y propiedad).
- Frontend: `cd frontend && npm test` (guards, restauración de sesión e interceptor JWT).

## Despliegue

Frontend en Netlify, backend en Render con Docker y base de datos en Neon. Pasos en [docs/DESPLIEGUE.md](docs/DESPLIEGUE.md).

## Documentación

- [Manual técnico](docs/MANUAL_TECNICO.md): arquitectura, modelo de datos, seguridad y decisiones técnicas.
- [Manual de usuario](docs/MANUAL_USUARIO.md): uso paso a paso para clientes y administradores.
- [Guía de despliegue](docs/DESPLIEGUE.md).

## Cumplimiento de la rúbrica

| Criterio | Dónde se cumple |
|---|---|
| Integración front-end y back-end | `HttpClient` + interceptor JWT, CORS configurable, `environment.prod.ts`, errores del API mostrados como avisos |
| Funcionalidad integral | Autenticación, servicios (instructor, horario, aforo), reservas, usuarios y reporte de ocupación |
| Seguridad y autenticación | JWT stateless, BCrypt, control de roles en backend y guards en frontend, reservas protegidas por dueño |
| Calidad del código | Capas separadas, DTO/records con validaciones, manejador central de errores, pruebas automáticas |
| Despliegue en la nube | `netlify.toml`, `backend/Dockerfile`, `render.yaml`, variables de entorno |
| Documentación | README, manual técnico, manual de usuario, guía de despliegue y Swagger con autorización |
| Sustentación | Sección «Decisiones técnicas» del manual técnico |
