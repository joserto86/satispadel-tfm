# Diseño: pantalla de mis partidos inscritos

## 1. Objetivo

Permitir que el jugador autenticado consulte, desde la opción «Mis partidos» de la navegación, únicamente los partidos en los que está inscrito. Para cada partido se mostrará su información y se ofrecerán las acciones de desinscripción, confirmación y rechazo, siempre y cuando sea posible realizar dicha acción. Cuando el usuario no esté inscrito en ningún partido se mostrará un mensaje vacío indicando que no tiene partidos inscritos.

Este documento define el diseño y el plan de pruebas; no implementa la funcionalidad ni modifica el contrato OpenAPI.

## 2. Alcance

### 2.1. Incluido

- Nueva pestaña «Mis partidos» en la navegación principal (menú lateral y menú inferior móvil).
- Componente `MyMatches` que lista únicamente los partidos en los que el jugador autenticado está inscrito.
- Consulta de los partidos inscritos mediante `GET /api/players/matches`.
- Visualización de la información de cada partido (fecha y hora, estado, lugar, jugadores inscritos y confirmación del jugador autenticado).
- Acción de desinscripción (`DELETE /api/matches/{matchId}/players`) disponible solo cuando el partido no esté en estado `COMPLETED`.
- Acción de confirmar un partido, disponible solo cuando el partido esté en estado `COMPLETED` y el jugador autenticado tenga su confirmación pendiente (`PENDING` o `null`).
- Acción de rechazar un partido, disponible solo cuando el partido esté en estado `COMPLETED` y el jugador autenticado tenga su confirmación pendiente (`PENDING` o `null`).
- Mensaje de estado vacío («No tienes partidos inscritos») cuando no hay partidos inscritos.
- Estados de carga, error y reintento independientes para la consulta de mis partidos.
- Types TypeScript y servicio de infraestructura bajo `src/infraestructure/matches/`.
- Tests colocados siguiendo las convenciones del repositorio y la skill `strict-tdd`.

### 2.2. Excluido

- Creación de partidos (pertenece a la pantalla de inicio).
- Inscripción en nuevos partidos (pertenece a la pantalla de inicio y al detalle del partido).
- Modificación del OpenAPI o del symlink `satispadel.openapi.yaml`.
- Datos fuera del contrato (lugar predeterminado, nivel, duración persistida, etc.).
- Cambios en el flujo de autenticación o en el acceso al token.

## 3. Estado actual y restricciones

- `HomeDashboard` gestiona las pestañas `Inicio`, `Mis partidos` y `Mi perfil` mediante `activeTab`.
- `HomeSidebar` y `HomeBottomNav` ya renderizan la opción «Mis partidos» y notifican al contenedor mediante `onSelectTab`.
- `MatchesApiService` ya implementa `leaveMatch(matchId)` (`DELETE /matches/{matchId}/players`) y `getMatch(matchId)` (`GET /matches/{matchId}`).
- No existe aún un método para consultar los partidos inscritos del jugador autenticado ni para confirmar/rechazar su asistencia.
- El tipo `Player` usa el campo `id` como identificador del jugador.
- El tipo `Match` expone `players: MatchPlayer[]` con `id` y `confirmation` de cada jugador inscrito.
- El access token se mantiene exclusivamente en memoria y se añade automáticamente a las peticiones protegidas por el interceptor de `http-client.ts`.
- Las pruebas usan Vitest + jsdom, axios mockeado, consultas accesibles, `userEvent` y `waitFor`.
- `verbatimModuleSyntax` habilitado: usar `import type` para importaciones solo de tipos.

## 4. Estructura propuesta

