# Responsive Design

## Enfoque
Diseña para el contenido y las restricciones del layout, no para una lista rígida
de dispositivos. Prioriza layouts fluidos y añade breakpoints cuando el contenido
deje de funcionar correctamente.

## Inspección
Identifica breakpoints, contenedores, gutters y patrones ya existentes. No
introduzcas una segunda escala de breakpoints sin necesidad.

## Comprobaciones
Como referencia inicial, revisa 320/375 px, 390/430 px, 768 px y 1280/1440 px,
ajustando a los objetivos reales del producto.

Comprueba:
- Ausencia de scroll horizontal inesperado.
- Texto sin recortes ni solapamientos.
- Navegación usable y accesible.
- Columnas que se apilan de forma lógica.
- Imágenes y embeds que se adaptan al contenedor.
- Botones y campos utilizables con tacto.
- Orden de lectura coherente.
- Espaciado suficiente sin desperdiciar viewport.

## Técnicas
- Usa `max-width` y márgenes automáticos para limitar líneas y contenido.
- Considera `minmax(0, 1fr)` en grids para evitar overflow por contenido intrínseco.
- Usa `min-width: 0` en hijos flex/grid cuando sea necesario.
- Usa `flex-wrap` o cambios de dirección cuando proceda.
- Usa `clamp()` con límites legibles para escalas fluidas.
- Usa imágenes responsivas y `object-fit` según el propósito visual.

## Media queries
- Mantén la convención del proyecto.
- Prefiere breakpoints basados en el punto donde el layout falla.
- Evita reglas contradictorias y media queries duplicadas.
- Considera `prefers-reduced-motion`, `prefers-color-scheme` o `hover` solo si el producto los necesita.

## No asumir
No supongas que móvil significa ocultar contenido. No reduzcas controles
interactivos por debajo de un tamaño cómodo. No cambies el orden semántico
solo para obtener una composición visual.
