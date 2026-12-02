# GOS-DATA-136 — Rotación de viajes especiales con encabezados reordenados

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Base:** `9c25de2dd13e951254a8bb587fe1998d4bb3a298`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.

## 1. Evidencia

`handleGetSpecialTravelHistory` usa `getHeaderMap` para obtener Nombre/Sector de Tecnicos. Después llama `getNextRotationTechnician`, que resuelve Técnico/Tipo Viaje/Fecha de Historial_Viajes_Especiales también por encabezado. El handler recorre el historial para calcular lastAssigned y devuelve counts/distribution y nextEligible por tipo de viaje.

DATA-77 caracterizó las hojas creadas durante lecturas con recursos ausentes. DATA-118 probó listado y reasignación de técnicos con columnas reordenadas. Ninguno verificaba la salida de rotación con ambos esquemas reordenados.

## 2. Prueba

`tests/gos/data136-special-travel-rotation-header-reorder-runtime.test.js` crea dos técnicos en la división Norte y dos viajes:
- Ana tiene un viaje en moto.
- Beto tiene un viaje largo.

Compara el layout canónico con Tecnicos [Estado, Nombre, Sector] y Historial_Viajes_Especiales [Tipo Viaje, Técnico, Fecha, OrdenID, Destino, ID]. Las salidas esperadas son iguales: lastAssigned conserva Ana/Beto, nextEligible es Beto/Ana y los conteos por tipo son 1/0.

## 3. Límites

FakeSpreadsheet local, datos sintéticos y ejecución del handler real. Sin Google real, Apps Script desplegado, cambios productivos ni mocks compartidos.

**Dictamen:** prueba positiva complementaria F33-COMP-04; no certifica la rotación en datos reales ni libera Gate 0/F-33.
