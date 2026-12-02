# Informe de integración FitBook

## Alcance y decisiones

Se integraron servicios deportivos, reservas y reportes en la aplicación principal, conservando rutinas, ejercicios, perfiles, autenticación JWT y layouts existentes. La carpeta `reference-project/fitbook-app-main` se utilizó solo como referencia y no se modificó.

- MySQL permanece como motor local y único driver soportado. Se evaluó PostgreSQL/Neon, pero no se incorporó: no hay servidor PostgreSQL disponible para verificar el dialecto y el emulador H2 no acepta el `FOR NO KEY UPDATE` válido que Hibernate emite para PostgreSQL. Se documentó la alternativa MySQL administrado en nube.
- El borrado de servicios o usuarios con reservas activas responde `409`; no hay borrado silencioso ni cascada de reservas. Los dueños cancelan primero sus reservas.
- Las reservas y cambios de capacidad/borrado de servicios bloquean la fila de `Servicio` con `PESSIMISTIC_WRITE`; se añade una restricción única por usuario/servicio.
- La configuración de producción recibe el URL real de API mediante `FITBOOK_API_URL` en el build. No se inventó ni se configuró una URL pública.
- El repositorio tenía cambios staged/unstaged previos en backend, frontend e IntelliJ. Se conservaron y no se revirtieron.

## Archivos creados

| Área | Archivos |
|---|---|
| Backend | `backend/src/main/java/com/fitbook/backend/model/Servicio.java`, `model/Reserva.java`, `dto/ServicioRequest.java`, `dto/ServicioResponse.java`, `dto/ReservaRequest.java`, `dto/ReservaResponse.java`, `repository/ServicioRepository.java`, `repository/ReservaRepository.java`, `service/ServicioService.java`, `service/ReservaService.java`, `controller/ServicioController.java`, `controller/ReservaController.java`, `security/OpenApiConfig.java` |
| Backend despliegue | `backend/Dockerfile`, `backend/.dockerignore` |
| Frontend | `frontend/src/app/core/servicio.service.ts`, `core/reserva.service.ts`, `core/auth.interceptor.spec.ts`, `pages/servicios.component.ts`, `pages/reservas.component.ts`, `pages/reportes.component.ts`, `frontend/scripts/write-runtime-config.mjs`, `frontend/public/runtime-config.js` |
| Documentación y despliegue | `README.md`, `docs/MANUAL_TECNICO.md`, `docs/MANUAL_USUARIO.md`, `docs/DESPLIEGUE.md`, `docs/INFORME_INTEGRACION.md`, `netlify.toml`, `render.yaml` |

## Archivos modificados

- **Backend:** `backend/pom.xml`, `backend/.env.example`, `src/main/resources/application.properties`, `security/SecurityConfig.java`, `security/JwtTokenProvider.java`, `service/RoleDataInitializer.java`, `service/UserService.java` y `src/test/java/com/fitbook/backend/FitbookApiIntegrationTests.java`.
- **Frontend:** `frontend/package.json`, `src/app/app.routes.ts`, `core/auth.interceptor.ts`, `layout/app-layout.component.ts`, `layout/admin-layout.component.ts`, `pages/dashboard.component.ts`, `pages/admin-dashboard.component.ts`, `src/environments/environment.production.ts`, `src/index.html` y `src/styles.css`.
- El interceptor limita el envío del JWT a la API; el cliente conserva una ruta de sesión expirada y los layouts existentes se ampliaron con enlaces Lucide.

## Funcionalidades incorporadas

