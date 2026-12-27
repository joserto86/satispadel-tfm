# Diseño: separación de componentes de la pantalla principal

## 1. Objetivo

Separar la interfaz autenticada que actualmente está concentrada en
`src/App.tsx` en componentes pequeños y comprobables, manteniendo el diseño,
los datos, los estados y las interacciones existentes.

La pantalla se dividirá en:

1. Cabecera principal.
2. Menú lateral.
3. Menú inferior para móvil.
4. Contenido principal.

Se añadirá un contenedor `HomeDashboard` para ensamblar estos componentes y
mantener la carga de datos y el estado propio del dashboard fuera de los
componentes visuales. `App` seguirá controlando la inicialización de sesión,
el login y el registro.

Este documento define únicamente el diseño y el plan de pruebas. No autoriza
la implementación ni cambios en la interfaz hasta que se apruebe.

## 2. Estado actual y restricciones

`src/App.tsx` combina actualmente:

- Inicialización y autenticación, y presentación de login/registro.
- Consultas de perfil y partidos, estados de carga/error y reintentos.
- Estado visual de tema, navegación, menú móvil y selector de fechas.
- Marcado y contenido de las áreas de cabecera, menú lateral, menú inferior
  y contenido principal.

La extracción debe conservar las clases CSS existentes en `src/index.css`,
la presentación responsive, los textos y los comportamientos ya definidos.
No se deben incorporar datos ficticios ni añadir funcionalidad a acciones que
el alcance actual deja como visuales.

Convenciones aplicables:

- Código específico de la pantalla de inicio bajo `src/features/home/`.
- Tests colocalizados con sus componentes y con sufijo `.test.tsx`.
- Imports relativos e imports `type` para dependencias usadas solo como tipos.
- Tests de UI con Vitest, Testing Library, consultas accesibles y `userEvent`.

## 3. Estructura propuesta

```text
src/
├── App.tsx
└── features/
    └── home/
        ├── HomeDashboard.tsx
        ├── HomeDashboard.test.tsx
        └── components/
            ├── HomeHeader.tsx
            ├── HomeHeader.test.tsx
            ├── HomeSidebar.tsx
            ├── HomeSidebar.test.tsx
            ├── HomeBottomNav.tsx
            ├── HomeBottomNav.test.tsx
            ├── HomeMainContent.tsx
            └── HomeMainContent.test.tsx
```

Los tipos de props se definirán junto a cada componente. No se propone crear
un directorio de tipos o utilidades compartidas mientras no exista una
necesidad concreta de reutilización.

## 4. Responsabilidades y datos entre componentes

### 4.1. `App`

- Mantiene la pantalla de inicialización de sesión.
- Decide entre login, registro y la pantalla autenticada.
- Conserva las operaciones de login y cambio entre login/registro.
- Cuando el usuario está autenticado, renderiza `<HomeDashboard />`.
- No contiene el marcado interno de las cuatro áreas del dashboard.

### 4.2. `HomeDashboard`

Es el contenedor de la vista autenticada. Se responsabiliza de:

- Solicitar el perfil y la lista de partidos a los servicios existentes.
- Mantener los datos, estados de carga/error y contadores de reintento.
- Calcular las fechas visibles, las etiquetas de fecha y el próximo partido
  del jugador autenticado.
- Mantener el estado de navegación, el tema, la apertura del menú lateral y
  la fecha seleccionada.
- Conectar las acciones de los componentes presentacionales con ese estado.
- Conservar la estructura exterior `app-shell` / `content-wrap` y pasar
  props explícitas a los componentes.

No se deben mover las reglas de negocio de filtrado/ordenación desde
`MatchesApiService` a los componentes visuales.

### 4.3. `HomeHeader`

Contiene la barra superior: control del menú móvil, breadcrumb, cambio de
tema, acceso visual a notificaciones y avatar del jugador.

Props previstas:

- Etiqueta de la pestaña activa.
- Nombre e iniciales del jugador.
- Estado del tema y callback para alternarlo.
- Callback para abrir/cerrar el menú lateral.

El componente no obtiene datos ni gestiona autenticación.

### 4.4. `HomeSidebar`

Contiene la marca, el club activo, navegación de escritorio, accesos
inferiores y resumen del jugador.

Props previstas:

