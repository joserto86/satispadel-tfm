# Design System and Existing Styles

## Descubrimiento
Busca:
- CSS custom properties (`--*`).
- Variables Sass/Less.
- Tokens de color, tipografía, espaciado y radios.
- Escalas y breakpoints.
- Componentes compartidos.
- Librerías de iconos y fuentes.
- Temas claro/oscuro.
- Convenciones de variantes y estados.

## Reutilización
Usa primero los tokens y componentes existentes. No crees un token nuevo si
un valor equivalente ya existe. Si un nuevo valor se repite o tiene significado
semántico, considera proponer un token siguiendo la convención local.

## Cambios globales
Antes de cambiar un token global, evalúa qué páginas y componentes lo consumen.
Si el requisito solo afecta una vista, prefiere un estilo local o una variante
explícita antes que alterar toda la aplicación.

## Sistemas ausentes
En un proyecto nuevo o sin sistema visual, define una escala pequeña y coherente:
- Colores semánticos.
- Tipografía y jerarquía.
- Espaciado.
- Radios y bordes.
- Sombras, si son necesarias.
- Breakpoints guiados por contenido.

Evita crear un sistema de diseño sobredimensionado para una página sencilla.

## Documentación
Registra tokens nuevos o decisiones visuales relevantes en el lugar que use
el proyecto para documentar su sistema de diseño.