```text
src/
├── features/
│   └── home/
│       ├── HomeDashboard.tsx
│       ├── HomeDashboard.test.tsx
│       ├── components/
│       │   ├── HomeHeader.tsx
│       │   ├── HomeSidebar.tsx
│       │   ├── HomeBottomNav.tsx
│       │   ├── HomeMainContent.tsx
│       │   └── my-matches/
│       │       ├── MyMatches.tsx
│       │       └── MyMatches.test.tsx
│       └── components/matches/
│           ├── MatchDetailModal.tsx
│           └── MatchDetailModal.test.tsx
└── infraestructure/
    └── matches/
        ├── matches-definitions.ts
        ├── matches-service.ts
        └── matches-service.test.ts
```

No se crea un directorio de tipos o utilidades compartidas mientras no exista una necesidad concreta de reutilización entre múltiples features.

## 5. Responsabilidades y flujo

### 5.1. `App`

Sin cambios. Continúa renderizando `<HomeDashboard />` cuando la sesión está autenticada.

### 5.2. `HomeDashboard`

- Añade la pestaña `Mis partidos` al estado de navegación (`activeTab`).
- Al seleccionar «Mis partidos», renderiza `<MyMatches />` en el área de contenido y marca la opción activa en cabecera y menús.
- Al seleccionar «Inicio» o «Mi perfil», vuelve a mostrar la vista correspondiente.
- Pasa al componente `MyMatches` el jugador autenticado, los estados de carga/error y los callbacks de reintento.
- No obtiene una segunda copia de los datos del jugador al abrir Mis partidos.

### 5.3. `MyMatches`

Componente presentacional y de datos de la vista «Mis partidos». Se responsabiliza de:

- Recibir el jugador, estados de carga/error y callbacks de reintento por props.
- Solicitar los partidos inscritos mediante `MatchesApiService.getMyMatches()` al montarse (o al reintentar).

- Renderizar una tarjeta por partido inscrito con: fecha y hora, estado, lugar (`Pendiente de asignar` si es nulo), listado de jugadores y confirmación del jugador autenticado.
- Ofrecer el botón «Desinscribirme» solo cuando `match.status !== 'COMPLETED'` o `match.status !== 'CANCELLED'`.
- Ofrecer los botones «Confirmar» y «Rechazar» solo cuando `match.status === 'COMPLETED'` y el jugador autenticado tenga su confirmación pendiente (`null` o `'PENDING'`).
- Deshabilitar la acción y mostrar texto de progreso («Desinscribiéndose...», «Confirmando...» o «Rechazando...») mientras la operación está en curso.
- Tras una desinscripción exitosa, actualizar la lista local (eliminar el partido o reflejar que el usuario ya no figura).
- Tras una confirmación o rechazo exitoso, actualizar localmente el estado de confirmación del jugador en el partido.
- Mostrar mensaje vacío «No tienes partidos inscritos.» cuando la consulta termine correctamente sin partidos.
- Mostrar errores con `role="alert"` y ofrecer botón de reintento.
- Registrar errores capturados con `console.error`.

### 5.4. `MatchesApiService`

- Conservar `getFutureMatches`, `getMatch`, `createMatch`, `joinMatch`, `leaveMatch`.
- Añadir `getMyMatches(): Promise<Match[]>` que llame a `GET /api/players/matches` y devuelva los partidos del jugador autenticado.
- Añadir `confirmMatch(matchId: string): Promise<void>` que realice la petición de confirmación del jugador en el partido.
- Añadir `declineMatch(matchId: string): Promise<void>` que realice la petición de rechazo del jugador en el partido.
- No enviar `playerId` en las peticiones; el servidor determina al jugador mediante el token.
- Propagar errores HTTP sin convertirlos en respuestas exitosas.

## 6. Datos y contrato OpenAPI

### 6.1. Endpoints