- Estado abierto/cerrado para la presentación móvil.
- Pestaña activa.
- Datos visibles del jugador.
- Callback de selección de pestaña.

La selección se comunica al contenedor mediante el callback; el menú no
mantiene una copia local de la pestaña activa.

### 4.5. `HomeBottomNav`

Contiene la navegación principal de móvil.

Props previstas:

- Pestaña activa.
- Callback de selección de pestaña.

Debe conservar la etiqueta accesible `Navegación móvil` y reflejar visualmente
la pestaña activa.

### 4.6. `HomeMainContent`

Contiene la fecha y bienvenida, bloque de disponibilidad, selector de fechas,
listado de partidos, estados de carga/error/vacío y tarjetas de actividad y
próximo partido.

Props previstas:

- Perfil y partidos ya cargados.
- Estados de carga y error independientes.
- Callbacks para reintentar cada consulta.
- Fecha actual, fechas del selector, fecha seleccionada y callback de cambio.
- Callback para actualizar el estado necesario de la interfaz, si aplica.

Debe ser presentacional: no llama a los servicios API ni crea valores de
respaldo ficticios. El estado de próximo partido solo puede mostrarse cuando
se dispone de los datos necesarios; durante la carga o ante errores se
mantienen los estados «Cargando...» o «No disponible».

## 5. Contrato visual y de comportamiento

- Se conservan las áreas y jerarquía existentes tanto en escritorio como en
  móvil.
- Se conservan los nombres accesibles de botones y landmarks ya usados por
  los tests.
- Los componentes reciben datos por props; los callbacks notifican acciones
  al contenedor.
- Los errores, reintentos y solicitudes continúan siendo independientes para
  perfil y partidos.
- No se cambia el contrato API, el filtrado de partidos, el formato de datos
  ni los estilos de `src/index.css`.
- Los controles cuya funcionalidad sigue fuera de alcance no adquieren
  comportamiento nuevo durante esta refactorización.

## 6. Plan de tests por componente

Los siguientes casos son el inventario de cobertura deseado, no una
instrucción para escribir todos los tests de una vez. Durante la implementación
se abordará un único caso por ciclo TDD.

### 6.1. `HomeHeader.test.tsx`

1. **Breadcrumb y avatar:** con una pestaña activa y las iniciales recibidas
   por props, muestra el breadcrumb correspondiente y el avatar accesible del
   jugador.
2. **Apertura del menú:** al activar «Abrir menú», invoca una vez el callback
   recibido, sin modificar estado global desde el componente.
3. **Cambio de tema:** al activar «Cambiar tema», invoca el callback de tema.
4. **Controles visuales:** mantiene accesibles los botones de tema,
   notificaciones y perfil sin mostrar un indicador de notificaciones
   ficticio.

### 6.2. `HomeSidebar.test.tsx`

1. **Contenido de navegación:** muestra la marca, el club activo, las tres
   opciones principales y el jugador recibido por props.
2. **Pestaña activa:** marca la opción indicada como activa y no marca las
   restantes.
3. **Selección:** al activar «Mis partidos», invoca el callback con
   `"Mis partidos"`.
4. **Menú móvil:** cuando `isOpen` es verdadero, conserva la clase de apertura
   del menú; cuando es falso, no la aplica.

### 6.3. `HomeBottomNav.test.tsx`

1. **Landmark y opciones:** renderiza un landmark con nombre accesible
   `Navegación móvil` y las tres opciones de navegación.
2. **Pestaña activa:** refleja la pestaña seleccionada en la clase/estado
   accesible correspondiente.
3. **Selección:** al activar «Mi perfil», invoca el callback con `"Mi perfil"`.

### 6.4. `HomeMainContent.test.tsx`

1. **Cabecera de contenido:** muestra el saludo, la fecha y el texto
   introductorio que recibe por props.
2. **Partidos disponibles:** muestra una tarjeta por cada partido recibido,
   presentando la hora, el estado, el lugar y los jugadores de esos datos.
3. **Lugar nulo:** presenta el texto neutral de lugar pendiente cuando el
   partido no tiene ubicación, sin inventar una pista.
4. **Carga de partidos:** muestra el estado «Cargando partidos...» mientras
   la consulta correspondiente está pendiente.
