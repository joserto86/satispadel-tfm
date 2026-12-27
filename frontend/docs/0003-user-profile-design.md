# Diseño: pantalla de perfil de usuario

## 1. Objetivo

Integrar el componente visual de perfil existente en la feature `home` y
permitir que el jugador autenticado abra su perfil desde el avatar de la
cabecera o desde las opciones «Mi perfil» de la navegación. La pantalla
mostrará y permitirá editar la información del jugador.

El diseño contempla los datos que permite actualmente la API: nombre,
apellidos, apodo, posición en pista, email y teléfono. La foto de perfil sigue
sin formar parte del contrato y requiere acordar soporte en el backend antes
de poder cargarse o guardarse. Este documento define el diseño y el plan de
pruebas; no implementa la pantalla ni modifica la especificación OpenAPI.

## 2. Estado actual y restricciones

- `HomeDashboard` carga el jugador autenticado mediante
  `PlayerApiService.getCurrentPlayer()` y conserva sus datos en estado.
- El avatar de `HomeHeader` y las opciones «Mi perfil» de los menús abren la
  pantalla de perfil; desde la navegación se puede volver a Inicio.
- El componente visual está en
  `src/features/home/components/profile/ProfileEditor.tsx`. Actualmente
  muestra y actualiza nombre, email y teléfono.
- El diseño visual del formulario está definido en `src/index.css`. Los
  nuevos campos `surname`, `nickname` y `position` del contrato todavía deben
  incorporarse a los tipos, servicios y formulario del frontend.
- El contrato actual de `GET /api/players/me` devuelve `playerId`, `name`,
  `surname`, `email`, `phone`, `active`, `isAdmin`, `createdAt`,
  `updatedAt` y `position`; `nickname` es opcional. `position` puede ser
  `left`, `right` o `null`.
- `PATCH /api/players/me` acepta `name`, `surname`, `nickname`, `position`,
  `email` y `phone`; requiere al menos una propiedad y rechaza propiedades
  adicionales. El apodo debe ser único y no vacío cuando se envía; `null`
  elimina la preferencia de posición. La identidad del jugador se obtiene del
  token, no de un identificador enviado por el cliente.
- El contrato no define foto de perfil, ciudad, fecha de nacimiento, nivel,
  mano dominante ni descripción. No se deben simular como datos persistidos
  ni incluir en la petición PATCH actual.

La especificación `satispadel.openapi.yaml` es un enlace simbólico al
repositorio backend. Cualquier ampliación contractual debe hacerse allí y
coordinarse con el backend; no se debe editar el enlace desde este frontend.

## 3. Estructura propuesta

```text
src/
├── features/
│   └── home/
│       ├── HomeDashboard.tsx
│       ├── HomeDashboard.test.tsx
│       └── components/
│           ├── HomeHeader.tsx
│           ├── HomeHeader.test.tsx
│           └── profile/
│               ├── ProfileEditor.tsx
│               └── ProfileEditor.test.tsx
└── infraestructure/
    └── player/
        ├── player-definitions.ts
        ├── player-service.ts
        └── player-service.test.ts
```

La propuesta renombra `Profile.tsx` a `ProfileEditor.tsx` para que el nombre
del archivo describa su exportación actual. Se conservará su maquetación y
estilo visual como punto de partida, eliminando valores de demostración. La
definición del tipo `Player` y los métodos de API permanecen en la
infraestructura de jugador; no se crearán abstracciones compartidas para una
sola pantalla.

## 4. Responsabilidades y flujo

### 4.1. `HomeDashboard`

- Mantiene una única vista seleccionada entre Inicio, Mis partidos y Mi
  perfil, y la comunica a la cabecera y a ambos menús.
- Al seleccionar «Mi perfil» en la cabecera, menú lateral o menú inferior,
  muestra `ProfileEditor` en el área de contenido y marca la opción activa.
- Al seleccionar «Inicio» vuelve a mostrar `HomeMainContent`. El contenido de
  «Mis partidos» se mantiene como está actualmente y queda fuera de este
  diseño.
- Reutiliza el jugador autenticado que ya carga el dashboard; el perfil no
  debe solicitar una segunda copia de esos datos al abrirse.
- Recibe el resultado de una actualización correcta y actualiza el estado del
  jugador compartido, de modo que el nombre y las iniciales de la cabecera
  sigan sincronizados.
- Mantiene estados visibles de carga, error y reintento para guardar. Los
  fallos se registran con `console.error` y no se presentan como guardados.

### 4.2. `HomeHeader`, `HomeSidebar` y `HomeBottomNav`

- El avatar de la cabecera tendrá un nombre accesible, por ejemplo
  «Abrir mi perfil», y notificará la selección mediante callback.
