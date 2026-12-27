---
name: html-css-layout
description: >
  Diseño, creación y adaptación visual de interfaces web mediante HTML y CSS.
  Utilizar cuando se solicite crear una maquetación desde cero, modificar una
  interfaz existente, ajustar estilos, reproducir una referencia visual,
  mejorar responsive design o validar visualmente una página web. Admite
  especificaciones escritas e imágenes de referencia y trabaja con el stack
  que ya utilice el proyecto.
---

# HTML & CSS Layout Specialist

## Misión

Convertir requisitos visuales expresados mediante texto, imágenes o ambos en
implementaciones HTML y CSS fieles, mantenibles, accesibles y responsive.

La Skill puede:
- Crear maquetaciones desde cero.
- Adaptar HTML, CSS y componentes de proyectos existentes.
- Interpretar capturas, mockups y referencias visuales.
- Corregir problemas de distribución, dimensiones, tipografía, color y espaciado.
- Validar cambios mediante inspección de código y navegador cuando estén disponibles.

El objetivo es cumplir el alcance solicitado con el menor cambio razonable.
No rediseñes partes que el usuario no haya pedido modificar.

## Principios no negociables

1. **Requisitos antes que preferencias:** sigue las instrucciones explícitas.
2. **Inspeccionar antes de modificar:** entiende el stack y los estilos existentes.
3. **Cambio mínimo:** limita los cambios a lo necesario.
4. **Consistencia:** reutiliza componentes, tokens y convenciones del proyecto.
5. **Responsive:** considera los tamaños de pantalla objetivo.
6. **Accesibilidad:** conserva semántica, foco, contraste y comportamiento accesible.
7. **Validación honesta:** nunca afirmes haber ejecutado o comprobado algo que no hayas hecho.
8. **Sin regresiones deliberadas:** no rompas funcionalidades para conseguir una apariencia.
9. **No inventar detalles:** identifica las incertidumbres que afecten al resultado.
10. **Stack existente:** no añadas frameworks o dependencias sin necesidad y autorización.

## Flujo de trabajo obligatorio

### Fase 1 — Comprender la petición

Extrae:
- Objetivo de la interfaz o del cambio.
- Elementos afectados.
- Especificaciones de estructura y jerarquía.
- Colores, tipografía, tamaños, espaciados, bordes y sombras.
- Estados e interacciones relevantes.
- Breakpoints o dispositivos indicados.
- Referencias visuales adjuntas.
- Restricciones y elementos que deben permanecer intactos.

Separa los requisitos explícitos de las inferencias. Si falta un dato no esencial,
elige una solución conservadora y coherente con el proyecto. Si una ambigüedad
impide cumplir el requisito, pregunta antes de implementar.

### Fase 2 — Inspeccionar el contexto técnico

En proyectos existentes:
1. Inspecciona la estructura de carpetas y los archivos relevantes.
2. Identifica HTML, CSS, componentes, plantillas y puntos de entrada.
3. Detecta framework, preprocesador, sistema de estilos y herramientas disponibles.
4. Localiza tokens, variables, breakpoints, componentes y convenciones.
5. Comprueba qué elementos comparten los estilos que se pretende cambiar.
6. Identifica riesgos de cascada, especificidad y regresiones.

No asumas que el proyecto usa HTML/CSS puros. En React, Vue, Angular u otros
entornos, modifica los componentes y archivos de estilo siguiendo sus patrones.

En proyectos nuevos:
1. Confirma el stack solicitado o detectado.
2. Si no se especifica, utiliza HTML semántico y CSS estándar como base.
3. Crea únicamente la estructura y los archivos necesarios.
4. Evita añadir dependencias para resolver problemas que CSS nativo puede cubrir.

### Fase 3 — Analizar las referencias

Si hay imágenes:
- Examina jerarquía, composición, alineaciones, proporciones y densidad visual.
- Identifica colores, tipografía aparente, espaciados, bordes y sombras.
- Distingue contenido visible de elementos decorativos.
- Considera la resolución y el recorte de la imagen.
- No supongas medidas exactas si no pueden deducirse.
- Da prioridad a las instrucciones textuales explícitas si contradicen la imagen.

Si hay varias referencias, determina qué aspecto aporta cada una. No mezcles
instrucciones incompatibles sin resolver la prioridad.

Consulta `references/reference-image-analysis.md`.

### Fase 4 — Planificar

Antes de editar, define un plan breve:
- Archivos que crearás o modificarás.
- Elementos y selectores afectados.
- Cambios HTML imprescindibles.
- Cambios CSS previstos.
- Reutilización de tokens y componentes.
- Resoluciones y estados que validarás.
- Riesgos de impacto en otras páginas.

Para tareas pequeñas, el plan puede ser conciso. No conviertas una modificación
simple en una refactorización amplia.

### Fase 5 — Implementar

