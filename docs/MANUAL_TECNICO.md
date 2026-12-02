# Manual técnico

## Arquitectura

```text
Navegador Angular ── HTTPS + bearer JWT ── Spring Boot REST ── MySQL local / administrado en nube
```

La aplicación tiene un frontend SPA desacoplado y una API sin estado. `frontend/src/app/core` agrupa autenticación, guards, interceptor y servicios HTTP; `layout` separa la navegación del cliente y del administrador; `pages` contiene las pantallas standalone. `backend/src/main/java/com/fitbook/backend` mantiene las capas `controller`, `service`, `repository`, `model`, `dto` y `security`.

## Persistencia y modelo

- `User` conserva sus roles mediante `user_roles`.
- `Servicio` almacena nombre, descripción, instructor, horario, capacidad y precio.
- `Reserva` enlaza un usuario con un servicio, registra `creadaEn` y tiene una restricción única sobre `(user_id, servicio_id)`.
- Los servicios exponen el número de reservas y los cupos disponibles; los informes usan esos datos del backend.
- `Routine` y `Exercise` permanecen en sus entidades y endpoints originales.

No hay migraciones destructivas. El entorno normal usa `spring.jpa.hibernate.ddl-auto=update`; pruebas usan H2 con `create-drop` únicamente en `src/test/resources/application.properties`. El despliegue debe respaldar la base y adoptar migraciones controladas antes de fijar `validate`.

## Reglas de negocio y transacciones

1. Crear reservas se ejecuta en transacción y obtiene un `PESSIMISTIC_WRITE` del servicio antes de comprobar duplicados y contar ocupación. La restricción única de base de datos complementa el control.
2. Editar y eliminar un servicio obtiene el mismo bloqueo de fila; no se puede bajar capacidad de las reservas ya registradas.
3. La cancelación libera el cupo al eliminar la reserva del propio cliente.
4. Clientes solo consultan sus reservas y solo pueden cancelar las propias; ADMIN puede consultar el conjunto para operación/reporte.
5. No se eliminan reservas en cascada. El borrado de un servicio o usuario con reservas se rechaza con `409`; los titulares deben cancelar antes.

## Seguridad

- Login valida con BCrypt y devuelve un JWT con expiración configurable. `JwtAuthenticationFilter` carga la identidad/roles actuales.
- El registro público siempre asigna `ROLE_CLIENTE`; no acepta roles proporcionados por el cliente.
- `ROLE_ADMIN` administra servicios y usuarios. Los clientes pueden crear/cancelar reservas. El backend controla permisos con Spring Security y `@PreAuthorize`.
- `ADMIN_EMAIL` y `ADMIN_PASSWORD` crean un administrador inicial de forma idempotente cuando ambas variables están definidas y el correo todavía no existe.
- `JWT_SECRET` debe tener al menos 32 bytes en instalaciones compartidas. `JWT_ALLOW_EPHEMERAL=true` se reserva para desarrollo local; en producción debe ser `false`.
- `CORS_ORIGINS` es una lista separada por comas. `PORT` configura el puerto HTTP.
- Angular guarda el JWT en `localStorage`, añade `Authorization: Bearer ...` a la API y elimina la sesión al recibir `401`. `authGuard` y `adminGuard` manejan navegación; el servidor sigue siendo la autoridad de permisos.

## API REST

Base local: `http://localhost:8080/api`.

| Método | Ruta | Acceso/resultado |
|---|---|---|
| POST | `/auth/register` | Público; cuenta `ROLE_CLIENTE` |
| POST | `/auth/login` | Público; devuelve `accessToken` |
| GET | `/servicios` | Cliente/Admin; `reservados` y `cuposDisponibles` incluidos |
| POST | `/servicios` | Admin; crea servicio |
| PUT | `/servicios/{id}` | Admin; valida aforo actual |
| DELETE | `/servicios/{id}` | Admin; `409` si hay reservas |
| GET | `/reservas` | Cliente: propias; Admin: todas |
| POST | `/reservas` | Cliente; cuerpo `{"servicioId": 1}` |
| DELETE | `/reservas/{id}` | Cliente titular; libera el cupo |
| GET/POST/PUT/DELETE | `/routines` y `/exercises` | Funcionalidad original, autenticada y limitada al propietario |
| GET/PUT/DELETE | `/users/me` | Perfil propio autenticado |
| GET/PUT/DELETE | `/users` y `/users/{id}` | Administración según las rutas existentes |
| GET | `/dashboard` | Resumen personal original |

Los errores de validación devuelven `400`; falta/expiración de JWT, `401`; rol insuficiente o reserva ajena, `403`; recurso inexistente, `404`; duplicado, aforo o relaciones no eliminables, `409`. Swagger/OpenAPI documenta los controladores y define autenticación HTTP bearer en `/swagger-ui.html`.

## Persistencia por entorno

El valor predeterminado de `DB_URL` conserva MySQL local (`localhost:3309/fitbook_db`). La configuración conserva el driver MySQL existente y admite un servidor MySQL administrado que proporcione conectividad JDBC (por ejemplo, un proveedor cloud compatible con MySQL). Se evaluó PostgreSQL/Neon, pero no se incorporó el driver: no hay servidor PostgreSQL disponible en este entorno para verificar su dialecto y las pruebas H2 no sustituyen esa verificación. Las pruebas usan H2 en modo MySQL y validan entidades, JPQL y flujos de servicio; no se ha conectado el proyecto a un servidor MySQL cloud.

## Pruebas y decisiones

- `FitbookApiIntegrationTests` conserva verificaciones de rutinas/ejercicios, perfiles y administración, y añade servicios, autorización, registros, reserva duplicada, aforo, capacidad, propietario, cancelación y roles de registro.
- `auth.interceptor.spec.ts` comprueba header JWT, cierre de sesión en `401` y navegación de guards.
- La capa HTTP trabaja con DTOs; no se serializan entidades JPA directamente.
- El bloqueo pesimista y la restricción única priorizan integridad en carreras de reserva; la política de borrado conserva registros relacionados en lugar de eliminarlos silenciosamente.
- CSS y componentes reutilizan las paletas, navegación, iconos Lucide y estilos diferenciados ya presentes en FitBook.

## Errores HTTP

`ApiExceptionHandler` centraliza validación, cuerpos inválidos, conflictos de integridad, errores de estado y credenciales. Spring Security responde `401` para ausencia de autenticación y `403` para falta de rol. No se exponen trazas internas a la API.
