# Diseño funcional y técnico: inicialización de la aplicación web tras el login

**Proyecto:** Satispadel  
**Componente:** Aplicación web frontend  
**Tecnología:** React + TypeScript  
**Especificación API:** `satispadel.openapi.yaml` — Satispadel Match API, versión 1.0.0  
**Alcance:** Comportamiento de la aplicación inmediatamente después de completar correctamente el inicio de sesión.

---

## 1. Objetivo

Definir el comportamiento de la aplicación web desarrollada en React con TypeScript después de que un usuario haya iniciado sesión correctamente.

Al acceder a la aplicación autenticada, el frontend deberá:

1. Recuperar la información del jugador autenticado mediante `GET /api/players/me`.
2. Recuperar los partidos futuros del club mediante `GET /api/matches`.
3. Enviar el instante actual como filtro `from`.
4. Solicitar ordenación por fecha y hora de celebración, ascendente.
5. Mostrar todos los partidos futuros excepto los que tengan estado `CANCELLED`.
6. Mantener el access token exclusivamente en memoria.
7. Gestionar los estados de carga, los errores de comunicación y la información obtenida.

Las dos peticiones son independientes y podrán ejecutarse en paralelo.

## 2. Alcance

### 2.1. Incluido

- Inicialización de la aplicación tras un login correcto.
- Gestión del access token en memoria.
- Recuperación del perfil del jugador autenticado.
- Recuperación de los partidos futuros del club.
- Filtrado de partidos por fecha y estado.
- Ordenación ascendente por fecha y hora en el backend.
- La composición visual responsive de la pantalla de inicio descrita en `src/App.tsx`.
- Presentación de la información en la pantalla de inicio.
- Gestión de estados de carga y error.
- Uso del token JWT para autenticar las peticiones.

### 2.2. Fuera de alcance

No se especifica en este documento:

- La implementación del formulario de login.
- La creación, modificación o eliminación de partidos.
- La inscripción o desinscripción de jugadores.
- La confirmación de partidos.
- La gestión administrativa de jugadores o partidos.

## 3. Referencias al contrato OpenAPI

La implementación deberá respetar los contratos definidos en la nueva especificación adjunta.

### 3.1. Recuperación del jugador autenticado

**Endpoint:** `GET /api/players/me`

El endpoint devuelve exclusivamente la información del jugador autenticado. La identidad del jugador se obtiene del token de acceso, por lo que el frontend no debe enviar un identificador de jugador para seleccionar el perfil.

Respuesta satisfactoria: `200 OK`.

El objeto `Player` contiene los siguientes atributos:

| Campo | Tipo | Obligatorio |
|---|---|---|
| `playerId` | string | Sí |
| `name` | string | Sí |
| `surname` | string | Sí |
| `nickname` | string | No |
| `position` | enum | No |
| `email` | string | Sí |
| `phone` | string | Sí |
| `active` | boolean | Sí |
| `isAdmin` | boolean | Sí |
| `createdAt` | date-time | Sí |
| `updatedAt` | date-time | Sí |

El objeto `PlayerPosition` es un enum con los valores: `LEFT`, `RIGHT`

La especificación indica que no se devuelven contraseñas ni hashes de contraseñas.

La operación contempla una respuesta `401 Unauthorized` cuando la autenticación no es válida.

### 3.2. Recuperación de partidos

**Endpoint:** `GET /api/matches`

La nueva especificación permite consultar todos los partidos, filtrar por intervalo de fecha y hora y ordenar por fecha y hora de celebración.

Parámetros disponibles:

| Parámetro | Tipo | Descripción |
|---|---|---|
| `from` | date-time | Fecha y hora inicial del intervalo |
| `to` | date-time | Fecha y hora final del intervalo |
| `sortBy` | string | Campo de ordenación: `dateTime` |
| `sortOrder` | string | Dirección de ordenación: `asc` o `desc` |

Los parámetros de fecha y hora utilizan formato ISO-8601 con offset. Cuando se proporcionan `from` y `to`, el valor de `to` debe ser posterior a `from`.

La especificación define `dateTime` como criterio de ordenación predeterminado y `asc` como dirección de ordenación predeterminada. No obstante, el frontend enviará ambos parámetros explícitamente para dejar claro el comportamiento solicitado.