5. **Lista vacía:** cuando la carga termina correctamente sin partidos,
   muestra «No hay partidos disponibles próximamente.» y no un error.
6. **Error y reintento de partidos:** muestra el error y, al activar
   «Reintentar partidos», llama una vez al callback de reintento.
7. **Error y reintento de perfil:** permite mostrar el error de perfil y
   verificar por separado su callback de reintento, sin ocultar el listado
   de partidos ya cargado.
8. **Actividad sin datos:** mantiene la tarjeta «Tu actividad» con el estado
   «Sin datos disponibles», sin estadísticas ficticias.
9. **Próximo partido:** muestra el partido que incluye al jugador autenticado,
   no el primer partido del club si ese partido no incluye al jugador.
10. **Próximo partido indeterminado:** muestra «Cargando...» mientras falten
    el perfil o los partidos, «No disponible» ante errores y «Sin próximos
    partidos» únicamente cuando ambas consultas han terminado correctamente
    y no hay un partido del jugador.
11. **Selector de fechas:** refleja la fecha activa y notifica la selección
    de otra fecha al callback recibido.

### 6.5. `HomeDashboard.test.tsx` (integración)

1. **Carga inicial:** al montarse, solicita perfil y partidos mediante los
   servicios existentes.
2. **Datos en la interfaz:** conecta la respuesta del perfil y de partidos
   con el header, el menú lateral y el contenido.
3. **Errores independientes:** un error en una consulta no oculta los datos
   correctos de la otra y permite reintentar solo la consulta fallida.
4. **Estado visual:** conecta selección de pestaña, tema, menú móvil y fecha
   con los componentes correspondientes.

Los tests de `App` deben centrarse en la frontera de autenticación:
inicialización, login/registro y presentación de `HomeDashboard` solamente
cuando la sesión está autenticada. Los tests que verifican solicitudes y
datos del dashboard deben quedar cubiertos por `HomeDashboard.test.tsx`.

## 7. Protocolo TDD obligatorio para la implementación posterior

La skill `.agents/strict-tdd/SKILL.md` rige la implementación. La extracción
es una refactorización de comportamiento existente, por lo que se aplicarán
estas reglas:

1. Ejecutar primero la suite existente y registrar su resultado como línea
   base.
2. Para comportamiento no cubierto, añadir **un solo test** y ejecutar su
   comando dirigido antes de modificar producción. RED solo es válido si
   falla por la aserción funcional esperada.
3. Un error de importación, compilación, configuración o infraestructura no
   cuenta como RED. No se debe presentar la ausencia inicial de un módulo
   nuevo como prueba de que el comportamiento falla.
4. Para comportamiento que ya está correctamente cubierto por tests de
   `App`, no se debe provocar un fallo artificial: mantener esos tests como
   caracterización/regresión y ejecutar los nuevos tests de componente tras
   trasladar el marcado.
5. Implementar o extraer únicamente lo necesario para que pase el test
   actual; ejecutar el test y comprobar GREEN antes de avanzar.
6. Repetir un caso cada vez. No crear de antemano todos los tests enumerados
   en la sección 6.
7. Cuando los casos estén cubiertos, refactorizar sin cambiar el
   comportamiento y ejecutar la suite completa, lint y build.

Comandos de validación previstos:

```bash
pnpm vitest run src/features/home/components/HomeHeader.test.tsx
pnpm vitest run src/features/home/components/HomeSidebar.test.tsx
pnpm vitest run src/features/home/components/HomeBottomNav.test.tsx
pnpm vitest run src/features/home/components/HomeMainContent.test.tsx
pnpm vitest run src/features/home/HomeDashboard.test.tsx
pnpm test:run
pnpm lint
pnpm build
```

Durante el ciclo TDD se ejecutará únicamente el test dirigido que corresponda;
los comandos globales se reservarán para la fase de refactor/validación final.

## 8. Fuera de alcance

- Cambios en el diseño visual, responsive o estilos CSS.
- Cambios en servicios, endpoints, filtros, ordenación o modelos API.
- Implementación de inscripción, creación de partidos, filtros funcionales,
  notificaciones o navegación de páginas todavía no definida.
- Cambios en el flujo o contrato de autenticación.
- Generar los componentes o tests ahora: este documento requiere revisión
  antes de comenzar esa fase.
  