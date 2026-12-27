# HTML Guidelines

## Semántica y estructura
- Usa `header`, `nav`, `main`, `section`, `article`, `aside` y `footer` cuando describan correctamente la función del contenido.
- Usa `div` y `span` para agrupaciones sin significado semántico propio.
- Mantén una jerarquía de encabezados lógica; no elijas el nivel por su apariencia.
- Usa listas para conjuntos de elementos relacionados y tablas para datos tabulares.
- Mantén el orden del DOM coherente con el orden de lectura y navegación.

## Controles
- Usa `button` para acciones y `a` para navegación.
- Los botones dentro de formularios deben declarar `type` cuando corresponda.
- Asocia `label` y controles de formulario mediante `for`/`id` o anidamiento.
- No reemplaces controles nativos por elementos no interactivos estilizados.
- Conserva nombres, roles y estados accesibles cuando se requieran.

## Imágenes y medios
- Añade `alt` descriptivo a imágenes informativas.
- Usa `alt=""` para imágenes puramente decorativas.
- Define dimensiones o `aspect-ratio` cuando ayude a evitar saltos de layout.
- Usa `picture` y `srcset` cuando el proyecto ya gestione imágenes responsivas o sea necesario.

## Modificación de proyectos existentes
- Preserva atributos `data-*`, identificadores, clases y hooks usados por scripts o tests.
- Antes de renombrar o eliminar una clase, busca todos sus usos.
- No alteres el orden de elementos si puede afectar al foco, lectura o lógica.
- Evita añadir wrappers solo para resolver un estilo que CSS puede aplicar al elemento existente.

## Calidad
- Evita IDs duplicados.
- Evita elementos interactivos anidados.
- No uses HTML para simular espaciado visual; resuélvelo con CSS.
- Mantén el HTML legible y con indentación coherente con el proyecto.
