# Diseño: reservas e inscripción en la pantalla principal

## 1. Objetivo

Diseñar el comportamiento de la pantalla principal autenticada para que el
jugador pueda consultar, crear, acceder y abandonar partidos según los días
y horarios disponibles.

Este documento define el diseño visual, las reglas de navegación y el plan
de pruebas. No implementa la funcionalidad ni modifica la especificación
OpenAPI.

## 2. Alcance

La pantalla principal mostrará horarios por fecha y permitirá:

- Seleccionar los siguientes siete días desde la fecha actual.
- Consultar los horarios aplicables a cada día:
  - Lunes a viernes: 17:00, 18:30, 20:00 y 21:30.
  - Sábado y domingo: 09:30 y 11:00.
- En el día vigente, no mostrar horarios cuya hora ya haya pasado.
- Mostrar la información de cada partido abierto únicamente en su
  combinación exacta de fecha y horario de referencia.
- Abrir el detalle de un partido.
- Inscribirse en un partido con huecos disponibles.
- Desinscribirse si el partido sigue en estado `OPEN`.
- Crear un partido cuando no exista uno abierto en ese horario.
- Mostrar una confirmación en ventana modal tras crear un partido o inscribirse, y actualizar
  la información de partidos de la pantalla principal tras la operación.
- Consultar la información del partido en el que el jugador ya está inscrito y
  desinscribirse mientras siga en estado `OPEN`.
- Permitir crear otro partido solo después de que el partido anterior deje
  de estar en estado `OPEN`, de acuerdo con el comportamiento acordado con
  backend.

La implementación no incorporará datos ficticios, horarios adicionales,
lugares predeterminados ni nuevas ciudades fuera del contrato actual.

Las capturas aportadas se usan como referencia visual para el detalle del
partido:

- Estado abierto con 2/4 jugadores.
- Estado abierto con 3/4 jugadores y huecos disponibles.
- Acciones de inscripción y estado ya inscrito.

## 3. Estado actual y restricciones

`HomeMainContent` muestra actualmente partidos obtenidos por
`MatchesApiService.getFutureMatches()` y permite seleccionar una de las siete
fechas visibles. La pantalla muestra cada partido dentro de su franja local
correspondiente, permite abrir sus detalles, crear partidos, inscribirse y
desinscribirse de partidos `OPEN`. Tras crear o inscribirse muestra una
confirmación y actualiza la lista visible; al desinscribirse actualiza también
los partidos abiertos del horario. Los partidos no abiertos permanecen
consultables, pero no ofrecen inscripción ni desinscripción.
También permite navegar hacia adelante siete días y hacia atrás siete días hasta la fecha actual.

La pantalla se ajusta al horario de cada día: cada tarjeta corresponde a una
franja contractual y no se muestra una lista general de partidos al inicio del
día. Los partidos se muestran únicamente en la tarjeta cuya fecha y hora local
coinciden exactamente con su `dateTime`. Si el horario no tiene un partido
`OPEN`, se ofrece crear uno; los partidos `COMPLETED`, `CONFIRMED` o
`CANCELLED` pueden consultarse y no impiden crear un nuevo partido.

El contrato OpenAPI vigente ya define:

- `POST /api/matches`: crea un partido `OPEN` y inscribe automáticamente al
  jugador autenticado.
- `GET /api/matches`: lista partidos con filtros temporales.
- `GET /api/matches/{matchId}`: obtiene el detalle.
- `POST /api/matches/{matchId}/players`: inscribe al jugador autenticado.
- `DELETE /api/matches/{matchId}/players`: desinscribe al jugador autenticado
  si el partido está `OPEN`.
- Estados `OPEN`, `COMPLETED`, `CONFIRMED` y `CANCELLED`.
- Cada partido admite como máximo cuatro jugadores.
- La cuarta inscripción pasa automáticamente el partido a `COMPLETED`.

