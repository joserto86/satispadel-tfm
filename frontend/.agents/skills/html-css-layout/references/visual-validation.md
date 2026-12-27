# Visual Validation Protocol

## Objetivo
Verificar que la implementación real corresponde a los requisitos y que no
introduce defectos visuales o funcionales.

## Niveles de validación

### Nivel 1 — Inspección estática
- Revisar diff y archivos afectados.
- Detectar reglas duplicadas o no utilizadas introducidas por el cambio.
- Revisar semántica, selectores y valores.
- Ejecutar formatter, linter o build si están disponibles y son pertinentes.

### Nivel 2 — Ejecución
- Arrancar la aplicación con el comando documentado por el proyecto.
- Confirmar que carga la ruta o vista afectada.
- Revisar consola y errores de recursos cuando la herramienta lo permita.

### Nivel 3 — Navegador
Cuando haya navegador o herramienta equivalente:
- Abrir la ruta afectada.
- Inspeccionar los viewports objetivo.
- Comprobar estados interactivos relevantes.
- Revisar overflow, clipping, solapamientos y saltos de layout.
- Capturar pantalla antes/después si existe una referencia o baseline.

### Nivel 4 — Comparación visual
- Comparar composición, jerarquía, alineación, dimensiones, color y tipografía.
- Distinguir diferencias intencionales de defectos.
- Corregir las discrepancias relevantes.
- Repetir la captura después de cada corrección importante.

## Honestidad de validación
Registra únicamente acciones realmente ejecutadas.
Diferencia entre:
- Validado: se ejecutó y observó.
- Parcial: se comprobó solo una parte.
- Pendiente: no se pudo ejecutar.
- No aplicable: no corresponde a la tarea.

No afirmes que se usó un navegador, se tomaron capturas o se compararon imágenes
si no ocurrió realmente.

## Regresiones
Si una clase o token compartido cambia, revisa las vistas que lo consumen cuando
sea viable. No declares ausencia de regresiones globales tras comprobar solo una
página.
