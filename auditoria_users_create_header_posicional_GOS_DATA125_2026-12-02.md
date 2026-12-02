# GOS-DATA-125 — Creación de Users y detección posicional de duplicados

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.  
**Alcance:** F33-COMP-01; no autoriza escribir en GPSpedia.

## 1. Evidencia

`handleCreateUser` busca duplicados comparando `data[i][1]` con username y agrega registros con una matriz de valores en orden fijo A:H. No usa encabezados para detectar el campo username ni para construir la fila.

## 2. Diseño

El test `tests/gos/data125-create-user-header-reorder-runtime.test.js` compara:
- Canónico: username en B; una cuenta existente con el mismo username debe ser rechazada.
- Reordenado: privilegios en B y username en C; la comprobación no reconoce el duplicado y añade otra fila con el orden físico original, dejando valores bajo encabezados incorrectos.

Los helpers de rol/sector/actualización de sector se sustituyen localmente. Hash y append operan solo en FakeSpreadsheet externo.

## 3. Riesgos y límites

La prueba no accede a Users real ni escribe en GPSpedia. H-101 sigue bloqueando migración y cualquier corrección productiva hasta definir propiedad/identidad GOS. No se cambian mocks compartidos ni despliegues.

## 4. Criterios

1. Canónico rechaza duplicado.
2. Reordenado reproduce detección fallida y append desalineado.
3. CI SUCCESS y Code Review aprobado.
4. Solo datos sintéticos.

**Dictamen:** caracterización adicional F33-COMP-01; no libera Gate 0/F-33.
