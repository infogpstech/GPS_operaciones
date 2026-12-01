# Clasificación contextual de superficies HTML dinámicas — GOS

**Fecha:** 2026-12-01  
**Rama auditada:** `v1_work`  
**Método:** inspección estática del contenido de `main.js` y `Interfaces/HTML/portal.html`; sin ejecución de navegador ni modificación funcional.  
**Archivos base:** `main.js` (6,398 líneas; blob auditado en esta sesión) y `Interfaces/HTML/portal.html`.

## 1. Recuento verificado

La búsqueda literal de asignaciones a `.innerHTML` en `main.js` devuelve **106 sinks**. El total es una medida de superficie de revisión: incluye plantillas constantes, estados de carga, limpieza de contenedores y renderizados dinámicos. No equivale a 106 vulnerabilidades confirmadas.

En `tareas_pendientes.txt` aparece una cifra anterior de 109. Esta cifra queda **corregida para la versión de código auditada**: el recuento reproducible actual es 106. No se elimina el registro histórico; se conserva esta corrección trazable.

## 2. Clasificación por contexto y origen

| Grupo / ubicación aproximada | Datos interpolados | Origen / contexto | Dictamen estático |
|---|---|---|---|
| Modal genérico, L116 | `title`, `message` | Argumentos de llamadas internas; origen variable según cada caller | Revisar todos los callers. No asumir que son constantes; si reciben datos de usuario/backend, XSS potencial. |
| Reportes y helpers de tablas/gráficos, L80–110 y L542–621 | etiquetas, valores, celdas, tipo de reporte, `error.message` | Respuestas de reportes y errores; algunos valores derivados de registros | Superficie dinámica. Los datos de filas/etiquetas y errores deben insertarse como texto; los helpers que reciben HTML ya construido requieren rastreo del origen. |
| Consulta CATALOG, L702–889 | mensajes, marca/modelo/años/versión/tipo de encendido, capacidades, logo/imagen | Respuesta del catálogo externo y proyección local | Datos externos no confiables para HTML. Revisar texto, atributos `src` y estilos derivados; validar esquema/origen de imagen. |
| Clientes y técnicos, L977–1049 | nombre, empresa, teléfono, ubicación y fecha | Respuestas de GOS_CORE | Potencial XSS almacenado/reflejado en celdas de tabla. Renderizar con DOM APIs y textContent. |
| Agenda y tarjetas de cupo, L1122–1468 | fecha, hora, etiquetas y datos de órdenes | Fechas generadas localmente y órdenes del backend | Mezcla de valores controlados y datos persistidos. Revisar `slotHtml` y handlers inline; no interpolar campos de orden sin escape contextual. |
| Órdenes, historial y autocompletados, L1721–2610 | cliente, técnico, vehículo, ubicación, VIN/placa, historial | Respuestas de backend y datos guardados | Potencial XSS almacenado en tablas, sugerencias e historial. Confirmado por interpolaciones directas de `loc.nombre/direccion`, `c.nombre/empresa` y `v.marca/modelo/placa`. |
| Dashboard y administración, L3062–5555 | órdenes, métricas, asesores, técnicos, usuarios, indisponibilidad, configuración y errores | Respuestas backend, configuración y estado de sesión local | Superficie mixta; campos de registros, nombres y errores deben ser texto. Los valores usados en atributos de formulario requieren asignación DOM/validación. |
| Daños y recepción, L4111–4462 | opciones de selección, tipo/nota de daño, datos de recepción | Catálogos, entrada de técnico y respuesta backend | La nota de daño se interpola en el tooltip (L4233); tratarla como entrada no confiable. Las opciones deben construirse con nodos y valores separados. |
| Formulario de entrega y tickets, L5654–6000 | cliente, vehículo, servicio, personal, observaciones, daños, firmas y QR | OI/OT y datos del backend | Potencial XSS en texto; riesgo adicional en atributos `src` de firma/fotos/QR. Validar formato/origen y minimizar campos. |
| Búsqueda global, L6054 | estado, cliente, vehículo, técnico, fecha y hora | Registros de órdenes | Potencial XSS almacenado en sugerencias de resultados. |
| Notificaciones, L6314–6336 | tipo, prioridad, fecha, mensaje y etiqueta de acción | Notificaciones persistidas/derivadas | Potencial XSS almacenado; además, valores interpolados en estilos y atributos requieren allowlist. |

## 3. XSS confirmado en el portal público

En `Interfaces/HTML/portal.html` se observan dos renderizados con `innerHTML`:
- `renderError(container, message)` interpola `message` en el HTML.
- `renderPortal(container, data)` construye el carrusel y la vista completa interpolando campos de `data` sin escape contextual visible.