El contrato actual contiene una restricción incompatible con parte del
comportamiento solicitado: declara que se pueden crear varios partidos con
la misma fecha y hora, mientras este diseño requiere impedir otro partido
`OPEN` en ese mismo horario. Esto se presenta como una dependencia pendiente;
la API debe validar esta regla antes de considerar el diseño completamente
implementable.

El frontend no debe editar OpenAPI ni modificar el symlink
`satispadel.openapi.yaml`.

## 4. Experiencia visual propuesta

### 4.1. Selector de fechas

El área superior conservará el selector horizontal de siete fechas. Al cambiar
de día se actualizará la selección activa y se mostrarán exclusivamente los
horarios permitidos para ese tipo de día.

En el día vigente se excluirán también los horarios cuya hora ya haya pasado,
comparando fecha y hora completas en la zona horaria local. Los días futuros
mostrarán todos sus horarios de referencia, incluso si no tienen partidos.

Para los botones de fecha se conservará la información accesible existente:
día, número y mes. La vista activa estará determinada por el contenedor
mediante un tipo restringido, no por una etiqueta libre.

Los horarios se mostrarán como tarjetas o filas independientes. Cada horario
deberá indicar una de estas situaciones:

- `No hay partido creado`: permite crear.
- `Partido abierto`: muestra hora, estado, jugadores inscritos y capacidad.
- `Partido completo`: permite crear otro partido una vez el partido anterior
  ya no admite una inscripción nueva.
- `Error de carga`: permite reintentar la consulta.

Las tarjetas no deberán representar partidos de una fecha distinta ni partidos
fuera de los horarios de referencia. Por ejemplo, un partido de lunes a las
18:30 se mostrará dentro de la tarjeta del lunes a las 18:30 y no entre los
partidos generales del inicio de la pantalla.

### 4.2. Tarjeta de horario

Una tarjeta de horario mostrará como mínimo:

- Hora en formato `HH:mm`.
- Estado del partido, si existe.
- Número de jugadores respecto a `4`.
- Lugar disponible o `Pendiente de asignar`.
- Acción principal según el estado.

Si existe más de un partido abierto para el mismo horario debido a datos
históricos o una respuesta anómala, la interfaz no deberá permitir crear otro
y deberá mostrar todos los partidos abiertos existentes o el conjunto
accesible más claro posible. No se debe eliminar ni combinar registros desde
el frontend.

### 4.3. Detalle del partido

La acción de detalle abrirá un modal o panel de nivel superior con:

- Título «Detalle del partido».
- Hora del partido.
- Fecha completa localizada.
- Lugar o `Pendiente de asignar`.
- Estado `Abierto`, `Pendiente de confirmación`, `Confirmado` o `Cancelado`.
- Duración estimada de 90 minutos.
- Lista de hasta cuatro jugadores.
- Huecos disponibles como «Plaza disponible».
- Usuario autenticado identificado claramente como «Tu plaza».
- Acción principal y estado asociado.

El modal conservará el botón de cierre, el bloqueo adecuado del fondo y un
nombre accesible. Al cerrarse, la selección volverá a la pantalla principal
sin perder la fecha activa.

La duración y el formato son información visual temporal del diseño. No se
persistirán ni se enviarán hasta que existan campos contractuales aprobados.

### 4.4. Acciones según estado

| Situación | Acción visible |
| --- | --- |
| No existe partido `OPEN` en el horario | «Crear partido» |
| Existe partido `OPEN` con hueco | «Apuntarme al partido» |
| El jugador ya está inscrito y el partido sigue `OPEN` | «Ver partido y «Desinscribirme» |
| El partido llega a 4 jugadores | «Ver partido» o «Crear otro partido», según haya o no otro partido abierto |
| Partido `COMPLETED`, `CONFIRMED` o `CANCELLED` sin hueco abierto | «Ver partido» y, si no existe otro partido abierto en el horario, «Crear partido» |
| Usuario sin conexión o petición fallida | Acción deshabilitada y error visible |