La respuesta satisfactoria es `200 OK` y contiene un objeto `MatchListResponse` con una propiedad `items` que contiene los partidos.

Los atributos relevantes de cada partido son:

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | string | Identificador único del partido |
| `dateTime` | date-time | Fecha y hora del partido |
| `status` | enum | Estado del partido |
| `players` | array | Jugadores inscritos |
| `place` | string o null | Lugar del partido |

Estados contemplados en el contrato:

- `OPEN`
- `COMPLETED`
- `CONFIRMED`
- `CANCELLED`

**Limitación del contrato:** `GET /api/matches` no dispone de un parámetro para filtrar por estado. Por tanto, el frontend deberá excluir los partidos cancelados después de recibir la respuesta.

## 4. Flujo funcional tras el login

### 4.1. Condición de entrada

El flujo comienza cuando el proceso de autenticación ha finalizado correctamente y el frontend dispone de un access token válido.

El token se guardará exclusivamente en memoria. No se persistirá en `localStorage`, `sessionStorage` ni en otro almacenamiento persistente del navegador.

### 4.2. Secuencia de inicialización

1. El usuario completa el login correctamente.
2. El frontend recibe el resultado de autenticación.
3. El frontend almacena el access token en memoria.
4. Se inicializa el contexto de usuario autenticado.
5. Se ejecutan en paralelo las siguientes peticiones:
   - `GET /api/players/me`
   - `GET /api/matches?from={fechaHoraActual}&sortBy=dateTime&sortOrder=asc`
6. Se procesa la respuesta del perfil.
7. Se procesan los partidos recibidos:
   - Se descartan los partidos cuya fecha y hora no sean estrictamente posteriores al instante de referencia.
   - Se descartan los partidos cuyo estado sea `CANCELLED`.
   - Se conserva el orden cronológico ascendente devuelto por el backend.
8. Se actualiza el estado de la aplicación.
9. Se muestra la pantalla de inicio con la información disponible.

### 4.3. Diagrama de secuencia

```mermaid
sequenceDiagram
    actor Usuario
    participant React
    participant API

    Usuario->>React: Login correcto
    React->>React: Guardar access token en memoria

    par Recuperación del perfil
        React->>API: GET /api/players/me
        API-->>React: 200 Player
    and Recuperación de partidos
        React->>API: GET /api/matches?from=now&sortBy=dateTime&sortOrder=asc
        API-->>React: 200 MatchListResponse
    end

    React->>React: Excluir partidos CANCELLED
    React->>React: Validar dateTime > instante de referencia
    React->>React: Actualizar estado de la aplicación

    React-->>Usuario: Mostrar pantalla de inicio
```

## 5. Especificación de las llamadas HTTP

### 5.1. Petición del perfil

```http
GET /api/players/me HTTP/1.1
Host: api.example.com
Authorization: Bearer <access_token>
Accept: application/json
```

**Respuesta esperada:**

- `200 OK`: perfil del jugador autenticado.
- `401 Unauthorized`: token ausente, inválido o expirado.

El frontend almacenará el perfil obtenido en el estado global o en el mecanismo de gestión de sesión que utilice la aplicación.

### 5.2. Petición de partidos futuros

La fecha y hora de referencia será el instante exacto en el que se inicia la consulta.

El frontend deberá generar un valor ISO-8601 con offset y utilizarlo en el parámetro `from`.

La petición deberá incluir expresamente los parámetros:

- `from`: instante actual.
- `sortBy=dateTime`: ordenar por fecha y hora del partido.
- `sortOrder=asc`: orden ascendente.

Ejemplo ilustrativo:

```http
GET /api/matches?from=2026-11-15T11:00:00%2B01:00&sortBy=dateTime&sortOrder=asc HTTP/1.1
Host: api.example.com
Authorization: Bearer <access_token>
Accept: application/json
```

El valor del ejemplo no deberá quedar fijo en el código: se calculará dinámicamente en cada petición.

### 5.3. Criterios de filtrado de partidos

El frontend aplicará los siguientes criterios:

**Criterio 1: fecha y hora**

Solo se mostrarán partidos cuya fecha y hora sea estrictamente posterior al instante de referencia.

```typescript
new Date(match.dateTime).getTime() > now.getTime()
```

