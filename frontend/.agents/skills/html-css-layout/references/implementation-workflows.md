# Implementation Workflows

## Workflow A — Crear desde cero
1. Extraer requisitos y contenido.
2. Identificar viewport y estados.
3. Definir regiones y jerarquía.
4. Crear HTML semántico.
5. Implementar layout y estilos base.
6. Añadir responsive.
7. Validar visualmente y corregir.
8. Revisar accesibilidad y entregar.

## Workflow B — Modificar proyecto existente
1. Localizar la vista y componentes afectados.
2. Inspeccionar HTML/DOM y CSS relacionados.
3. Buscar usos compartidos de clases y tokens.
4. Identificar causa raíz.
5. Planificar el cambio mínimo.
6. Implementar.
7. Revisar diff y ejecutar comprobaciones.
8. Validar la vista y posibles consumidores afectados.

## Workflow C — Reproducir una referencia
1. Analizar la referencia.
2. Registrar regiones, proporciones y estilos observables.
3. Mapear regiones a componentes.
4. Identificar assets y fuentes disponibles.
5. Implementar estructura y layout.
6. Comparar captura real con referencia.
7. Ajustar discrepancias importantes.
8. Documentar diferencias inevitables.

## Workflow D — Corregir un defecto
1. Reproducir el defecto.
2. Localizar el elemento y regla causantes.
3. Comprobar cascada, especificidad y contexto responsive.
4. Aplicar una corrección localizada.
5. Comprobar el viewport donde se detectó.
6. Revisar viewports adyacentes y estados relacionados.
7. Confirmar que no se introdujo una regresión.

## Comunicación durante el trabajo
Para tareas complejas, informa brevemente del análisis y del plan antes de
implementar. Para tareas pequeñas, evita interrumpir innecesariamente y entrega
un resumen al finalizar. Pregunta solo cuando una decisión pendiente pueda
cambiar materialmente el resultado.
