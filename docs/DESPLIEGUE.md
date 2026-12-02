# Despliegue

Los manifiestos preparan un frontend estático en Netlify y un backend Docker en Render. No se ha realizado un despliegue ni se presupone una URL de producción. MySQL continúa siendo el motor predeterminado local y de producción; el backend puede conectarse a un servicio MySQL administrado por JDBC. PostgreSQL/Neon se evaluó, pero no se añade como motor soportado porque no se dispone de una instancia PostgreSQL para validar las consultas y el bloqueo pesimista.

## Preparación de base de datos

1. Para desarrollo local, conserva MySQL y la base existente; el valor predeterminado es `jdbc:mysql://localhost:3309/fitbook_db`.
2. Para producción, crea una base MySQL administrada con acceso de red desde Render y prepara su URL JDBC según el proveedor. No uses una URL de ejemplo como credencial ni la guardes en el repositorio.
3. Configura `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`. Mantén copia de seguridad antes del primer arranque. El proyecto usa `update` como opción no destructiva, pero la evolución de esquema en producción debe planificarse; no uses `create` ni `create-drop`.

## Backend en Render

1. Crea un servicio desde `render.yaml` o configura Docker con `backend/` como raíz y `backend/Dockerfile`.
2. Define en el panel las variables `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `JWT_EXPIRATION_MS`, `JWT_ALLOW_EPHEMERAL=false`, `CORS_ORIGINS`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `JPA_DDL_AUTO` y `PORT` (Render proporciona el puerto).
3. `JWT_SECRET` debe ser aleatorio y de al menos 32 bytes; no lo guardes en el repositorio. `ADMIN_EMAIL` y `ADMIN_PASSWORD` deben configurarse juntos. Establece `JPA_DDL_AUTO=update` solo para inicializar/actualizar el esquema de forma no destructiva; para una política más estricta hacen falta migraciones controladas antes de `validate`.
4. Tras obtener la URL real del backend, verifica `/swagger-ui.html` y `/v3/api-docs`. No publiques las URLs reales ni credenciales en commits.

## Frontend en Netlify

1. Conecta el repositorio; `netlify.toml` define `frontend` como base, `npm run build`, `dist/frontend/browser` y Node 24.
2. En la configuración del sitio establece `FITBOOK_API_URL` con la URL real del backend terminada en `/api` (sin URL de ejemplo). El prebuild valida el valor y genera `frontend/public/runtime-config.js`; si se omite, el build usa `/api` para despliegues con proxy same-origin.
3. Configura `CORS_ORIGINS` en Render con el origen real de Netlify, sin ruta y separado por comas si hay más de un origen permitido. Redeploya backend y frontend tras cambiar configuración.
4. El fallback SPA conserva las rutas internas al recargar la página. `angular.json` reemplaza `environment.ts` por `environment.production.ts` y este lee la URL runtime.

## Ejecución local y comprobación

```powershell
cd backend
.\mvnw.cmd test
.\mvnw.cmd spring-boot:run

cd ..\frontend
npm ci
npm start
```

La versión local disponible fue Node `v24.22.0`; el build Angular existente compila en Node 24. Mantén Node 24 configurado en Netlify y revisa las notas de compatibilidad de Angular si se cambia la versión principal.

Antes de habilitar tráfico, comprueba: Swagger y autenticación JWT; acceso ADMIN/CLIENTE; creación de servicio; reservas duplicadas y aforo; cancelación y liberación de cupo; errores CORS; configuración de ruta API en el build final; y que el `JPA_DDL_AUTO` elegido corresponde al estado real de la base.
