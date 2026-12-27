# CSS Guidelines

## Inspección previa
Antes de editar, identifica:
- Orden de carga de hojas de estilo.
- CSS global, módulos, scoped styles o CSS-in-JS.
- Tokens y custom properties.
- Convenciones de clases.
- Selectores de alta especificidad y uso existente de `!important`.
- Estilos compartidos entre vistas.

## Organización
- Sigue el patrón existente del proyecto.
- Agrupa estilos por componente o responsabilidad.
- Mantén juntas las reglas base, variantes, estados y media queries cuando esa sea la convención local.
- Usa nombres claros y predecibles.
- Evita duplicar declaraciones ya disponibles en tokens.

## Layout
- Flexbox: distribución principalmente unidimensional.
- Grid: filas y columnas relacionadas.
- Flow normal: contenido que debe crecer y fluir naturalmente.
- Position: superposición o anclaje real, no como sustituto de layout.
- Usa `gap` para espacios entre elementos de flex/grid cuando sea apropiado.

## Valores y unidades
- Usa `rem` para escalas tipográficas y espaciamientos cuando encaje con el sistema.
- Usa `%`, `fr`, `minmax()`, `min()`, `max()` y `clamp()` para layouts flexibles.
- Usa `px` cuando el valor represente un detalle físico o el sistema existente lo requiera.
- Evita fijar alturas de contenedores con contenido variable.
- Usa `box-sizing: border-box` según la convención global del proyecto.

## Cascada y especificidad
- Prefiere selectores de baja especificidad.
- Evita cadenas largas de descendientes.
- No dupliques selectores para vencer accidentalmente la cascada.
- No añadas `!important` como primera solución.
- Si un override es inevitable, explica por qué y limita su alcance.

## Estados
Considera `:hover`, `:focus-visible`, `:active`, `:disabled`, `:checked` y estados pertinentes.
No elimines indicadores de foco sin proporcionar una alternativa visible.
No dependas exclusivamente del color para comunicar estados.

## Movimiento
- Respeta `prefers-reduced-motion`.
- Evita animaciones que distraigan o dificulten el uso.
- No añadas movimiento si el requisito no lo necesita.

## Antipatrones
- `!important` generalizado.
- Estilos inline repetidos.
- Selectores basados en estructura accidental del DOM.
- Valores mágicos repetidos sin justificación.
- Alturas fijas en componentes con contenido variable.
- `overflow: hidden` usado para ocultar errores de layout.
- `position: absolute` para construir toda la página.
- Reglas globales que afectan elementos no relacionados.