- Las opciones existentes «Mi perfil» de los menús seguirán notificando al
  contenedor mediante `onSelectTab`; no mantendrán una copia del estado de
  navegación.
- La vista activa tendrá una representación de tipo restringido en lugar de
  usar etiquetas arbitrarias si el contenedor necesita distinguir las vistas.

### 4.3. `ProfileEditor`

- Recibe el jugador y las acciones necesarias por props; no obtiene datos ni
  decide cómo se autentica el usuario.
- Muestra valores procedentes del jugador recibido, no valores fijos de
  ejemplo.
- Muestra y permite editar nombre, apellidos, apodo, email, teléfono y
  posición en pista; entrega solo los cambios al contenedor para su
  persistencia.
- Presenta la posición con las opciones solicitadas «Derecha» y «Revés».
  OpenAPI solo define `right`, `left` y `null`, no la correspondencia entre
  esas etiquetas y los valores serializados; confirmar esa semántica con
  backend antes de fijar la conversión.
- Distingue guardado en curso, guardado correcto y error. El estado correcto
  solo aparece tras una respuesta satisfactoria de la API.
- Conserva la jerarquía visual de tarjetas y campos del componente actual.
  Los campos sin soporte contractual se incorporan cuando el backend pueda
  leerlos y guardarlos.

### 4.4. `PlayerApiService`

- Conserva `getCurrentPlayer()` para consultar `GET /players/me`.
- Añade una operación de actualización propia para `PATCH /players/me` que
  soporte `name`, `surname`, `nickname`, `position`, `email` y `phone`.
- Tipifica la petición según `UpdateOwnPlayerRequest` y devuelve el jugador
  actualizado. No envía propiedades vacías o no modificadas si ello resultara
  en un cuerpo sin propiedades, porque el contrato lo rechaza.
- No envía `nickname` vacío; valida la unicidad mediante la respuesta del
  backend. `position: null` se usa para borrar la preferencia.
- No envía un `playerId`: el servidor determina el jugador mediante el token.

## 5. Datos y contrato OpenAPI

| Dato del formulario | Contrato actual | Diseño |
| --- | --- | --- |
| Nombre | `name` de tipo string; editable mediante PATCH | Se muestra y edita con el campo `name`. |
| Apellidos | Requerido en `Player`; string no vacío y editable mediante PATCH | Se muestra y edita como campo independiente; no se divide ni recombina con `name`. |
| Apodo | Opcional en `Player` y PATCH; cuando se proporciona debe ser único y no vacío | Se muestra y edita como campo opcional. Un conflicto de unicidad se comunica como error del servidor. |
| Email | `email` de tipo email; editable mediante PATCH | Se muestra y edita con validación de email. |
| Teléfono | `phone` de tipo string; editable mediante PATCH | Se muestra y edita. |
| Posición en pista | Requerido pero nullable en `Player`; opcional y nullable en PATCH, con enum `left` o `right`. Enviar `null` limpia la preferencia. | Mostrar las opciones «Derecha» y «Revés» solicitadas. Confirmar con backend la correspondencia exacta de cada etiqueta con `left`/`right`; admitir también la ausencia de preferencia. |
| Foto de perfil | No existe | Requiere definir representación y operación de carga/actualización en backend (por ejemplo, tipo de contenido, límites, respuesta y forma de lectura). No asumir que una URL ni una carga multipart están soportadas. |
| `playerId`, `active`, `isAdmin`, `createdAt`, `updatedAt` | Solo lectura o informativos en el esquema actual | No editables desde esta pantalla. |
| Ciudad, nacimiento, nivel, mano dominante, descripción | No existen | No incluir como datos guardables; retirar los valores de ejemplo del formulario. |

El esquema actualizado de `Player` incluye los campos anteriores y
`UpdateOwnPlayerRequest` permite actualizarlos. Aunque el API admite
`position: null` para limpiar la preferencia, `nickname` debe omitirse o ser
no vacío. La especificación sigue sin definir una foto de perfil ni una
operación para cargarla; esos detalles deben acordarse con backend antes de
diseñar su persistencia.

La implementación frontend existente puede seguir limitada a nombre, email
y teléfono hasta que se actualice para consumir los nuevos campos. El diseño
actualizado propone ampliar el formulario y los tipos/servicios cliente a los
campos ahora documentados; la foto queda pendiente de contrato.

## 6. Plan de tests

Los casos siguientes describen la cobertura objetivo, no una instrucción para
escribir todos los tests por adelantado. La implementación seguirá la skill
`strict-tdd`: un caso cada vez, comprobando RED por comportamiento ausente
antes de modificar código de producción.

### 6.1. `HomeHeader.test.tsx`

