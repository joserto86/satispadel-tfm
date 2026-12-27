# 0005 — Registro de cuentas (diseño)

**Estado:** Pendiente de revisión por el usuario. No implementar hasta aceptación.

## 1. Objetivo

Conectar el formulario de registro existente (`AuthRegisterForm`) con la API para que el usuario pueda solicitar una cuenta nueva mediante `POST /auth/register`. El formulario solicita nombre, apellidos, email, teléfono, contraseña y repite contraseña. El frontend valida localmente que los campos "Contraseña" y "Repetir contraseña" coinciden antes de llamar al endpoint. Tras un registro exitoso, la aplicación lleva al usuario a la pantalla de login y muestra un mensaje de confirmación indicando que debe esperar a que un administrador valide su cuenta antes de poder iniciar sesión. En caso de error, muestra el mensaje devuelto por la API.

## 2. Alcance

- **Incluido:**
  - Añadir `register` al contrato de autenticación (`auth-definitions.ts`).
  - Implementar `AuthApiService.register()` en `auth-service.ts`.
  - Añadir los campos `name` y `surname` al formulario de registro.
  - Conectar el botón "Regístrate" de `AuthRegisterForm` al servicio de autenticación.
  - Mantener el campo "Repetir contraseña" en el formulario (no se envía a la API si el contrato de OpenAPI no lo requiere; se usa solo para validación local).
  - Validar localmente que `password` y `passwordConfirmation` son idénticos antes de llamar a `/auth/register`; si no coinciden, mostrar error y no llamar al endpoint.
  - Manejar estados de carga, éxito y error en el registro.
  - Redirigir (cambiar de vista) a la pantalla de login tras el éxito y mostrar mensaje de confirmación.
  - Mostrar el mensaje de error devuelto por la API en caso de fallo.
  - Tests colocados (`*.test.tsx`) siguiendo las convenciones del repositorio.
- **Excluido:**
  - Cambios en el backend o en el contrato OpenAPI.
  - Login automático tras el registro (el usuario debe esperar validación de admin).
  - Persistencia de sesión para cuentas no validadas.

## 3. Contexto actual

- `src/features/auth/components/register/AuthRegisterForm.tsx`: componente de presentación ya creado. Su `onSubmit` solo llama a `onSuccess()` (prop recibido) sin invocar a ninguna API. Recibe `showPassword`, `onTogglePassword`, `onSuccess`, `onSwitchToLogin`. Ya contiene el campo "Repetir contraseña".
- `src/App.tsx`: renderiza `AuthRegisterForm` cuando `isRegistering` es true. Pasa `onSuccess={() => setIsRegistering(false)}` y `onSwitchToLogin={() => setIsRegistering(false)}`. No gestiona respuesta de registro ni mensajes de confirmación.
- `src/infraestructure/auth/auth-definitions.ts`: define `IAuthApiService` con `login`, `passwordReset`, `refreshToken`, `logout`. No tiene `register`.
- `src/infraestructure/auth/auth-service.ts`: implementa el servicio llamando a `apiClient` (axios con `withCredentials: true`, base URL desde `env.ts`).
- `src/context/auth-context.ts` y `AuthProvider.tsx`: exponen `login` mediante `useAuth`. `App` usa `login` directamente para el login.
- No hay React Router: la navegación entre login/registro/dashboard se gestiona con estado local en `App.tsx`.
- Tests con Vitest + jsdom, accesible queries, `userEvent`, `waitFor`; axios mockeado con `vi.mock('axios')`.

## 4. Contrato de la API

**Endpoint:** `POST /auth/register` (resuelto sobre `API_BASE_URL` + `withCredentials`, por lo que la cookie `refreshToken` se maneja automáticamente por el navegador).

**Cuerpo de la petición (`RegisterRequest`) según contrato OpenAPI:**

| Campo | Tipo | Requisito |
|-------|------|-----------|
| `name` | string | obligatorio |
| `surname` | string | obligatorio |
| `email` | string | obligatorio |
| `phone` | string | obligatorio |
| `password` | string | obligatorio |

Nota: `passwordConfirmation` no se envía a la API; se conserva únicamente en el formulario para la validación local de coincidencia de contraseñas.

**Respuesta de éxito (201):** sin cuerpo relevante (o vacío). El frontend no almacena token ni sesión; solo muestra confirmación.

**Respuesta de error (4xx/5xx):** cuerpo con campo `message` (string) que el servicio debe extraer y propagar como mensaje de error. Si no hay cuerpo con `message`, usar mensaje genérico ("No se pudo registrar la cuenta.").

## 5. Flujo funcional