Aunque se envíe `from` al backend, se recomienda conservar esta comprobación en el frontend para garantizar la condición estricta solicitada, sin depender de si el límite inferior del intervalo se interpreta como inclusivo o exclusivo.

**Criterio 2: estado**

Se mostrarán todos los estados salvo `CANCELLED`.

```typescript
match.status !== "CANCELLED"
```

Por tanto, se incluyen:

- `OPEN`
- `COMPLETED`
- `CONFIRMED`

Y se excluye:

- `CANCELLED`

**Criterio 3: ordenación**

El backend devolverá los partidos ordenados por `dateTime` ascendente mediante los parámetros `sortBy=dateTime` y `sortOrder=asc`.

El frontend no necesita aplicar una segunda ordenación si la respuesta respeta el contrato.

### 5.4. Función de filtrado propuesta

```typescript
function getVisibleFutureMatches(
  matches: Match[],
  now: Date = new Date()
): Match[] {
  const nowTimestamp = now.getTime();

  return matches.filter((match) => {
    const matchTimestamp = new Date(match.dateTime).getTime();

    return (
      matchTimestamp > nowTimestamp &&
      match.status !== "CANCELLED"
    );
  });
}
```

La función conserva el orden recibido del backend.

Se presupone que los valores `dateTime` recibidos cumplen el formato date-time definido en OpenAPI.

## 6. Arquitectura frontend actual

La organización del proyecto ya está definida por la capa de infraestructura, la capa de autenticación y la capa de vistas. La estructura actual refleja esa separación y debe mantenerse como referencia para cualquier ampliación de este flujo.

```text
src/
├── App.tsx
├── main.tsx
├── index.css
├── context/
│   ├── AuthProvider.tsx
│   ├── auth-context.ts
│   └── AuthProvider.test.tsx
├── features/
│   ├── auth/
│   │   └── components/
│   │       ├── login/AuthLoginForm.tsx
│   │       └── register/AuthRegisterForm.tsx
│   ├── admin/components/.gitkeep
│   └── matches/components/.gitkeep
├── infraestructure/
│   ├── api/http-client.ts
│   ├── auth/auth-service.ts
│   ├── auth/auth-token.ts
│   ├── auth/auth-definitions.ts
│   └── env.ts
├── shared/
│   ├── constants/.gitkeep
│   ├── types/.gitkeep
│   └── utils/.gitkeep
└── test/setup.ts
```

La separación actual es: `src/features` para la UI de cada funcionalidad, `src/context` para el estado de autenticación, `src/infraestructure` para llamadas HTTP y servicios, y `src/shared` para elementos reutilizables. El documento de comportamiento de login debe encajar en esta organización y no introducir una estructura alternativa incompatible con ella.

### 6.1. Tipos TypeScript

Se recomienda definir los tipos que representan las respuestas de la API.

`types/player.ts`

```typescript
export interface Player {
  playerId: string;
  name: string;
  surname: string;
  nickname?: string;
  position: "LEFT" | "RIGHT" | null;
  email: string;
  phone: string;
  active: boolean;
  isAdmin: boolean;
  createdAt: string;
  updatedAt: string;
}
```

`types/match.ts`

```typescript
export type MatchStatus =
  | "OPEN"
  | "COMPLETED"
  | "CONFIRMED"
  | "CANCELLED";

export type PlayerConfirmation =
  | "PENDING"
  | "CONFIRMED"
  | "DECLINED"
  | null;

export interface MatchPlayer {
  id: string;
  name: string;
  slot: number;
  confirmation: PlayerConfirmation;
}

export interface Match {
  id: string;
  dateTime: string;
  status: MatchStatus;
  players: MatchPlayer[];
  place?: string | null;
}

export interface MatchListResponse {
  items: Match[];
}
```

Los tipos reflejan los campos descritos en el contrato. Los valores `dateTime`, `createdAt` y `updatedAt` se representan como `string` porque JSON no dispone de un tipo Date nativo.

### 6.2. Gestión del token en memoria

El access token se conserva en memoria durante la sesión de la aplicación.

El proyecto actual concentra esta lógica en `src/context/AuthProvider.tsx` y `src/infraestructure/auth/auth-token.ts`. La interfaz del contexto ya expone el estado de sesión del usuario y la operación de login, sin almacenar el token en almacenamiento persistente.