El jugador inscrito podrá abrir el detalle para consultar la información del
partido. La acción «Desinscribirme» solo estará disponible mientras el partido
siga en estado `OPEN`.

Al crear o inscribirse se mostrará estado de progreso. Solo después de una
respuesta satisfactoria se mostrará un mensaje de confirmación y se actualizará
la información correspondiente en la pantalla principal, incluido el número de
jugadores, el estado del partido y la inscripción del jugador. El texto exacto
del mensaje de confirmación queda pendiente de definir en la implementación.

Al desinscribirse solo se mostrará la acción si el usuario pertenece al
partido y el estado es `OPEN`. Al recibir `204`, se actualizará la lista y
el usuario dejará de figurar en el partido. Si era el último jugador, el
partido desaparecerá. La pantalla principal actualizará también la información
de partidos abiertos para reflejar el resultado.

Si el partido pasa a `COMPLETED` al ocupar el cuarto hueco, la inscripción
existirá pero ya no podrá desinscribirse desde ese estado.

## 5. Reglas de negocio

### 5.1. Horarios

Para una fecha seleccionada:

- Lunes a viernes: 17:00, 18:30, 20:00 y 21:30.
- Sábado y domingo: 09:30 y 11:00.

La hora se combinará con la fecha seleccionada y la zona horaria local para
crear un valor ISO `dateTime` válido, conservando el offset real. No se
mostrarán ni crearán partidos en horarios pasados.

La exclusión de horarios pasados se aplicará exclusivamente cuando la fecha
seleccionada sea el día vigente. Las fechas futuras conservarán sus horarios
de referencia completos. Si el día vigente ya pasó alguna de las horas
laborables o de fin de semana, las tarjetas correspondientes se omitirán.

Ejemplos:

- Si son las 18:10 y el día vigente es lunes, no se mostrarán las tarjetas
  de 17:00 ni 18:30. Sí podrán mostrarse 20:00 y 21:30 si todavía no han
  pasado.
- Si son las 10:15 y el día vigente es domingo, no se mostrará 09:30. Sí
  podrá mostrarse 11:00 si todavía no ha pasado.

### 5.2. Partido abierto existente

Un partido se considera candidato existente si:

- Su `dateTime` corresponde exactamente a la fecha seleccionada y al horario
  de referencia seleccionado.
- Su estado es `OPEN`.

El partido abierto no se mostrará como tarjeta independiente al principio del
contenido ni repetido en todas las fechas. Solo se renderizará dentro de la
tarjeta exacta de su fecha y hora.

Si un partido abierto existe para una fecha o una hora fuera de las franjas
de referencia, no se mostrará en una franja de la pantalla. Tampoco se debe
reubicar a la franja más cercana ni modificar su `dateTime` en el frontend.

Un partido abierto impide que el usuario cree otro partido en ese mismo
horario mientras siga abierto. El usuario podrá apuntarse o desinscribirse
según su pertenencia.

Si el partido contiene cuatro jugadores, su estado debe ser `COMPLETED`; no
se debería presentar como inscribible. Si contiene menos de cuatro jugadores
pero está marcado como `COMPLETED`, se mostrará como no inscribible y se
registrará la inconsistencia mediante una alerta o en los datos de diagnóstico
de desarrollo; el frontend no modificará el estado recibido.

### 5.3. Crear partido

Crear un partido:

- Solo enviará `dateTime`.
- Inscribirá automáticamente al jugador creador.
- Usará el jugador autenticado del token.
- No enviará `matchId`, jugadores, slots, lugar ni estado.
- Solo se mostrará si no existe un partido `OPEN` en el horario.
- No podrá crear varios partidos simultáneos en el mismo horario mientras
  exista otro partido abierto.
- Tras una respuesta satisfactoria, mostrará un mensaje de confirmación en ventana modal y
  actualizará la información del partido en la pantalla principal.

El bloqueo en el frontend es una prevención de UX, no una garantía de
integridad. Backend debe rechazar o resolver la condición en caso de
concurrencia.