Los campos incluyen estado, marca/modelo, año, color, placa, lugar, fechas, tipo de servicio, observaciones, funcionalidades, personal, etiquetas de fotos y valores de foto en atributos `src`. El portal obtiene estos datos desde `getClientPortalData`. La interpolación directa es un riesgo XSS confirmado a nivel de patrón de renderizado; la explotabilidad concreta depende de la posibilidad de controlar los valores almacenados o devueltos.

El token llega por query string y el comprobante genera una URL QR mediante un proveedor externo; esta exposición de URL/token ya está registrada en los hallazgos del portal y debe permanecer vinculada a la tarea existente, no duplicarse.

## 4. Reglas de corrección para la futura tarea

1. Usar `textContent` / `createTextNode` para texto no confiable.
2. Crear estructura con `createElement`; asignar `value`, `alt`, `title` y otros atributos mediante APIs DOM.
3. Validar `src` y `href` con allowlist explícita de esquemas, MIME y orígenes. Rechazar URLs inesperadas; no confiar en Base64 recibido sin validar prefijo y MIME.
4. No insertar datos de backend, catálogo, hojas, usuarios ni mensajes de error dentro de strings HTML o atributos inline.
5. Mantener las plantillas constantes separadas de los valores dinámicos. No aplicar un sanitizador genérico a ciegas ni convertir toda plantilla estática en una operación de sanitización innecesaria.
6. Eliminar handlers inline que interpolen valores en JavaScript; enlazar eventos mediante listeners y referencias DOM.
7. Auditar también los helpers que reciben HTML ya ensamblado (`UI_TEMPLATES.table/chart`, `historyListHtml`, `slotHtml`, `metricsHtml`, `carouselHtml`) y rastrear sus constructores hasta la fuente.

## 5. Pruebas locales requeridas antes de implementación

- Payloads sintéticos con etiquetas, atributos de evento, comillas, cierre de etiquetas y URLs `javascript:` en cliente, vehículo, ubicación, técnico, observaciones, nota de daño, catálogo, notificación y error.
- Comprobar que se muestran como texto o se rechazan; ningún evento/script debe ejecutarse.
- Probar valores válidos e inválidos de imágenes: Base64 con MIME permitido, MIME no permitido, URL HTTP externa, URL `javascript:`, cadena vacía y contenido truncado.
- Regresión de tabla, autocomplete, agenda, dashboard, formulario de recepción, tickets, portal y carrusel.
- Verificar que los eventos de botones siguen funcionando después de sustituir handlers inline.

## 6. Límites de esta auditoría

- El análisis cubre los 106 sinks de `main.js` y el portal público indicado; no es una certificación de todos los archivos HTML/JS del repositorio.
- No se ejecutaron pruebas XSS en navegador, mocks ni pruebas de integración.
- No se modificó código funcional, no se llamaron endpoints y no se realizaron escrituras en Sheets/Drive ni despliegues.
- Gate 0 y F-33 permanecen bloqueados. Esta clasificación no autoriza implementar antes de completar la revalidación documental e histórica.


## 7. Rastreo adicional de consumidores de acciones del dispatcher

Se amplió la búsqueda estática de llamadas/identificadores en:
- `Utilidades/api-config.js`
- `index.html`, `portal.html`, `Interfaces/HTML/portal.html`
- `Motores de negocio/agenda.js`, `planificacion.js`, `busqueda.js`, `consultas.js`, `autenticacion.js`, `sincronizacion.js`, `reportes.js`, `despachador.js`
- `services/gos/despachador.js`

Resultado:
- La única llamada adicional a GOS_CORE fuera de `main.js` está en `Interfaces/HTML/portal.html`: `getClientPortalData`, ya contada como una llamada del portal.
- Los motores `agenda.js`, `planificacion.js`, `busqueda.js`, `autenticacion.js`, `sincronizacion.js` y `reportes.js` son stubs de dos líneas y no invocan acciones.
- `consultas.js`, los dos despachadores y `helpers.js` no contienen llamadas literales `routeAction` ni referencias a las doce acciones candidatas.
- En los archivos frontend revisados no se encontró consumidor literal para: `updateOTConfig`, `deleteTechnicianSignature`, `getOTDetails`, `getSavedSignatures`, `getTechnicalConsultation`, `getSpecialTravelHistory`, `generateBackup`, `initializeSystem`, `getAgendaConfig`, `updateStatistics`, `archiveOldOrders` y `updateUserSector`.

Dictamen: quedan como **acciones backend sin consumidor frontend localizado en el alcance inspeccionado**, no como funciones huérfanas confirmadas. Antes de retirarlas o cambiar contratos se debe verificar triggers de Apps Script, llamadas internas del backend, clientes externos autorizados y documentación de operación. Algunas son mutadoras o administrativas, por lo que su exposición directa en el dispatcher requiere controles de autorización aunque no tengan botón de UI.

Límites: inspección estática de archivos listados; no se consultaron triggers/deployments ni clientes externos. Sin llamadas API ni runtime.