Ejemplo orientativo, alineado con la implementación real:

```typescript
export interface AuthContextValue {
  isInitializing: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
}
```

El token:

- Se establece después de un login correcto mediante `setAccessToken(...)`.
- Se añade automáticamente al cliente HTTP mediante el interceptor de `src/infraestructure/api/http-client.ts`.
- Se renueva con el flujo de refresh definido en `src/infraestructure/auth/auth-service.ts`.
- Se elimina del estado de la aplicación cuando la sesión no puede restaurarse o al cerrar la autenticación.
- No se persiste en `localStorage`, `sessionStorage` ni en ningún almacenamiento del navegador.

**Consecuencia funcional:** al recargar completamente la página, el estado en memoria desaparece. Si la sesión debe recuperarse, la aplicación usa la renovación con cookie HttpOnly; el access token no se guarda de forma persistente.

### 6.3. Cliente HTTP

El proyecto ya dispone de un cliente HTTP compartido en `src/infraestructure/api/http-client.ts` que:

- Configura la URL base calculada desde `src/infraestructure/env.ts`.
- Mantiene `withCredentials: true` para permitir la cookie de refresh.
- Añade el header `Authorization` solo a las peticiones protegidas.
- Excluye explícitamente las rutas públicas `/auth/login` y `/auth/refresh` del uso del bearer token.
- Centraliza la lógica de autenticación para toda la aplicación.

Ejemplo basado en la implementación real:

```typescript
import axios from 'axios'
import { getAuthorizationHeader } from '../auth/auth-token'
import { API_BASE_URL } from '../env'

const PUBLIC_AUTH_PATHS = new Set(['/auth/login', '/auth/refresh'])

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
})

apiClient.interceptors.request.use((config) => {
  const requestPath = config.url?.split('?')[0]

  if (requestPath && PUBLIC_AUTH_PATHS.has(requestPath)) {
    config.headers.delete('Authorization')
    return config
  }

  const authorizationHeader = getAuthorizationHeader()
  if (authorizationHeader) {
    config.headers.set('Authorization', authorizationHeader)
  }

  return config
})
```

La incorporación del token no se hace leyendo almacenamiento web; se realiza desde la capa de infraestructura y el contexto de autenticación.

### 6.4. Servicios y flujo de inicialización

La capa de autenticación ya está organizada en `src/infraestructure/auth/` y no se modela como `playersApi.ts` o `matchesApi.ts` en este repositorio. En esta base, la lógica concreta del login y la renovación de sesión vive en:

- `src/infraestructure/auth/auth-service.ts`
- `src/infraestructure/auth/auth-token.ts`
- `src/infraestructure/auth/auth-definitions.ts`

El comportamiento del login exitoso debe integrarse con `AuthProvider` y con el flujo de `App.tsx`:

- `App.tsx` espera a que termine la inicialización de sesión.
- `AuthProvider` restaura la sesión al arrancar usando `refreshToken()`.
- `login()` del contexto establece el token en memoria y marca el usuario autenticado.
- La UI de componentes auth (`src/features/auth/...`) representa la pantalla de login/registro y delega la acción del usuario al contexto.

Esto hace que el flujo de inicialización tras login encaje con la organización actual del proyecto y no requiera una capa de API separada no existente aún en la estructura real.

## 7. Gestión del estado de React

La pantalla de inicio necesita gestionar de forma independiente el estado del perfil y el de los partidos.

Se recomienda una estructura equivalente a:

```typescript
interface HomeDataState {
  player: {
    data: Player | null;
    loading: boolean;
    error: string | null;
  };
  matches: {
    data: Match[];
    loading: boolean;
    error: string | null;
  };
}
```

La independencia de ambos estados permite que un error en la consulta de partidos no impida necesariamente mostrar el perfil del jugador, y viceversa.

### 7.1. Estado del perfil

| Estado | Comportamiento |
|---|---|
| Loading | Mostrar indicador de carga del perfil |
| Success | Mostrar información del jugador |
| Error | Mostrar error y permitir reintentar |

### 7.2. Estado de partidos

| Estado | Comportamiento |
|---|---|
| Loading | Mostrar indicador o skeleton de carga |
| Success con resultados | Mostrar listado de partidos |
| Success sin resultados | Mostrar estado vacío |
| Error | Mostrar mensaje de error y opción de reintento |

