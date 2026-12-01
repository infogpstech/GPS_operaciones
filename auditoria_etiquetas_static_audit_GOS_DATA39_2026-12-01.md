# GOS-DATA-39 — Alinear etiquetas de pruebas estáticas con la política vigente

**Fecha:** 2026-12-01  
**Estado:** AUDITORÍA Y RESPALDO COMPLETADOS; renombre test-only pendiente de CI.  
**Dependencia:** GOS-DATA-34/H-135, GOS-DATA-36 y `Instrucciones.md`.

## 1. Solicitud
«Continua».

## 2. Hallazgo

`tests/gos/static-audit.test.js` etiqueta dos comportamientos como “baseline risk marker”:
- `routeAction` envía únicamente `action` y `payload`, sin contexto de sesión.
- `doPost` despacha sin validar una sesión confiable antes del switch.

La política vigente del proyecto establece expresamente que GOS no debe añadir sesiones firmadas, middleware, autenticación repetida ni autorización RBAC en servidor. Por tanto, esas dos aserciones son comprobaciones de conformidad, no indicadores de riesgo que deban corregirse.

Otros casos llamados “risk marker” sí describen defectos pendientes (Users externo, Usuarios local sin encabezados, cambio de contraseña sin currentPassword y fallback de texto plano); no se renombran en esta tarea.

## 3. Cambio autorizado

Renombrar exclusivamente los títulos de los dos tests:
- `baseline policy conformance: routeAction sends only action and payload`
- `baseline policy conformance: dispatcher does not validate a trusted session before dispatch`

No cambiar expresiones regulares, aserciones, código productivo ni política. El comportamiento del test permanece idéntico.

## 4. Respaldo y aceptación

- Archivo: `tests/gos/static-audit.test.js`.
- Respaldo íntegro previo: blob `1e1cb93802d8346a02695bb1b2ec92aab721ee94`.
- El diff esperado contiene solo dos cambios de nombre de test.
- CI `gos-static-audit` debe terminar correctamente.
- Code Review manual y comparación con backup deben confirmar cero cambios en aserciones o producción.

## 5. Dictamen inicial

GOS-DATA-39 elimina una clasificación documental engañosa del harness. No implementa ni solicita autenticación de servidor. Las pruebas restantes que señalan defectos reales conservan sus etiquetas.


## Cierre y validación (2026-12-01)
- Commit: fda38c9ed47d39015aeaa20c010e8416012828e1.
- Diff: únicamente dos títulos cambiaron de `baseline risk marker` a `baseline policy conformance`; expresiones regulares y aserciones sin cambios.
- CI 46742695563: SUCCESS, 87/87 PASS, 0 FAIL, 0 skipped.
- GitHub Pages 46742692573: build SUCCESS; deploy se encontraba en ejecución al registrar este cierre.
- Backup íntegro previo: 1e1cb93802d8346a02695bb1b2ec92aab721ee94.
- Code Review manual APROBADO. No se modificó producción, configuración ni mocks.
- GOS-DATA-39 CERRADA; el harness ahora distingue las verificaciones de conformidad de los riesgos reales pendientes.
