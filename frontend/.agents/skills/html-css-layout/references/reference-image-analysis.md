# Reference Image Analysis

## Objetivo
Convertir una captura, mockup o imagen en requisitos implementables sin inventar
detalles que la referencia no permite conocer.

## Descomposición
Analiza:
1. Viewport y posible recorte.
2. Regiones principales y jerarquía.
3. Contenedor, columnas y alineaciones.
4. Tipografía y jerarquía textual.
5. Colores, fondos, bordes y sombras.
6. Espaciado y densidad.
7. Imágenes, iconos y elementos decorativos.
8. Estados visibles.
9. Elementos que cambian entre tamaños, si hay varias referencias.

## Medidas
Estima proporciones cuando sea posible, pero etiqueta las estimaciones como tales.
No presentes valores aproximados como medidas exactas. Si el usuario proporciona
dimensiones o tokens, esos datos prevalecen.

## Múltiples referencias
Determina si las imágenes representan:
- Diferentes viewports de la misma página.
- Estados diferentes del mismo componente.
- Variantes de diseño.
- Referencias separadas para regiones distintas.

No combines diseños incompatibles sin pedir aclaración o definir explícitamente
qué referencia gobierna cada aspecto.

## Traducción a implementación
Mapea cada región visual a un elemento o componente existente. Reutiliza el DOM
si es suficiente. Cambia estructura solo cuando la semántica o composición lo
requiera.

## Fidelidad
La fidelidad depende de los assets, fuentes y viewport disponibles. Si falta un
asset exacto, usa una alternativa consistente y comunica la diferencia.
No declares pixel-perfect sin una comparación controlada.
