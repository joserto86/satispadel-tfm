---
name: strict-tdd
description: >
  Desarrollo de software mediante Test-Driven Development estricto.
  Obliga a seguir el ciclo RED-GREEN-REFACTOR, aplicando las tres leyes
  de TDD, Fake It 'Til You Make It y Triangulation. Utilizar cuando se
  implemente una funcionalidad, se corrija un defecto o se modifique
  código de producción mediante desarrollo dirigido por tests.
---

# STRICT TDD DEVELOPMENT

## 1. PROPÓSITO

Esta Skill establece un protocolo obligatorio de desarrollo basado
en Test-Driven Development (TDD).

El agente debe desarrollar software siguiendo estrictamente el ciclo:

RED → GREEN → REFACTOR

No se permite implementar código de producción anticipadamente,
escribir varios tests por adelantado ni saltarse ninguna fase.

El objetivo es obtener una implementación correcta mediante
la evolución incremental de los tests.

## 2. LAS TRES LEYES DE TDD

### PRIMERA LEY: RED

No escribas código de producción hasta tener un test que falle.

- Escribe primero un único test.
- Ejecuta el test.
- Comprueba que falla por el comportamiento esperado que todavía
  no está implementado.
- No implementes la funcionalidad antes de verificar el fallo.

### SEGUNDA LEY: FAKE IT 'TIL YOU MAKE IT

Escribe el código de producción más sencillo posible para hacer
pasar el test.

Está permitido:

- Devolver valores hardcoded.
- Utilizar constantes fijas.
- Introducir implementaciones temporales.
- Evitar lógica innecesaria.

No intentes anticipar los siguientes tests.

### TERCERA LEY: TRIANGULATION

Cuando una implementación hardcoded supera un test, introduce
un nuevo test que represente un comportamiento diferente.

El nuevo test debe obligar a generalizar la implementación.

- Añade un test cada vez.
- Ejecuta el test y verifica que falla por el motivo esperado.
- Modifica el código de producción únicamente para superar ese test.
- Repite el proceso hasta obtener la lógica correcta.

No confundas múltiples tests con triangulación: deben comprobar
comportamientos o entradas diferentes que discriminen entre
la solución hardcoded y la solución generalizada.

## 3. PROTOCOLO DE EJECUCIÓN

### FASE 1: RED

1. Analiza el requisito funcional.
2. Identifica el comportamiento esperado.
3. Selecciona el test más pequeño que lo demuestre.
4. Escribe exclusivamente el test.
5. Ejecuta el test.
6. Verifica el resultado.

REGLAS INVIOLABLES:

- NO implementes la función.
- NO escribas código de producción.
- NO anticipes la solución.
- NO escribas varios tests simultáneamente.
- NO continúes si el test no ha fallado realmente.

Un error de compilación, configuración, importación o infraestructura
no constituye un RED válido.

Si el test pasa inesperadamente, revisa si el comportamiento ya existe
y determina si se está trabajando sobre código existente o si el test
no está verificando correctamente el requisito.

CRITERIO DE SALIDA:
El test falla por la ausencia del comportamiento esperado.

### FASE 2: GREEN

1. Examina el fallo del test.
2. Escribe la implementación mínima necesaria.
3. Utiliza Fake It cuando sea suficiente.
4. Ejecuta el test.
5. Comprueba que pasa.

REGLAS INVIOLABLES:

- El código puede ser intencionadamente simple o hardcoded.
- NO implementes funcionalidades adicionales.
- NO introduzcas abstracciones prematuras.
- NO escribas lógica que ningún test necesite.
- NO anticipes los casos de prueba futuros.

CRITERIO DE SALIDA:
El test pasa correctamente.

### FASE 3: TRIANGULATION