### 7.3. Estado vacío

Cuando la consulta se complete correctamente, pero ningún partido cumpla los criterios de fecha y estado, la pantalla deberá mostrar un estado vacío.

Texto orientativo:

> No hay partidos disponibles próximamente.

Este texto es una propuesta de interfaz, no un mensaje definido por la API.

## 8. Comportamiento de la pantalla de inicio

Una vez recuperada la información, se mostrará la pantalla de inicio autenticada. Su composición visual de referencia es la implementada en `src/App.tsx`, con estilos en `src/index.css`. El diseño visual se considera definido; esta sección concreta las áreas que deben conservarse al conectar la pantalla con datos reales.

### 8.1. Composición visual de referencia

En escritorio, la pantalla se organiza en una barra lateral y un área principal:

- La barra lateral contiene la marca Satispadel, el club activo, la navegación principal (`Inicio`, `Mis partidos` y `Mi perfil`) y accesos inferiores a configuración, ayuda y el jugador.
- La barra superior del área principal contiene el menú móvil, la ruta de navegación, los accesos visuales al tema y las notificaciones, además del acceso al perfil.
- La cabecera de contenido presenta la fecha, el saludo «¡Vamos a jugar!», el texto introductorio y el acceso de ayuda.
- El bloque de disponibilidad incluye el título «Encuentra un partido», el acceso a filtros y un selector horizontal de fechas.
- La sección «Partidos disponibles» presenta partidos en tarjetas con hora, estado, ubicación, plazas/jugadores y una acción visual. Incluye además una tarjeta para crear un partido.
- Al final se muestran tarjetas de resumen para la actividad del jugador y su próximo partido.

En móvil, la navegación principal se presenta en una barra inferior y la barra lateral se oculta tras el menú móvil. El contenido y las tarjetas se reorganizan en una sola columna; deben conservarse las mismas áreas y jerarquía visual de la versión de escritorio.

Los valores literales actuales de `App.tsx` (fecha, nombre, iniciales, partidos, contadores y resúmenes) son datos de demostración, no contenido requerido ni valores predeterminados. Al conectar la API, deben sustituirse por datos reales cuando el contrato los proporcione; no se deben inventar datos para rellenar el diseño. Las acciones «Apuntarme», «Crear partido», los filtros y el selector de fechas forman parte de la presentación actual, pero su comportamiento funcional no queda definido por este documento salvo por los criterios de consulta de partidos indicados más adelante.

### 8.2. Información del jugador

La pantalla puede utilizar la información obtenida mediante `GET /api/players/me` para identificar al jugador en las áreas de perfil (por ejemplo, nombre e iniciales en el avatar).

Como mínimo, el frontend tendrá disponible:

- Nombre.
- Email.
- Teléfono.
- Identificador de jugador.
- Estado activo.
- Indicador de administrador.

Solo se mostrarán atributos y resúmenes que puedan derivarse de los datos disponibles. La tarjeta visual «Tu actividad» no debe mostrar contadores inventados; si no existe información suficiente en el contrato para calcularla, se omitirá su dato o se mantendrá un estado sin datos conforme al diseño, sin simular actividad.

El atributo `isAdmin` permitirá conocer si el jugador tiene rol administrativo. No se deberán inferir permisos adicionales que no estén contemplados en el contrato.

### 8.3. Listado de partidos

Se mostrarán todos los partidos que cumplan simultáneamente:

- Su `dateTime` sea posterior al instante actual.
- Su `status` sea diferente de `CANCELLED`.

Por tanto, se mostrarán partidos en estado `OPEN`, `COMPLETED` y `CONFIRMED`.

Los partidos llegarán ordenados por `dateTime` ascendente desde el backend.

Cada partido contiene, según el contrato:

- Identificador.
- Fecha y hora.
- Estado.
- Jugadores inscritos.
- Lugar, que puede ser nulo.

Estos datos alimentarán las tarjetas de partido de la composición visual definida anteriormente. Si el contrato no proporciona información necesaria para un elemento visual (por ejemplo, nombres o avatares de participantes), no se deben sustituir por datos ficticios. La acción visible de inscripción y la creación de partidos siguen fuera del alcance funcional de este documento.