### Éxito
1. Usuario rellena nombre, apellidos, email, teléfono, contraseña y repite contraseña.
2. Pulsa "Regístrate".
3. Frontend valida localmente que `password` y `passwordConfirmation` coinciden.
   - Si no coinciden: muestra error de validación en el formulario y **no** llama al endpoint.
4. Si coinciden, frontend llama a `register({ name, surname, email, phone, password })`.
5. La API responde 201.
6. Frontend cambia la vista a login (`isRegistering = false`) y muestra un mensaje de confirmación en la pantalla de login: *"Tu solicitud de registro se ha enviado correctamente. Debes esperar a que un administrador valide tu cuenta antes de poder iniciar sesión."*
7. El mensaje permanece visible hasta que el usuario interactúe con el formulario de login o cambie de vista.

### Error de validación local (contraseñas no coinciden)
1. Usuario pulsa "Regístrate" con `password` y `passwordConfirmation` distintos.
2. Frontend muestra un mensaje de error en el formulario (p. ej. "Las contraseñas no coinciden.").
3. No se invoca a `register()` ni se llama a la API.
4. El usuario permanece en la pantalla de registro.

### Error de la API
1. La API responde con error (por ejemplo email ya registrado).
2. Frontend captura el mensaje devuelto por la API.
3. Muestra el mensaje en un `<p role="alert">` dentro del formulario de registro.
4. Mantiene al usuario en la pantalla de registro para que corrija los datos.

### Error de red / inesperado
1. La petición falla sin respuesta de la API.
2. Se muestra un mensaje genérico: *"No se pudo registrar la cuenta. Inténtalo de nuevo más tarde."*
3. Se registra el error con `console.error`.

## 6. Diseño de componentes y cambios de código

### 6.1 `src/infraestructure/auth/auth-definitions.ts`
- Añadir tipo `RegisterRequest` con `name`, `surname`, `email`, `phone`, `password`.
- Añadir `register(register: RegisterRequest): Promise<void>` a `IAuthApiService`.

### 6.2 `src/infraestructure/auth/auth-service.ts`
- Añadir constante `REGISTER_ENDPOINT = "/auth/register"`.
- Implementar `register()` que llame a `apiClient.post(REGISTER_ENDPOINT, register)` y propague el mensaje de error de la API (reutilizando `getErrorMessage`).

### 6.3 `src/features/auth/components/register/AuthRegisterForm.tsx`
- Cambiar `onSubmit` para gestionar el registro con la API en lugar de llamar directamente a `onSuccess()`.
- Nuevas props:
  - `onRegister: (data: RegisterRequest) => Promise<void>` — maneja el registro.
  - `onSuccess: () => void` — se invoca tras registro exitoso (App cambiará la vista).
  - `onSwitchToLogin: () => void` — mantener.
- Estado local: `name`, `surname`, `email`, `phone`, `password`, `passwordConfirmation`, `isSubmitting`, `error`.
- Validación local antes del submit:
  - Comparar `password` y `passwordConfirmation`.
  - Si no coinciden, establecer `error` con mensaje descriptivo y no invocar `onRegister`.
- Al submit:
  - Prevenir el evento por defecto.
  - Limpiar error previo.
  - Validar coincidencia de contraseñas; si falla, mostrar error y detener.
  - Llamar a `onRegister({ name, surname, email, phone, password })`.
  - En éxito: invocar `onSuccess()`.
  - En error: mostrar mensaje en `<p role="alert">` y mantener el formulario.
- Botón "Regístrate" deshabilitado y con texto "Registrando..." mientras `isSubmitting`.

### 6.4 `src/App.tsx`
- Importar `RegisterRequest` y el servicio de autenticación (o usar `useAuth` si se expone `register`).
- Añadir estado `registerSuccessMessage: string | null` para mostrar el mensaje de confirmación en la pantalla de login.
- Al obtener éxito del registro: `setIsRegistering(false)` y `setRegisterSuccessMessage(mensaje de confirmación)`.
- Renderizar `AuthLoginForm` con el mensaje de confirmación cuando `isRegistering` es false y hay mensaje de éxito.
- `AuthLoginForm` acepta opcionalmente una prop `registerSuccessMessage: string | null` para mostrarla en un `<p role="status">` (o similar) al montar.

### 6.5 `src/features/auth/components/login/AuthLoginForm.tsx`
- Añadir prop opcional `registerSuccessMessage: string | null`.
- Cuando exista, renderizar un mensaje de confirmación (p. ej. `<p role="status" className="register-success">`) por encima del formulario de login.
- Mantener todo el comportamiento actual de login intacto.

### 6.6 Estilos (`src/index.css`)
- Añadir clases para el estado de carga del botón de registro, mensaje de error (`role="alert"`) y mensaje de confirmación en login, siguiendo la convención de estilos existente en `index.css`.

## 7. Gestión de estado y navegación