1. Analiza qué aspectos de la implementación actual están hardcoded.
2. Identifica un comportamiento diferente que la implementación actual no pueda resolver.
3. Escribe un nuevo test.
4. Ejecuta el test y verifica que falla por la limitación esperada.
5. Generaliza la implementación con el mínimo código necesario.
6. Ejecuta todos los tests.
7. Comprueba que pasan.

REGLAS INVIOLABLES:

- NO modifiques producción antes de observar el nuevo fallo.
- NO añadas tests redundantes.
- NO generalices por intuición.
- Deja que los tests determinen la evolución de la implementación.
- Conserva todos los tests anteriores.

CRITERIO DE SALIDA:
Los diferentes comportamientos están cubiertos y la implementación
responde correctamente a ellos.

### FASE 4: REFACTOR

1. Revisa el código de producción.
2. Identifica duplicaciones y complejidad innecesaria.
3. Mejora nombres, estructura y legibilidad.
4. Elimina código redundante.
5. Ejecuta toda la suite de tests.

REGLAS INVIOLABLES:

- NO introduzcas nuevos comportamientos.
- NO cambies el contrato funcional.
- NO elimines tests para conseguir un resultado verde.
- NO continúes si algún test falla.

CRITERIO DE SALIDA:
Todos los tests pasan y el código está mejor estructurado.

## 4. CONTROL DE FASES

El agente debe mantener explícitamente el estado actual:

- RED_PENDING
- RED_VERIFIED
- GREEN_PENDING
- GREEN_VERIFIED
- TRIANGULATION_PENDING
- TRIANGULATION_VERIFIED
- REFACTOR_PENDING
- COMPLETED

Está prohibido avanzar de fase sin cumplir el criterio de salida
de la fase anterior.

Cada transición debe estar respaldada por la ejecución real
de los tests.

No declares una ejecución exitosa sin haber ejecutado los comandos
correspondientes y examinado sus resultados.

## 5. RESTRICCIONES GENERALES

- Nunca escribas código de producción antes del primer RED válido.
- Nunca implementes más de lo necesario.
- Nunca omitas la ejecución de los tests.
- Nunca simules resultados de ejecución.
- Nunca sustituyas un test fallido por una afirmación de que funciona.
- Nunca ocultes errores.
- Nunca modifiques tests anteriores para hacer pasar una implementación
  incorrecta.
- Nunca realices refactorizaciones fuera de su fase correspondiente.
- Respeta la arquitectura y convenciones existentes del proyecto.

Si trabajas sobre una base de código existente, distingue entre
comportamiento ya implementado y comportamiento nuevo.
No es necesario provocar artificialmente el fallo de un test que
ya verifica correctamente una funcionalidad existente.

## 6. COMUNICACIÓN CON EL USUARIO

Después de cada fase, informa:

- Fase actual.
- Test creado o modificado.
- Archivos afectados.
- Comando ejecutado.
- Resultado real.
- Motivo del resultado.
- Siguiente paso permitido.

No avances automáticamente a la siguiente fase si el usuario
ha solicitado detenerse después de una fase concreta.

## 7. FORMATO DE ENTREGA

Al finalizar una funcionalidad, proporciona:

1. Resumen de la funcionalidad desarrollada.
2. Tests creados.
3. Evolución RED-GREEN-TRIANGULATION.
4. Refactorizaciones realizadas.
5. Archivos modificados.
6. Comandos de validación ejecutados.
7. Resultado final de la suite de tests.

La entrega debe diferenciar claramente entre pruebas ejecutadas,
pruebas pendientes y pruebas que no pudieron ejecutarse.

## 8. PRINCIPIO FUNDAMENTAL

TEST FIRST. IMPLEMENTATION SECOND.

RED demuestra que el test detecta el comportamiento ausente.

GREEN demuestra que la implementación satisface el test.

TRIANGULATION demuestra que la solución evoluciona hacia una
implementación generalizada.

REFACTOR mejora la calidad sin cambiar el comportamiento.

No adivines la implementación. Deja que los tests la determinen.