## 9. Gestión de errores y autenticación

### 9.1. Error 401 Unauthorized

Ambos endpoints están protegidos mediante Bearer JWT.

Si se recibe un `401 Unauthorized`, el frontend deberá considerar que la petición no ha podido autenticarse.

La especificación contempla un endpoint de renovación de sesión:

`POST /api/auth/refresh`

El refresh token se gestiona mediante una cookie `HttpOnly`, `Secure` y `SameSite=Strict`, con rotación de tokens.

Se recomienda que el cliente HTTP implemente una estrategia centralizada de renovación cuando corresponda. Si la renovación no permite recuperar una sesión válida, deberá cerrarse la sesión local y redirigir al usuario al login.

El frontend no debe intentar leer directamente la cookie HttpOnly ni enviar manualmente su contenido.

### 9.2. Error en la consulta del perfil

Si falla `GET /api/players/me`:

- No se dispondrá de la información necesaria del jugador autenticado.
- Se deberá informar del error.
- Se ofrecerá una opción de reintento.
- Si el error es `401`, se aplicará el tratamiento de autenticación descrito anteriormente.

### 9.3. Error en la consulta de partidos

Si falla `GET /api/matches`:

- Se podrá mostrar el perfil si su consulta ha finalizado correctamente.
- El bloque de partidos mostrará el estado de error.
- Se ofrecerá una opción para volver a consultar los partidos.

Se recomienda evitar que el fallo de una de las dos peticiones elimine los datos obtenidos correctamente por la otra.

## 10. Consideraciones de seguridad

La autenticación definida por OpenAPI utiliza JWT Bearer.

El servidor verifica:

- Firma HS256.
- Emisor.
- Audiencia.
- Expiración.
- Presencia del claim `sub`.

El frontend deberá:

1. Añadir el access token en el header Bearer de las llamadas protegidas.
2. Mantener el access token exclusivamente en memoria.
3. No incluir credenciales ni tokens en logs.
4. No exponer el refresh token a JavaScript.
5. Centralizar el tratamiento de respuestas `401`.
6. Eliminar el token del estado en memoria al cerrar sesión.
7. No persistir el token en `localStorage` ni `sessionStorage`.

La renovación de sesión utilizará el mecanismo de cookie HttpOnly definido por el contrato.

## 11. Consideraciones del contrato API

| Aspecto | Situación en OpenAPI | Tratamiento |
|---|---|---|
| Filtrado por fecha | `GET /api/matches` admite `from` y `to` | Enviar `from` con el instante actual |
| Filtrado por estado | No existe parámetro `status` en este endpoint | Excluir `CANCELLED` en React |
| Campo de ordenación | `sortBy` admite `dateTime` | Enviar `sortBy=dateTime` |
| Dirección de ordenación | `sortOrder` admite `asc` y `desc` | Enviar `sortOrder=asc` |
| Ordenación cronológica | Soportada por backend | No ordenar de nuevo en React |
| Identidad del jugador | Se obtiene del JWT | No enviar `playerId` |
| Autenticación | Bearer JWT | Añadir Authorization a ambas llamadas |
| Almacenamiento del access token | No especificado por OpenAPI | Mantenerlo en memoria por decisión de diseño |
| Refresh token | Cookie HttpOnly, Secure y SameSite=Strict | Utilizar el mecanismo de renovación definido por la API |

Existe otro endpoint, `GET /api/players/matches`, que devuelve los partidos futuros del jugador autenticado. Sin embargo, no debe sustituir a `GET /api/matches` en este requisito, porque el objetivo es mostrar los partidos del club y no exclusivamente los partidos en los que ya está inscrito el usuario.

## 12. Criterios de aceptación

**CA-01. Inicio de la inicialización**

Dado un usuario que ha completado correctamente el login, cuando accede a la zona autenticada, entonces el frontend inicia la carga de su perfil y de los partidos.

**CA-02. Consulta del perfil**

El frontend realiza una petición `GET /api/players/me` utilizando el access token.

**CA-03. Identidad del jugador**

El frontend utiliza la identidad devuelta por la API y no envía un identificador de jugador para seleccionar el perfil.

**CA-04. Consulta de partidos**