No existe React Router. La navegación es lógica mediante estado en `App.tsx`:
- `isRegistering` determina si se muestra `AuthRegisterForm` o `AuthLoginForm`.
- El "redireccionamiento" a login tras el registro consiste en establecer `isRegistering = false`.
- El mensaje de confirmación se almacena en `App` y se pasa a `AuthLoginForm`.

## 8. Manejo de errores

- Errores de API capturados con `catch (error: unknown)` y narrow a `Error` o a objeto con `response.data.message`.
- Errores de validación local (contraseñas no coinciden) gestionados con estado local `error` en `AuthRegisterForm`, sin llamar a la API.
- `console.error` para errores capturados (convención del proyecto).
- Mensajes de error mostrados en `<p role="alert">` para anunciarlos a lectores de pantalla.
- No usar `any`.

## 9. Accesibilidad

- Botón "Regístrate" con nombre accesible claro.
- Mensaje de error en `<p role="alert">` (incluido error de contraseñas no coincidentes).
- Mensaje de confirmación en zona viva (`role="status"` o `aria-live`) al cambiar a login.
- Etiquetas asociadas a inputs (`htmlFor` / `id`).
- Botón de toggle de contraseña con `aria-label`.

## 10. Plan de pruebas (TDD estricto)

Seguir la skill `strict-tdd`: RED → GREEN → TRIANGULATION → REFACTOR. No escribir código de producción antes de un test que falle.

Tests previstos (colocados como `AuthRegisterForm.test.tsx` y tests de integración en `App` si es necesario):

1. Renderiza el formulario de registro con los campos nombre, apellidos, email, teléfono, contraseña, repetir contraseña y el botón "Regístrate".
2. No llama a `onRegister` si las contraseñas no coinciden; muestra mensaje de error.
3. Llama a `onRegister` con `{ name, surname, email, phone, password }` (sin `passwordConfirmation`) cuando las contraseñas coinciden.
4. Deshabilita el botón y muestra "Registrando..." mientras la petición está en curso.
5. Al éxito de `onRegister`, invoca `onSuccess` y no muestra error.
6. Al fallo de `onRegister` con mensaje de la API, muestra el mensaje en `<p role="alert">` y no invoca `onSuccess`.
7. Al fallo sin mensaje de la API, muestra mensaje genérico.
8. No llama a `onRegister` si faltan campos requeridos (validación nativa del navegador / HTML).
9. (Integración) Tras registro exitoso, `App` cambia a vista de login y muestra el mensaje de confirmación.

Mock: `vi.mock('../../../infraestructure/api/http-client')` o mock del servicio de autenticación, siguiendo el patrón de `AuthLoginForm.test.tsx` que inyecta `onLogin` como mock.

## 11. Archivos afectados

| Archivo | Cambio |
|---------|--------|
| `src/infraestructure/auth/auth-definitions.ts` | Añadir `RegisterRequest` (con name, surname, email, phone, password) y `register` a `IAuthApiService` |
| `src/infraestructure/auth/auth-service.ts` | Implementar `register()` |
| `src/features/auth/components/register/AuthRegisterForm.tsx` | Campos name y surname, validación local de contraseñas, conectar submit a la API, estados de carga/error, nuevas props |
| `src/features/auth/components/register/AuthRegisterForm.test.tsx` | Tests nuevos (TDD) |
| `src/App.tsx` | Gestionar redirección a login y mensaje de confirmación |
| `src/features/auth/components/login/AuthLoginForm.tsx` | Aceptar y mostrar `registerSuccessMessage` |
| `src/features/auth/components/login/AuthLoginForm.test.tsx` | (Opcional) Test de mensaje de confirmación si se modifica el componente |
| `src/index.css` | Estilos del botón de registro, error y confirmación |

## 12. Criterios de aceptación

- [ ] Al pulsar "Regístrate" con contraseñas que coinciden, se invoca `POST /auth/register` con name, surname, email, teléfono y contraseña (sin enviar `passwordConfirmation`).
- [ ] Al pulsar "Regístrate" con contraseñas que no coinciden, no se llama al endpoint y se muestra un mensaje de error en el formulario.
- [ ] El campo "Repetir contraseña" permanece visible en el formulario.
- [ ] El formulario incluye campos de nombre y apellidos.
- [ ] En caso de éxito (201), la vista cambia a login y se muestra el mensaje de confirmación sobre validación de administrador.
- [ ] En caso de error de la API, se muestra el mensaje devuelto por la API en el formulario de registro.
- [ ] En caso de error de red, se muestra un mensaje genérico.
- [ ] El botón se deshabilita durante la petición.
- [ ] Todos los tests existentes de login y registro siguen pasando.
- [ ] `pnpm lint` y `pnpm build` no introducen errores nuevos.