| Operación | Endpoint | Método | Descripción |
|-----------|----------|--------|-------------|
| Consultar mis partidos | `/api/players/matches` | GET | Devuelve los partidos futuros en los que el jugador autenticado está inscrito. |
| Desinscribirse | `/api/matches/{matchId}/players` | DELETE | Elimina al jugador autenticado del partido si está `OPEN`. |
| Confirmar partido | `/api/matches/{matchId}/confirmation` | PATCH | Confirma la asistencia del jugador autenticado al partido. |
| Rechazar partido | `/api/matches/{matchId}/confirmation` | PATCH | Rechaza la asistencia del jugador autenticado al partido. |

### 6.2. Tipos TypeScript

El tipo `Match` existente en `src/infraestructure/matches/matches-definitions.ts` es suficiente:

```typescript
export type MatchStatus = 'OPEN' | 'COMPLETED' | 'CONFIRMED' | 'CANCELLED'

export interface MatchPlayer {
  id: string
  name: string
  slot: number
  confirmation: 'PENDING' | 'CONFIRMED' | 'DECLINED' | null
}

export interface Match {
  id: string
  dateTime: string
  status: MatchStatus
  players: MatchPlayer[]
  place?: string | null
}
```

No se añaden nuevos campos al contrato. El jugador autenticado se identifica por el token; no se envía `playerId` en las peticiones de desinscripción, confirmación ni rechazo.

### 6.3. Reglas de filtrado y visualización

- Solo se muestran partidos en los que `match.players.some(({ id }) => id === player.id)`.
- Se conservan `OPEN`, `COMPLETED`, `CANCELLED` y `CONFIRMED`.
- El botón de desinscripción se habilita solo cuando `match.status !== 'COMPLETED'`.
- Los botones «Confirmar» y «Rechazar» se habilitan solo cuando `match.status === 'COMPLETED'` y el jugador autenticado tiene su confirmación pendiente (`match.players.find(({ id }) => id === player.id)?.confirmation` es `null` o `'PENDING'`).
- Un partido en estado `CANCELLED` no se puede confirmar ni rechazar, independientemente de la confirmación del jugador.
- El orden de los partidos debe ser ascendente por fecha y hora (`match.dateTime`), mostrando primero los más próximos.

## 7. Plan de pruebas (TDD estricto)

La implementación sigue la skill `strict-tdd`: un caso funcional por ciclo RED-GREEN-REFACTOR. No se escribe código de producción antes de verificar un RED válido por comportamiento ausente. Un error de importación, compilación o configuración no cuenta como RED.

### 7.1. `matches-service.test.ts`

1. **Consulta de mis partidos:** realiza `GET /api/players/matches` y devuelve el array de partidos.
2. **Sin playerId:** no envía identificador de jugador en URL ni cuerpo.
3. **Propagación de errores:** propaga errores HTTP sin convertirlos en éxito.
4. **Desinscripción:** conserva `DELETE /api/matches/{matchId}/players`.
5. **Confirmar partido:** realiza `PATCH /api/matches/{matchId}/confirmation` sin `playerId`.
6. **Rechazar partido:** realiza `PATCH /api/matches/{matchId}/confirmation` sin `playerId`.

### 7.2. `MyMatches.test.tsx`