El frontend realiza una petición `GET /api/matches` incluyendo el parámetro `from` con el instante actual en formato ISO-8601 con offset.

**CA-05. Ordenación por fecha de juego**

La petición incluye `sortBy=dateTime`.

**CA-06. Ordenación ascendente**

La petición incluye `sortOrder=asc`.

**CA-07. Exclusión de partidos pasados**

Un partido cuya fecha y hora sea igual o anterior al instante de referencia no se muestra.

**CA-08. Inclusión de partidos futuros**

Un partido cuya fecha y hora sea estrictamente posterior al instante de referencia puede mostrarse si cumple el resto de criterios.

**CA-09. Filtrado por estado**

Se muestran los partidos `OPEN`, `COMPLETED` y `CONFIRMED`.

No se muestran los partidos `CANCELLED`.

**CA-10. Ordenación cronológica**

Los partidos aparecen en la pantalla de inicio ordenados por fecha y hora ascendente, conforme al orden devuelto por el backend.

**CA-11. Estado vacío**

Si no hay partidos que cumplan los criterios, se muestra un estado vacío y no un error.

**CA-12. Gestión independiente de errores**

Un error en la carga de partidos no debe impedir mostrar un perfil que ya se haya recuperado correctamente.

**CA-13. Autenticación**

Las peticiones incluyen el header Bearer y los errores `401` se gestionan de manera centralizada.

**CA-14. Almacenamiento del token**

El access token se mantiene en memoria y no se persiste en almacenamiento web.

**CA-15. Conservación de la composición visual**

La pantalla autenticada conserva la jerarquía y las áreas descritas en la sección 8.1, adaptando su distribución a escritorio y móvil.

**CA-16. Uso de datos reales**

Los valores de demostración que aparecen actualmente en `src/App.tsx` no se presentan como información real del jugador ni del club. Los datos visibles se obtienen del contrato API; si no están disponibles, no se inventan.

## 13. Pruebas funcionales recomendadas

Tomando como referencia un instante de consulta de las 11:00:

| Partido | Fecha/hora | Estado | ¿Se muestra? |
|---|---|---|---|
| Partido A | Hoy 10:00 | OPEN | No |
| Partido B | Hoy 11:00 | OPEN | No |
| Partido C | Hoy 18:00 | OPEN | Sí |
| Partido D | Mañana 18:00 | OPEN | Sí |
| Partido E | Mañana 18:00 | COMPLETED | Sí |
| Partido F | Mañana 18:00 | CONFIRMED | Sí |
| Partido G | Mañana 18:00 | CANCELLED | No |

Además, se recomienda probar:

- Respuesta `200` en ambos endpoints.
- Respuesta `401` en cada endpoint.
- Error de red en la consulta de perfil.
- Error de red en la consulta de partidos.
- Respuesta con `items: []`.
- Respuesta con partidos en diferentes offsets horarios.
- Partido cuya fecha y hora coincidan exactamente con el instante de referencia.
- Comprobación de que `from` se calcula dinámicamente.
- Comprobación de que `sortBy=dateTime` se envía en la petición.
- Comprobación de que `sortOrder=asc` se envía en la petición.
- Comprobación de que el access token no aparece en `localStorage` ni `sessionStorage`.
- Pérdida del estado en memoria tras una recarga y recuperación de sesión mediante el mecanismo de refresh, si se implementa.

## 14. Resumen de decisiones de diseño

1. Tras el login correcto, se lanzan en paralelo las consultas del perfil y de los partidos.
2. El perfil se recupera mediante `GET /api/players/me`.
3. Los partidos se recuperan mediante `GET /api/matches`.
4. Se utiliza `from` con el instante actual.
5. Se envía `sortBy=dateTime`.
6. Se envía `sortOrder=asc`.
7. Se aplica en React un filtro estricto `dateTime > now`.
8. Se excluyen únicamente los partidos cuyo estado sea `CANCELLED`.
9. El backend devuelve los partidos ordenados cronológicamente; React conserva ese orden.
10. Se gestionan independientemente los estados de carga y error del perfil y del listado.
11. Se utiliza Bearer JWT para las llamadas protegidas.
12. El access token se conserva exclusivamente en memoria.
13. No se incorporan parámetros ni comportamientos que no estén definidos en el contrato API.

---

**Fin del documento.**