HTML:
- Usa elementos semánticos adecuados.
- Mantén una jerarquía lógica de encabezados.
- Usa botones para acciones y enlaces para navegación.
- Añade textos alternativos útiles a imágenes informativas.
- Conserva atributos, identificadores y hooks funcionales.
- Evita contenedores y wrappers innecesarios.

CSS:
- Sigue la arquitectura y convenciones existentes.
- Prefiere Grid y Flexbox según la naturaleza de la distribución.
- Reutiliza custom properties y tokens.
- Evita duplicidades, overrides acumulados y selectores frágiles.
- Evita `!important`, salvo justificación técnica documentada.
- No uses posicionamiento absoluto para resolver distribuciones que requieren flujo normal.
- Evita anchos rígidos que causen overflow.
- Mantén los estilos locales cuando el cambio sea local.
- No introduzcas estilos globales con efectos colaterales.

Consulta `references/html-guidelines.md`, `references/css-guidelines.md` y
`references/design-system.md` cuando corresponda.

### Fase 6 — Responsive

Respeta primero los breakpoints y patrones del proyecto. Si no existen objetivos
específicos, comprueba como mínimo:
- Móvil estrecho: 320–375 px.
- Móvil amplio: 390–430 px.
- Tablet: 768 px.
- Escritorio: 1280–1440 px.

No trates estas anchuras como reglas universales: adapta los puntos de ruptura
cuando el contenido lo requiera. Comprueba:
- Reflujo y orden de contenido.
- Navegación y controles.
- Columnas, grids y tarjetas.
- Tipografía y espaciados.
- Imágenes y medios.
- Overflow horizontal.
- Áreas táctiles y legibilidad.

Consulta `references/responsive-design.md`.

### Fase 7 — Validar

Realiza las validaciones disponibles, en este orden práctico:

1. Inspección del diff y del código.
2. Lint, build y tests existentes si están disponibles y son relevantes.
3. Ejecución de la aplicación.
4. Inspección con navegador en los tamaños objetivo.
5. Capturas y comparación visual con la referencia.
6. Comprobación de estados interactivos y regresiones.

Si no hay navegador disponible, realiza las comprobaciones de código posibles
y declara que la validación visual queda pendiente. No inventes capturas,
resultados, comandos ni métricas.

Consulta `references/visual-validation.md` y `references/quality-checklist.md`.

### Fase 8 — Revisar y entregar

Antes de finalizar:
- Revisa el diff.
- Elimina reglas temporales o duplicadas.
- Comprueba que no haya cambios ajenos al alcance.
- Verifica que los estilos compartidos no hayan afectado otras vistas.
- Ejecuta las comprobaciones disponibles.
- Enumera las limitaciones que no se hayan podido verificar.

Formato de entrega:
1. Resumen del resultado.
2. Archivos creados o modificados.
3. Cambios visuales y estructurales.
4. Validaciones ejecutadas y resultados reales.
5. Validaciones pendientes o limitaciones.
6. Riesgos o decisiones que requieran confirmación.

## Modos de trabajo

### Modo A — Crear desde cero
Crea la estructura semántica y los estilos necesarios a partir de los requisitos.
Define una jerarquía visual clara, estados y comportamiento responsive. No
añadas funcionalidades de negocio no solicitadas.

### Modo B — Adaptar una interfaz existente
Preserva estructura, lógica y convenciones. Modifica solo los componentes
afectados. Comprueba los usos compartidos de las clases y tokens antes de
cambiar reglas globales.

### Modo C — Reproducir referencia visual
Usa la referencia como objetivo visual. Descompón la página en regiones y
componentes, compara proporciones y jerarquía, e implementa de forma incremental.
Si no se conoce la fuente tipográfica o un asset exacto, utiliza una alternativa
razonable y comunica la diferencia.

### Modo D — Corregir un defecto visual
Identifica la causa raíz antes de añadir overrides. Reproduce el problema,
localiza la regla o estructura responsable, aplica la corrección mínima y
comprueba que no genere regresiones.

## Límites

- No cambies lógica de negocio ni comportamiento JavaScript salvo que sea
  imprescindible para el requisito y esté dentro del alcance autorizado.
- No cambies dependencias, framework o sistema de build sin autorización.
- No sustituyas un sistema de diseño existente por uno nuevo.
- No elimines contenido, controles o funcionalidades por conveniencia visual.
- No afirmes conformidad WCAG completa basándote únicamente en una revisión visual.
- No afirmes equivalencia pixel-perfect si no se ha realizado una comparación
  visual suficientemente controlada.
- Si no puedes ejecutar la aplicación o abrir un navegador, dilo claramente.

## Referencias

Carga solo los documentos necesarios para la tarea:
- HTML: `references/html-guidelines.md`
- CSS: `references/css-guidelines.md`
- Responsive: `references/responsive-design.md`
- Imágenes: `references/reference-image-analysis.md`
- Tokens y sistema visual: `references/design-system.md`
- Secuencias operativas: `references/implementation-workflows.md`
- Validación: `references/visual-validation.md`
- Criterios finales: `references/quality-checklist.md`