### 5.4. Inscripción

Al inscribirse:

- Se usará el identificador del partido seleccionado.
- El servidor asignará el siguiente slot disponible.
- Se rechazará si el jugador ya está inscrito.
- Se rechazará si el jugador está en otro partido a la misma hora.
- Se rechazará si el partido está completo o no está abierto.
- El cuarto jugador completará el partido y cambiará el estado a
  `COMPLETED`.
- Tras una respuesta satisfactoria, mostrará un mensaje de confirmación y
  actualizará la tarjeta y la información del partido en la pantalla principal.

### 5.5. Desinscripción

El usuario podrá desinscribirse únicamente si:

- Pertenece al partido.
- El partido está `OPEN`.

Si es el único jugador inscrito, el partido completo se elimina. Si quedan
otros jugadores, se conserva el partido. El frontend deberá refrescar la
lista de partidos abiertos de la pantalla principal o actualizarla a partir de
la respuesta o la recarga posterior.

## 6. Dependencia de contrato

La implementación debe coordinarse con backend antes de desplegarse porque:

1. OpenAPI permite actualmente crear varios partidos con la misma fecha y
   hora.
2. OpenAPI impide que un jugador se inscriba en otro partido del mismo horario,
   pero no impide que jugadores distintos creen partidos duplicados.
3. El formato visual «derecha/revés» no afecta a esta funcionalidad.
4. El lugar del partido no tiene operación de selección ni edición en el flujo
   ordinario actual.
5. La duración y el nivel no forman parte de `Match` ni de
   `CreateMatchRequest`.

Antes de implementar se debe acordar una de estas opciones:

- Backend impide crear un partido si ya existe otro partido `OPEN` a la misma
  hora.
- Backend permite varios partidos pero devuelve una representación o código
  que permite al frontend seguir una regla distinta.
- La UX elimina la restricción de partido abierto único y permite explícitamente
  varios partidos simultáneos.

Este documento propone como decisión base la primera opción: máximo un
partido `OPEN` por fecha y hora. Al pasar a `COMPLETED`, el horario queda
liberado para crear un nuevo partido abierto.

No se modificará OpenAPI sin coordinación y aprobación de backend.

## 7. Arquitectura frontend propuesta

### 7.1. Archivos

```text
src/
└── features/
    └── home/
        ├── HomeDashboard.tsx
        ├── HomeDashboard.test.tsx
        └── components/
            ├── HomeMainContent.tsx
            ├── HomeMainContent.test.tsx
            └── matches/
                ├── MatchSchedule.tsx
                ├── MatchSchedule.test.tsx
                ├── MatchDetailModal.tsx
                └── MatchDetailModal.test.tsx
└── infraestructure/
    └── matches/
        ├── matches-definitions.ts
        ├── matches-service.ts
        └── matches-service.test.ts
```

El componente visual existente `HomeMainContent` continuará como contenedor
presentacional de la página de inicio. `MatchSchedule` se responsabilizará
de transformar los datos cargados en los horarios del día y
`MatchDetailModal` renderizará el detalle y las acciones.

### 7.2. `HomeDashboard`

- Mantendrá la fecha activa y el partido seleccionado.
- Mantendrá estados independientes de carga, error y operación en curso.
- Cargará una vez la lista necesaria y la reutilizará para todos los horarios.
- Delegará selección de fecha, apertura de detalle, creación, inscripción y
  desinscripción a métodos del contenedor.
- Actualizará la lista compartida de partidos y sincronizará la información
  visible en la pantalla principal tras cada operación satisfactoria.
- Mantendrá sincronizado el próximo partido del jugador.
- Mostrará errores mediante `console.error` y estados visibles no exitosos.
- No usará datos ficticios para el lugar, nivel o duración.

### 7.3. `MatchesApiService`

La operación actual de consulta se conservará. Se añadirán operaciones propias
de:

- `createMatch(dateTime)`.
- `getMatch(matchId)`.
- `joinMatch(matchId)`.
- `leaveMatch(matchId)`.