- CRUD de servicios con validaciones de nombre, precio, horario, instructor y capacidad; las respuestas incluyen reservas y cupos libres.
- Navegación cliente `/app/services`, `/app/reservations`; gestión administrativa `/admin/services`, `/admin/reports`.
- Reservas propias por JWT, control de duplicado y aforo, cancelación por titular y consulta administrativa para reportes.
- Reporte de capacidad, cupos disponibles y porcentaje global/por servicio, ordenado por ocupación e identificando servicios completos.
- Dashboards ampliados sin retirar los indicadores originales de rutinas/ejercicios o usuarios.
- Control de roles en endpoints, creación opcional/idempotente del admin inicial, CORS/JWT/puerto configurables, OpenAPI bearer JWT y manejo de errores `400/401/403/404/409`.
- Plantillas de Docker, Render y Netlify con runtime API URL, manteniendo MySQL local y el reemplazo `environment.production.ts` configurado en `angular.json`.

## Verificaciones ejecutadas

| Verificación | Resultado |
|---|---|
| IntelliJ `build_project` (rebuild) | Correcto, sin errores |
| Backend `.\mvnw.cmd test` | Correcto: 6 pruebas, 0 fallos, 0 errores; H2 `MODE=MySQL` |
| Frontend `npm test -- --watch=false` | Correcto: 2 archivos, 7 pruebas |
| Frontend `npm run build` | Correcto; bundle en `frontend/dist/frontend/browser` |
| Node/npm local | Node `v24.22.0`, npm `11.21.3`; Angular build ejecutado con Node 24 |
| Archivos de build | El bundle contiene assets Angular y `runtime-config.js`; la compilación usa `frontend/src` y no copia `reference-project` |
| Docker/deploy | No ejecutado: Docker no está instalado y no hay credenciales/URLs de nube disponibles |
| Motor cloud | No conectado; las pruebas cubren H2 en modo MySQL, no una instancia MySQL real |

Las pruebas conservan la cobertura original de rutinas, ejercicios, perfil y usuarios, y añaden autorización de servicios, registro cliente sin rol ADMIN, CRUD, duplicados, aforo, capacidad, propiedad, cancelación y liberación de cupo. No se hizo una prueba de carga concurrente; el control implementado se basa en bloqueo pesimista y restricción única.

## Evidencia frente a la rúbrica

Esta tabla expresa evidencia técnica disponible, no una calificación ni puntos garantizados.

| Criterio | Evidencia actual | Estado |
|---|---|---|
| Integración Angular/Spring Boot (4) | Servicios HTTP, interceptor JWT, rutas/layouts y backend integrados; build Angular y suite MockMvc correctos | Implementado; validado localmente con H2 |
| Funcionalidad integral (4) | Módulos personales conservados; servicios, reservas, cancelaciones y reportes con datos REST; pruebas CRUD/negocio | Implementado y probado en suites automatizadas |
| JWT y roles (2.5) | JWT/BCrypt existentes, ADMIN/CLIENTE en servidor, interceptor/guards y pruebas 401/403/registro | Implementado; falta prueba contra instancia desplegada |
| Código modular (2.5) | Capas backend y componentes standalone, DTOs validados, servicios Angular por recurso y OpenAPI | Implementado; builds correctos |
| Nube (2) | `Dockerfile`, `.dockerignore`, `render.yaml`, `netlify.toml` y variables | Preparado; **pendiente desplegar y verificar operación real** |
| Documentación (2) | README, manuales, despliegue, informe y Swagger/OpenAPI | Creada; Swagger se valida por compilación/contexto de prueba |
| Sustentación (3) | Manual técnico documenta arquitectura, reglas y decisiones | Material preparado; sustentación no realizada/verificada |

## Pendientes para cierre de curso

1. Provisionar MySQL administrado, configurar `DB_URL`/credenciales/secretos y respaldar datos antes de aplicar cambios de esquema.
2. Desplegar backend y frontend; configurar `FITBOOK_API_URL`, `CORS_ORIGINS`, `JWT_SECRET`, admin inicial y comprobar Swagger/rutas con URLs reales.
3. Ejecutar verificación end-to-end y una prueba concurrente de reservas sobre el motor MySQL cloud elegido.
4. Confirmar despliegue operativo antes de declarar como cumplido el criterio de nube; no existe despliegue publicado en este informe.
