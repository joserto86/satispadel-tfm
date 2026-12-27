---
name: open-api
description: >
  La skill OpenAPI permite al agente generar código de cliente y servidor a partir de un archivo de especificación OpenAPI. El agente puede crear controladores, servicios, modelos y rutas basados en la definición de la API, asegurando que el código generado cumpla con los estándares y convenciones del proyecto. Esta skill es útil para acelerar el desarrollo de aplicaciones web y móviles que consumen o exponen APIs RESTful.
---

# OPENAPI DEVELOPMENT

La skill OpenAPI establece un protocolo para generar código de cliente y servidor a partir de un archivo de especificación OpenAPI. El agente debe seguir la definición de la API para generar el código correspondiente.

Un apunte importante es que la especifiación de OpenAPI no es definitiva, es decir, no es un contrato que obligue a que la implementación sea exactamente igual a la especificación. El documento de OpenAPI debe de servir de guia, el agente debe consultar con el usuario si tiene dudas sobre la implementación de la API y no inventarse nada.

La especifiación de OpenAPI se encuentra en el archivo `satispadel.openapi.yaml`, que es un enlace simbólico a `../master-tfg/satispadel.openapi.yaml`. 