Las operaciones deberán propagar los errores HTTP sin convertirlos en
respuestas exitosas. Los tipos deberán seguir los esquemas de OpenAPI.

## 8. Estados de interfaz

### 8.1. Inicial

- Se muestra el esqueleto o estado «Cargando partidos...» mientras se obtiene
  la lista.
- Los horarios no se consideran disponibles hasta finalizar la consulta.

### 8.2. Vacío

- Si no existen partidos para una franja vigente y disponible, se muestra
  «Crear partido».
- Si no existen partidos para toda una fecha futura, todos los horarios de
  referencia continúan disponibles para crear.
- Si el día seleccionado es el vigente, las franjas vencidas se omiten y no
  ofrecen creación.

### 8.3. Acción en curso

- La acción principal se deshabilita.
- Se muestra un texto como «Creando...», «Apuntándose...» o
  «Desinscribiéndose...».
- No se permite abrir una segunda acción concurrente sobre el mismo partido.

### 8.4. Éxito

- El mensaje de confirmación de creación o inscripción solo se muestra después
  de una respuesta satisfactoria.
- Tras crear, inscribirse o desinscribirse, la información de partidos de la
  pantalla principal se actualiza en función de la respuesta o la recarga.
- Los jugadores, el estado, la inscripción del usuario y las acciones se
  actualizan en función de la respuesta o la recarga.
- El cuarto jugador produce el estado `COMPLETED` y ya no ofrece
  desinscripción.

### 8.5. Error

- Se mantiene el estado previo o se informa del fallo sin presentar el
  resultado como guardado.
- Conflictos de inscripción se traducen en mensajes visibles sin inventar
  datos.
- El usuario podrá reintentar una operación fallida.

## 9. Plan de tests

La implementación seguirá estrictamente TDD, con un caso funcional por ciclo
RED-GREEN-REFACTOR.

### 9.1. `HomeMainContent.test.tsx`

1. **Horarios laborables:** al seleccionar lunes a viernes muestra 17:00,
   18:30, 20:00 y 21:30.
2. **Horarios fin de semana:** al seleccionar sábado o domingo muestra 09:30
   y 11:00.
3. **Día vigente:** excluye las horas anteriores a la hora actual y conserva
   solamente las franjas todavía disponibles.
4. **Cambio de día:** al seleccionar otra fecha, actualiza los horarios y
   conserva la fecha activa.
5. **Horario vacío:** muestra «Crear partido» cuando no existe partido abierto
   en esa combinación exacta de fecha y hora.
6. **Partido abierto:** muestra hora, jugadores y acción «Apuntarme al partido»
   únicamente en su tarjeta de referencia exacta.
7. **Partido en otra fecha u hora:** no se duplica ni se reubica en una tarjeta
   que no corresponda exactamente a su `dateTime`.
8. **Jugador inscrito:** muestra «Desinscribirme» si el partido está `OPEN`.
9. **Partido completo:** no permite inscripción y muestra creación disponible
   según la regla acordada.
10. **Crear o inscribirse:** tras el éxito, muestra confirmación en ventana modal y actualiza
    la tarjeta y la información de partidos de la pantalla principal; ante un
    error, no presenta la operación como completada.
11. **Desinscripción:** actualiza la información de partidos abiertos en la
    pantalla principal; el partido deja de mostrarse si el jugador era el
    único inscrito.
12. **Carga y error:** mantiene estados independientes y ofrece reintentos.

### 9.2. `MatchDetailModal.test.tsx`

1. **Detalle:** presenta hora, fecha, lugar, estado y jugadores recibidos.
2. **Lugar pendiente:** muestra texto neutral si `place` es nulo.
3. **Inscripción:** transmite el partido seleccionado una vez al callback.
4. **Desinscripción:** solo aparece para el jugador inscrito en un partido
   `OPEN`.
5. **Jugador inscrito:** puede consultar los detalles, pero la acción de
   desinscripción solo aparece mientras el partido esté `OPEN`.
