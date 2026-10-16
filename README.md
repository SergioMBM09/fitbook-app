# FitBook

Aplicación full-stack para autenticación y gestión de usuarios de FitBook.

## Arquitectura

- `backend/`: API REST Spring Boot 3.2.5, Java 17, Spring MVC, Spring Security, JWT, Spring Data JPA y MySQL.
- `frontend/`: Angular standalone application.
- Capas del backend: controller, service, repository, model/entity, DTO y security.

## Configuración

No se almacenan credenciales en el repositorio. Configura estas variables antes de iniciar el backend:

```text
DB_URL=jdbc:mysql://localhost:3306/fitbook_db?useSSL=false&serverTimezone=UTC
DB_USERNAME=fitbook
DB_PASSWORD=********
JWT_SECRET=********
```

En IntelliJ IDEA se configuran en **Run/Debug Configurations → Environment variables**.
Para desarrollo local puedes usar `backend/.env.example` como plantilla; define esos
valores en la configuración de ejecución de IntelliJ o en un `.env` local (excluido de Git).
Si `JWT_SECRET` se omite, el backend genera una clave efímera en memoria y las sesiones
JWT dejan de ser válidas al reiniciar. En entornos compartidos o productivos debe definirse
una clave estable de al menos 32 bytes.

La base de datos y sus tablas deben existir previamente. El backend no usa `create` ni `create-drop`.

## Ejecución en IntelliJ IDEA

1. Abre `backend/pom.xml` como proyecto Maven y selecciona JDK 17.
2. Crea una configuración Spring Boot para `com.fitbook.backend.BackendApplication`.
3. Define las variables de entorno anteriores en la configuración.
4. Ejecuta `BackendApplication`.
5. En otra terminal:

```powershell
cd frontend
npm ci
npm start
```

## Comandos

```powershell
cd backend
.\mvnw.cmd test
.\mvnw.cmd spring-boot:run

cd ..\frontend
npm run build
```

## API principal

- `POST /api/auth/register` — registra un usuario.
- `POST /api/auth/login` — autentica y devuelve el token JWT.
- `GET /api/users` — lista usuarios autenticados.
- `GET /api/users?role=ROLE_CLIENTE` — filtra usuarios mediante una consulta JPQL.
- `GET /api/users/{id}` — consulta un usuario.
- `PUT /api/users/{id}` — actualiza datos no sensibles.
- `DELETE /api/users/{id}` — elimina un usuario autorizado.

El registro devuelve `201 Created`; los errores de validación devuelven `400`, los
recursos inexistentes `404`, los conflictos de email `409` y las rutas protegidas
sin token `401/403`. La evidencia reproducible consiste en los resultados de
`mvnw test`, las respuestas HTTP de estos endpoints y los logs de arranque.

Swagger queda disponible en `/swagger-ui.html` cuando el backend está iniciado.