1. **Acceso al perfil:** el avatar tiene un nombre accesible y, al activarlo,
   llama una vez al callback para abrir el perfil.
2. **Datos del jugador:** el nombre/iniciales se mantienen basados en las
   props existentes.

### 6.2. `ProfileEditor.test.tsx`

1. **Renderizado desde datos:** presenta nombre, apellidos, apodo, email,
   teléfono y posición del jugador recibido, sin valores de demostración.
2. **Edición:** permite cambiar los campos editables con controles accesibles
   y validaciones nativas acordes al tipo de campo.
3. **Envío de cambios:** al guardar, comunica solo los campos editables
   soportados y los valores modificados.
4. **Cancelación:** descarta los cambios locales y recupera los valores
   recibidos.
5. **Estado de guardado:** no anuncia éxito mientras la petición está en
   curso o después de un error.
6. **Apodo opcional:** permite omitirlo; cuando se proporciona, no acepta un
   valor vacío y muestra los conflictos de unicidad devueltos por la API.
7. **Posición:** ofrece «Derecha» y «Revés», serializa solo los valores
   acordados con backend (`left`/`right`) y permite borrar la preferencia con
   `null`.
8. **Foto de perfil:** permanece fuera de la persistencia hasta que exista un
   contrato de lectura y carga aprobado.

### 6.3. `player-service.test.ts`

1. **Consulta actual:** mantiene la petición GET a `/players/me`.
2. **Actualización propia:** envía PATCH a `/players/me`, devuelve el jugador
   actualizado y no incluye un identificador de jugador en la URL o el cuerpo.
3. **Errores HTTP:** propaga los errores de la API para que la interfaz pueda
   mostrarlos; no convierte un error en una respuesta exitosa.
4. **Campos nuevos del contrato:** verifica `surname`, `nickname` y
   `position` según los esquemas actuales. No incorpora una petición de foto,
   que aún no está definida.

### 6.4. `HomeDashboard.test.tsx`

1. **Selección desde avatar:** al activar el avatar de cabecera muestra el
   perfil y refleja «Mi perfil» como seleccionado.
2. **Selección desde menús:** «Mi perfil» en menú lateral e inferior muestra
   la misma pantalla de perfil.
3. **Retorno al inicio:** al seleccionar «Inicio» vuelve al contenido
   principal.
4. **Datos ya cargados:** el perfil presenta el jugador obtenido por la carga
   inicial sin realizar una solicitud duplicada al abrirlo.
5. **Guardado:** conecta el submit del perfil con el servicio, actualiza el
   jugador compartido ante éxito y mantiene la vista con un error visible si
   la API falla.
6. **Datos de perfil ampliados:** conecta `surname`, `nickname` y `position`
   recibidos/actualizados con la vista y mantiene los errores de unicidad o
   validación visibles.

## 7. Secuencia TDD y validación prevista

1. Ejecutar primero los tests existentes de la feature `home` y del servicio
   de jugador para registrar la línea base.
2. Empezar por un único test de selección del perfil desde la cabecera.
   Ejecutarlo y verificar un fallo funcional antes de cambiar producción.
3. Implementar el callback mínimo y conectar la selección en el dashboard;
   ejecutar el test dirigido para confirmar GREEN.
4. Repetir el ciclo de un test cada vez para navegación desde menús, datos,
   actualización y estados de error.
5. Añadir tests de `surname`, `nickname` y `position` conforme al contrato
   OpenAPI actual. Mantener la foto fuera de persistencia hasta que se defina
   su contrato.
6. Tras completar los ciclos, refactorizar y validar con los tests dirigidos,
   `pnpm test:run`, `pnpm lint` y `pnpm build`.

No se debe escribir código de producción antes de verificar el primer RED
válido, ni considerar un error de importación o configuración como RED.

## 8. Fuera de alcance y dependencias

- Modificar el OpenAPI desde el frontend o cambiar el symlink al backend.
- Definir unilateralmente la forma de cargar, almacenar o servir la foto.
- Enviar valores de posición distintos de `left`, `right` o `null` al API;
  la relación de `left`/`right` con las etiquetas «Revés»/«Derecha» debe
  confirmarse con backend.
- Mantener en producción datos de demostración como si fueran los datos del
  usuario autenticado.
- Implementar ciudad, fecha de nacimiento, nivel, mano dominante o biografía
  sin soporte contractual aprobado.
- Cambiar autenticación, permisos o identidad del jugador: el backend sigue
  usando al usuario autenticado del token.

Dependencias pendientes: confirmar la correspondencia semántica entre las
opciones de UI «Derecha»/«Revés» y `position: right`/`left`; acordar con
backend el contrato de foto de perfil si se quiere incluirla en una fase
posterior.
