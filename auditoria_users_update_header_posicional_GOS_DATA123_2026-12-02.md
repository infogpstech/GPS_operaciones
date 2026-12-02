# GOS-DATA-123 — Escritura posicional en actualización de Users

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.  
**Alcance:** caracterización de F33-COMP-01; no autoriza migrar ni escribir en GPSpedia.

## 1. Evidencia

`handleUpdateUser` busca la fila mediante el ID en la primera columna, pero después escribe username, privilegios, teléfono, correo y nombre en las columnas físicas B:G. No utiliza un mapa de encabezados para las escrituras.

## 2. Diseño de prueba

El test `tests/gos/data123-update-user-header-reorder-runtime.test.js` compara:
- Canónico: ID, username, password, privilegios, teléfono, correo, nombre completo.
- Reordenado: privilegios, username, nombre completo, teléfono, correo y password en posiciones distintas.

Los helpers de rol/sector se sustituyen en el contexto de prueba para aislar el mapeo de columnas. La escritura ocurre únicamente sobre FakeSpreadsheet externo sintético.

## 3. Riesgos y límites

Con encabezados reordenados, el handler escribe valores en campos semánticos incorrectos. El test no autoriza cambiar el servicio externo: H-101 y la propiedad de Usuarios GOS deben resolverse antes de cualquier migración. No se accede a datos reales.

## 4. Criterios

1. Layout canónico actualiza los campos previstos.
2. Layout reordenado reproduce la escritura en columnas semánticamente incorrectas.
3. CI SUCCESS y Code Review aprobado.
4. Sin cambios productivos, GPSpedia ni mocks compartidos.

**Dictamen:** caracterización parcial F33-COMP-01; no libera Gate 0/F-33.