6. **No inscripción:** no ofrece apuntarse en `COMPLETED`, `CONFIRMED`,
   `CANCELLED` o cuando no existe hueco.
7. **Cerrar:** devuelve el foco y comunica el cierre.
8. **Estados concurrentes:** deshabilita acciones durante la operación.

### 9.3. `matches-service.test.ts`

1. **Consulta:** conserva filtros `from`, `sortBy` y `sortOrder`.
2. **Creación:** envía solo `dateTime` y devuelve `Match`.
3. **Detalle:** realiza `GET /matches/{matchId}`.
4. **Inscripción:** realiza `POST /matches/{matchId}/players`.
5. **Desinscripción:** realiza `DELETE /matches/{matchId}/players`.
6. **Errores:** propaga errores HTTP sin convertirlos en éxito.
7. **Identidad:** no envía `playerId`, slots ni jugadores en la creación.

### 9.4. `HomeDashboard.test.tsx`

1. **Carga inicial:** reutiliza una sola consulta de partidos para todos los
   horarios.
2. **Cambio de fecha:** recalcula los horarios disponibles y excluye horarios
   pasados únicamente en el día vigente.
3. **Partidos por referencia:** solo conecta un partido abierto a la tarjeta
   cuya fecha y hora coinciden con su `dateTime`.
4. **Detalle:** abre el partido seleccionado sin solicitar otra copia si el
   dato ya está cargado.
5. **Creación:** conecta el callback con el servicio y actualiza la lista.
6. **Inscripción:** actualiza jugadores y estado tras una respuesta válida.
7. **Desinscripción:** elimina la inscripción y deja la acción actualizada.
8. **Cuarto jugador:** recibe `COMPLETED` y elimina el acceso a
   desinscripción.
9. **Error de operación:** mantiene el estado previo y muestra el error
   visible.
10. **Bloqueo duplicado:** no permite iniciar dos operaciones simultáneas.

## 10. Criterios de aceptación

- Al acceder a Inicio se muestran los horarios válidos según el día.
- En el día vigente no se muestran horarios cuya hora ya haya pasado.
- Cambiar de día actualiza los horarios aplicables.
- Solo se muestran partidos existentes dentro de la tarjeta correspondiente
  al día y horario exactos de su `dateTime`.
- Un partido fuera de los horarios de referencia no se muestra ni se reubica
  en otra franja.
- El detalle permite apuntarse únicamente cuando está abierto y hay un hueco.
- Un jugador inscrito puede desinscribirse mientras el partido está `OPEN`.
- El último jugador desinscrito provoca la eliminación del partido según
  contrato backend.
- El cuarto jugador completa el partido y deja de permitir desinscripción.
- Si no existe partido abierto para un horario, aparece la acción de crear.
- La aplicación no crea otro partido abierto si ya existe uno en el mismo
  horario hasta que el partido anterior deje de estar abierto.
- Los errores se muestran y se registran sin presentar una operación como
  exitosa.
- La foto, ciudad, nivel, duración persistida y datos fuera de contrato no se
  introducen como datos editables o persistidos.

## 11. Decisiones pendientes

Las siguientes decisiones requieren confirmación antes de la implementación:

1. Confirmar la regla base: máximo un partido `OPEN` por fecha y hora.
2. Confirmar si backend aplicará esa regla en `POST /api/matches` o si solo se
   validará en frontend.
3. Confirmar si, al pasar un partido a `COMPLETED`, puede crearse inmediatamente
   otro partido abierto en el mismo horario.
4. Confirmar si el lugar se asigna automáticamente por backend, se selecciona
   por el usuario o queda siempre pendiente.
5. Confirmar si «Duración 90 minutos» y «Dobles · Nivel intermedio» son
   datos visuales fijos o requerirán soporte contractual.
6. Confirmar si el selector incluye siempre siete fechas o debe permitir
   navegar a otras semanas con flechas.
