# FitBook

FitBook es una aplicación full-stack para organizar rutinas y ejercicios, y para publicar y reservar servicios deportivos con control de aforo. El proyecto conserva los módulos personales existentes y separa el panel del cliente del panel administrativo.

## Tecnologías

| Capa | Tecnologías |
|---|---|
| Frontend | Angular 22 standalone, TypeScript, signals, formularios reactivos, Lucide, CSS |
| Backend | Java 17, Spring Boot 3.2.5, Spring MVC, Spring Data JPA, Spring Security |
| Autenticación | JWT stateless, BCrypt, roles `ROLE_ADMIN` y `ROLE_CLIENTE` |
| Datos | MySQL local y opción de MySQL administrado en nube; H2 para pruebas |
| API | REST y Swagger UI (springdoc-openapi) |
| Despliegue | Netlify (frontend) y Render/Docker (backend), preparados pero no desplegados desde este repositorio |

## Estructura

```text
backend/        API REST organizada en controller, service, repository, model, dto y security
frontend/       SPA Angular: core, layout, pages y environments
docs/           Manual técnico, manual de usuario, despliegue e informe de integración
netlify.toml    Build estático y fallback de rutas SPA
render.yaml     Variables/configuración de Render
```

## Ejecución local

1. Inicia MySQL y crea (si aún no existe) la base `fitbook_db`. El valor predeterminado del backend es `jdbc:mysql://localhost:3309/fitbook_db`; conserva los datos y tablas existentes.
2. Configura las variables del backend en IntelliJ o en tu entorno. `backend/.env.example` es una plantilla, no contiene credenciales reales y Spring no carga archivos `.env` automáticamente.
3. En una terminal:

   ```powershell
   cd backend
   .\mvnw.cmd spring-boot:run
   ```

4. En otra terminal:

   ```powershell
   cd frontend
   npm ci
   npm start
   ```

5. Abre `http://localhost:4200`. Registra una cuenta cliente o configura `ADMIN_EMAIL` y `ADMIN_PASSWORD` para crear un administrador inicial. Si esas dos variables se configuran, deben configurarse juntas.

Variables principales: `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `JWT_EXPIRATION_MS`, `JWT_ALLOW_EPHEMERAL`, `CORS_ORIGINS`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `JPA_DDL_AUTO` y `PORT`. En desarrollo, la aplicación usa MySQL y `update` (no elimina datos); en producción configura secretos fuera del repositorio y utiliza una estrategia de esquema controlada. Detalles en [docs/DESPLIEGUE.md](docs/DESPLIEGUE.md).

## Rutas web

- Público: `/`, `/login`, `/register`.
- Cliente: `/app/dashboard`, `/app/routines`, `/app/exercises`, `/app/profile`, `/app/services`, `/app/reservations`.
- Administrador: `/admin/dashboard`, `/admin/users`, `/admin/services`, `/admin/reports`.

Los paneles conservan layouts y navegación diferenciados. Las operaciones de escritura se vuelven a autorizar en el backend; los guards de Angular no son una medida de seguridad del servidor.

## API y seguridad

- Público: `POST /api/auth/register`, `POST /api/auth/login`.
- Servicios: `GET /api/servicios` para usuarios autenticados; `POST`, `PUT /api/servicios/{id}` y `DELETE /api/servicios/{id}` solo ADMIN.
- Reservas: `GET /api/reservas` devuelve las propias al cliente y todas al ADMIN; `POST /api/reservas` y `DELETE /api/reservas/{id}` son operaciones de cliente y respetan la propiedad.
- Los módulos existentes de usuarios, perfil, rutinas, ejercicios y dashboard continúan disponibles bajo `/api`.

Las reglas de negocio incluyen reserva única por cliente/servicio, capacidad controlada con bloqueo pesimista, rechazo de reducciones de aforo por debajo de las reservas y conflicto al eliminar usuarios/servicios con reservas activas. La API responde con errores HTTP normalizados (`400`, `401`, `403`, `404`, `409`). Swagger UI está en `/swagger-ui.html` y admite bearer JWT.

## Verificación

```powershell
cd backend
.\mvnw.cmd test
cd ..\frontend
npm test -- --watch=false
npm run build
```

El perfil de pruebas utiliza H2; `create-drop` se limita a ese perfil. La configuración normal conserva `update` y no usa `create`/`create-drop`.

## Documentación

- [Manual técnico](docs/MANUAL_TECNICO.md)
- [Manual de usuario](docs/MANUAL_USUARIO.md)
- [Despliegue](docs/DESPLIEGUE.md)
- [Informe de integración y rúbrica](docs/INFORME_INTEGRACION.md)
