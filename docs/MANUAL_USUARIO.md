# Manual de usuario

FitBook conserva el seguimiento personal de rutinas y ejercicios e incorpora un catálogo de actividades deportivas con reservas.

## Cliente

### Registro e inicio de sesión

1. Abre la portada y selecciona **Regístrate** o entra directamente a `/register`.
2. Completa nombre, correo y contraseña con las validaciones visibles.
3. Inicia sesión en `/login`. El backend crea cuentas públicas con rol `ROLE_CLIENTE`.

### Rutinas, ejercicios y perfil

- En **Resumen** puedes consultar el recuento de rutinas, ejercicios, actividad reciente y las reservas asociadas a tu cuenta.
- **Rutinas** y **Ejercicios** permiten mantener tu planificación y biblioteca personal.
- **Mi perfil** permite consultar/editar datos personales y administrar la cuenta conforme a las reglas de seguridad.

### Servicios y reservas

1. Entra a **Servicios** (`/app/services`) para consultar instructor, horario, precio y cupos libres.
2. Pulsa **Reservar** y confirma. Si ya reservaste ese servicio o se completó el aforo, el sistema informa el conflicto y no crea otra reserva.
3. En **Mis reservas** (`/app/reservations`) revisa tu historial de reservas vigentes y cancela las propias. Al cancelar, el cupo vuelve a estar disponible.

## Administrador

El acceso administrativo se concede solo a cuentas con `ROLE_ADMIN`; el registro público no puede crear ese rol. Un administrador inicial opcional se crea al iniciar el backend cuando se definen `ADMIN_EMAIL` y `ADMIN_PASSWORD`.

- **Gestión de usuarios** (`/admin/users`): consulta y administra usuarios. No se permite la autoeliminación administrativa.
- **Servicios deportivos** (`/admin/services`): crea, edita y elimina actividades. La capacidad no puede quedar por debajo de las reservas existentes; servicios con reservas activas no se eliminan.
- **Reportes** (`/admin/reports`): muestra servicios, reservas, capacidad, cupos libres, ocupación global y ocupación por servicio, incluyendo los que están completos.

## Sesión y errores

Si un JWT vence, FitBook cierra la sesión y solicita iniciar sesión otra vez. Los mensajes de validación indican campos a corregir; los conflictos (`409`) suelen significar duplicado, aforo completo o una relación con reservas todavía existentes.

## Ayuda

Si la aplicación no conecta con la API, confirma que el backend y la base de datos estén activos, y revisa `DB_URL`, `CORS_ORIGINS` y `frontend/src/environments/environment.ts`. No compartas contraseñas ni tokens.
