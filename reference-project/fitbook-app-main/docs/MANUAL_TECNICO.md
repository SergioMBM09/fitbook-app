# Manual técnico

## 1. Arquitectura

```mermaid
flowchart LR
  U[Navegador] --> A[Angular SPA<br/>Netlify]
  A -- "HTTPS + JWT" --> B[Spring Boot API<br/>Render]
  B --> D[(PostgreSQL<br/>Neon)]
```

Arquitectura desacoplada: el frontend consume una API REST sin estado. Cada petición protegida lleva `Authorization: Bearer <JWT>`.

## 2. Backend (`backend/`)

| Paquete | Responsabilidad |
|---|---|
| `controller` | Endpoints REST y manejador global de errores (`ApiExceptionHandler`) |
| `service` | Reglas de negocio (aforo, reserva única, propiedad) y datos iniciales (roles, admin) |
| `repository` | Acceso a datos con Spring Data JPA |
| `model` | Entidades: `User`, `Role`, `Servicio`, `Reserva` |
| `dto` | Entradas y salidas de la API (records con validaciones); las entidades no se exponen |
| `security` | Filtro JWT, proveedor de tokens, configuración de seguridad y CORS |

### Modelo de datos

```mermaid
erDiagram
  USER }o--o{ ROLE : tiene
  USER ||--o{ RESERVA : realiza
  SERVICIO ||--o{ RESERVA : recibe
  SERVICIO { string nombre string instructor string horario int capacidad decimal precio }
  RESERVA { instant creadaEn }
```

`RESERVA` tiene restricción única `(user_id, servicio_id)`: la base de datos impide reservas duplicadas aunque dos peticiones lleguen a la vez.

### Reglas de negocio
- Crear una reserva bloquea el servicio (`PESSIMISTIC_WRITE`) mientras se cuentan los cupos, para no sobrepasar el aforo.
- Solo el dueño puede cancelar su reserva (`403` en otro caso).
- No se puede reducir la capacidad de un servicio por debajo de sus reservas.
- Al eliminar un servicio o usuario se eliminan sus reservas.

## 3. Seguridad

1. **Registro:** la contraseña se guarda con BCrypt; todo registro nuevo recibe `ROLE_CLIENTE`.
2. **Login:** valida credenciales y devuelve un JWT firmado con el email como sujeto (expira a las 24 h), junto con el email y los roles del usuario para que el frontend adapte el menú.
3. **Cada petición:** `JwtAuthenticationFilter` valida el token y carga usuario y roles desde la base de datos, de modo que un cambio de rol se aplica de inmediato.
4. **Autorización (`SecurityConfig`):**

| Recurso | Regla |
|---|---|
| `/api/auth/**`, Swagger | Público |
| `/api/users/**` | `ROLE_ADMIN` |
| `POST/PUT/DELETE /api/servicios/**` | `ROLE_ADMIN` |
| Resto de `/api/**` | Autenticado |

5. **CORS:** solo los orígenes de `CORS_ORIGINS`; cabeceras `Authorization` y `Content-Type`.
6. **Secretos:** `JWT_SECRET`, credenciales de BD y admin se leen de variables de entorno; nunca van en el repositorio.
7. **Frontend:** `authGuard` y `adminGuard` protegen rutas; el interceptor adjunta el JWT solo a la API y cierra sesión ante un `401`.

## 4. Frontend (`frontend/src/app/`)

| Carpeta | Contenido |
|---|---|
| `core/` | `AuthService` (sesión en `localStorage`), guards, interceptor, `ToastService` y servicios HTTP por recurso |
| `pages/` | Componentes de cada pantalla, con formularios reactivos y validaciones |
| `environments/` | `environment.ts` (local) y `environment.prod.ts` (producción, reemplazado en `ng build`) |

Los errores HTTP se capturan en el interceptor y se muestran como avisos flotantes con el mensaje del backend.

## 5. Pruebas

- Backend (`FitbookFlowTests`, integración con MockMvc y H2): login, 401/403, validación 400, flujo de reservas, aforo, reserva duplicada y propiedad.
- Frontend (`app.spec.ts`, `auth.interceptor.spec.ts`): guards, restauración de sesión y envío del JWT.

## 6. Decisiones técnicas

| Decisión | Motivo |
|---|---|
| API REST + SPA desacoplados | Se despliegan y escalan por separado (Netlify y Render) |
| JWT stateless | No requiere sesiones en el servidor y funciona entre dominios distintos |
| DTO en lugar de entidades | Evita exponer contraseñas y los errores de serialización de relaciones JPA |
| Validación en backend y frontend | El frontend da respuesta inmediata; el backend es la garantía real |
| Restricción única + bloqueo al reservar | Integridad de datos ante peticiones simultáneas |
| PostgreSQL | Base relacional adecuada para usuarios, servicios y reservas |
| Variables de entorno | Misma imagen para local y nube, sin secretos en el código |
| Docker para el backend | Despliegue reproducible en cualquier proveedor |

## 7. Limitaciones conocidas

- El JWT se guarda en `localStorage`: es sencillo, pero vulnerable a XSS. Alternativa: cookie `HttpOnly`.
- `ddl-auto=update` simplifica el arranque académico; en producción real se recomiendan migraciones (Flyway).
- El plan gratuito de Render duerme el servicio tras inactividad.
