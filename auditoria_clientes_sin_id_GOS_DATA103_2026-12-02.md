# GOS-DATA-103 — Alta de clientes sin identificador estable

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime de caracterización preparada; CI pendiente.  
**Alcance:** test-only; no autoriza migración ni modificación de Clientes.

## 1. Evidencia

`handleCreateClient(payload)` usa los encabezados Nombre, Empresa, Teléfono, Correo, RTN, Dirección, Observaciones y Fecha Registro. Construye la fila en ese orden y ejecuta appendRow. No declara columna ID ni calcula un identificador estable. Dos solicitudes con el mismo payload crean dos filas que no pueden distinguirse mediante una clave propia del cliente.

El inventario F-33 ya clasifica Clientes sin ID observado y RTN como candidato de clave natural no aprobado. No se puede asumir que RTN siempre exista, sea único o deba ser la identidad primaria.

## 2. Diseño de prueba

Archivo: `tests/gos/data103-client-create-without-stable-id-runtime.test.js`.

- Crear dos clientes con el mismo payload sintético mediante handleCreateClient.
- Verificar ambas respuestas success, encabezados sin ID y dos filas con los mismos atributos de negocio.
- La fecha de registro puede diferir; la prueba compara los campos de negocio y no asume timestamps iguales.
- Usa FakeSpreadsheet en memoria; no hay datos reales, APIs externas ni Drive.

## 3. Riesgos y límites

- La ausencia de ID propio dificulta relacionar Ordenes con Clientes y distinguir registros homónimos o repetidos.
- La repetición de una solicitud puede duplicar filas. No se infiere que el nombre, RTN o correo sea una clave única.
- La solución requiere aprobar PK, clave natural opcional, reglas de duplicado, relaciones, migración y consumidores; no se define en esta caracterización.

## 4. Criterios

1. Reproducción de dos inserciones con el mismo payload.
2. Encabezados sin ID y filas duplicadas verificadas.
3. CI SUCCESS, diff limitado y Code Review aprobado.

**Dictamen:** caracterización segura relacionada con F33-SCH-11/F33-REL-03. La implementación funcional permanece BLOQUEADA por F-33.