1. **Carga inicial:** al montarse, solicita los partidos inscritos mediante el servicio.
2. **Solo partidos inscritos:** renderiza únicamente partidos donde el jugador autenticado figura en `players`.
3. **Información del partido:** muestra fecha y hora, estado, lugar y jugadores de cada partido.
4. **Lugar nulo:** muestra texto neutral cuando `place` es nulo.
5. **Desinscripción habilitada:** muestra «Desinscribirme» cuando el partido no está completado.
6. **Desinscripción deshabilitada:** no muestra «Desinscribirme» cuando el partido está `COMPLETED`.
7. **Confirmar habilitado:** muestra «Confirmar» cuando el partido está `COMPLETED` y la confirmación del jugador es pendiente (`null` o `PENDING`).
8.  **Rechazar habilitado:** muestra «Rechazar» cuando el partido está `COMPLETED` y la confirmación del jugador es pendiente (`null` o `PENDING`).
9.  **Confirmar/rechazar deshabilitados:** no muestra «Confirmar» ni «Rechazar» cuando el partido no está `COMPLETED` o el jugador ya confirmó o declinó.
10. **Acción en curso:** deshabilita el botón y muestra texto de progreso durante la operación («Desinscribiéndose...», «Confirmando...», «Rechazando...»).
11. **Éxito de desinscripción:** tras respuesta satisfactoria, elimina el partido de la lista visible.
12. **Éxito de confirmación:** tras respuesta satisfactoria, actualiza la confirmación del jugador a `CONFIRMED` en el partido visible.
13. **Éxito de rechazo:** tras respuesta satisfactoria, actualiza la confirmación del jugador a `DECLINED` en el partido visible.
14. **Estado vacío:** cuando la consulta termina sin partidos, muestra «No tienes partidos inscritos.» y no un error.
15. **Error y reintento:** muestra el error y, al activar «Reintentar mis partidos», llama una vez al callback de reintento.
16. **Carga:** muestra estado de carga mientras la consulta está pendiente.
17. **Independencia del error:** un error en mis partidos no oculta los datos ya cargados de otras vistas (verificado en `HomeDashboard`).

### 7.3. `HomeDashboard.test.tsx` (integración)

1. **Selección desde menú:** al activar «Mis partidos» en menú lateral o inferior, muestra `MyMatches` y refleja la pestaña activa.
2. **Datos sin duplicado:** presenta los partidos obtenidos por la consulta de mis partidos sin solicitud duplicada.
3. **Vista activa:** conecta selección de pestaña con los componentes correspondientes.

## 8. Secuencia TDD y validación prevista

1. Ejecutar primero los tests existentes de la feature `home` y del servicio de partidos para registrar la línea base.
2. Empezar por un único test del servicio (`getMyMatches`). Ejecutarlo y verificar un fallo funcional antes de cambiar producción.
3. Implementar el método mínimo en `MatchesApiService`; ejecutar el test dirigido para confirmar GREEN.
4. Añadir un único test de `MyMatches` (por ejemplo, «solo partidos inscritos»), verificar RED, implementar el componente y confirmar GREEN.
5. Repetir el ciclo de un test cada vez para información, desinscripción, confirmación, rechazo, estado vacío, carga, error y reintento.
6. Conectar la pestaña «Mis partidos» en `HomeDashboard` y verificar la integración.
7. Tras completar los ciclos, refactorizar sin cambiar el comportamiento y ejecutar los tests dirigidos, `pnpm test:run`, `pnpm lint` y `pnpm build`.

Comandos de validación previstos:

```bash
pnpm vitest run src/infraestructure/matches/matches-service.test.ts
pnpm vitest run src/features/home/components/my-matches/MyMatches.test.tsx
pnpm vitest run src/features/home/HomeDashboard.test.tsx
pnpm test:run
pnpm lint
pnpm build
```

Durante el ciclo TDD se ejecutará únicamente el test dirigido que corresponda; los comandos globales se reservarán para la fase de refactor/validación final.

## 9. Fuera de alcance y dependencias

- No se modifica OpenAPI ni el symlink al backend desde el frontend.
- La foto de perfil, ciudad, nivel, duración persistida y datos fuera de contrato no se introducen.
- La inscripción en partidos desde «Mis partidos» queda fuera de alcance; solo se permite desinscripción, confirmación y rechazo.
- La correspondencia exacta entre estados de partido y comportamiento de desinscripción, confirmación y rechazo se rige por el contrato backend; el frontend habilita las acciones según las reglas de la sección 6.3 y el backend rechaza operaciones no permitidas.
- El endpoint y el cuerpo exactos para confirmar y rechazar un partido (`PATCH /api/matches/{matchId}/confirmation`) deben confirmarse con el backend antes de la implementación.
- Mantener en producción datos de demostración como si fueran los datos del usuario autenticado.
