# Guía de despliegue

Netlify solo aloja el frontend (archivos estáticos). El backend Spring Boot se despliega en Render y la base de datos en Neon.

## 1. Base de datos (Neon)

1. Crea un proyecto en https://neon.tech y copia host, base, usuario y contraseña.
2. Arma la URL JDBC: `jdbc:postgresql://HOST/BASE?sslmode=require`.

## 2. Backend (Render)

1. En https://render.com crea un **Blueprint** desde tu repositorio (usa `render.yaml`) o un *Web Service* con runtime Docker y `Root Directory = backend`.
2. Define las variables:
   - `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`: datos del paso 1.
   - `JWT_SECRET`: texto aleatorio de 32 caracteres o más (el blueprint lo genera).
   - `ADMIN_EMAIL` y `ADMIN_PASSWORD`: tu usuario administrador.
   - `CORS_ORIGINS`: por ahora déjala como `http://localhost:4200`; se actualiza en el paso 5.
3. Despliega y espera el estado *Live*.
4. Abre `https://TU-BACKEND.onrender.com/swagger-ui.html` para confirmar que responde.

## 3. Conectar el frontend con el backend

1. Edita `frontend/src/environments/environment.prod.ts` y pon `apiUrl: 'https://TU-BACKEND.onrender.com/api'`.
2. Haz commit y push.

## 4. Frontend (Netlify)

1. En https://app.netlify.com elige **Add new site → Import an existing project** y selecciona el repositorio.
2. Netlify lee `netlify.toml` (base `frontend`, comando `npm run build`, publicación `dist/frontend/browser`). No cambies nada.
3. Pulsa **Deploy**. Al terminar obtendrás una URL como `https://fitbook.netlify.app`.

## 5. Habilitar CORS para Netlify

1. En Render, cambia `CORS_ORIGINS` a la URL de Netlify (sin `/` final). Varias URLs se separan con coma.
2. Guarda: Render reinicia el backend.

## 6. Verificación

1. Abre la URL de Netlify e inicia sesión con `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
2. Crea un servicio, reserva con una cuenta cliente y revisa `/reportes`.
3. Recarga una ruta interna (por ejemplo `/servicios`): debe cargar sin error 404.

## Notas

- En el plan gratuito de Render, el backend se duerme tras inactividad y la primera petición puede tardar cerca de un minuto. Abre el backend unos minutos antes de una sustentación.
- No subas contraseñas ni `JWT_SECRET` al repositorio: viven solo en las variables de entorno de Render.
