# GOS-DATA-145 — consolidación del inventario F33-COMP-05

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Base:** `b6f4538f8eca684eeb4ae5336dd2b5e4190ae971`  
**Estado:** inventario estático consolidado; DATA-144 CI pendiente; F33-COMP-05 caracterizado, no corregido ni liberado.

## 1. Alcance

Consolidar los consumidores directos e indirectos de `Configuracion` encontrados en `services/gos/gos-core.js` y asociar cada ruta con su evidencia runtime. La búsqueda literal de Configuracion identifica los accesos directos; se rastrean además los callers de `getNextId` y `handleGetSystemConfig`.

## 2. Matriz de cobertura

| Ruta | Consumidor / operación | Evidencia |
|---|---|---|
| Lectura/actualización OT | handleGetOTConfig / handleUpdateOTConfig | DATA-122 |
| Numeración OT | handleCreateOT | DATA-131 |
| Contador genérico | getNextId | DATA-138 |
| Semillas del sistema | handleGetSystemConfig | DATA-139 |
| Rotación local | handleAutoAssignTechnical / LastTechnicianIndex | DATA-140 |
| ID de órdenes OI | handleCreateOrder → getNextId("OI") | DATA-141 |
| ID de recepción REC | handleSaveVehicleReception → getNextId("REC") | DATA-141 |
| ID de ubicación LOC | handleSaveSavedLocation → getNextId("LOC") | DATA-141 |
| ID de viaje HVE | handleAutoAssignTechnical → getNextId("HVE") | DATA-142 |
| Snapshot | BackupManager.generateBackup | DATA-143 |
| Agenda | handleGetAgendaConfig → handleGetSystemConfig | DATA-144 |
| Carpeta Drive | handleGetOrCreateOrderFolder → handleGetSystemConfig | DATA-144 |

## 3. Evidencia consolidada

- DATA-122, 131, 138, 139 y 140 caracterizan los accesos directos y el bootstrap de Configuracion.
- DATA-141 cubre tres consumidores del helper getNextId; DATA-142 cubre el caller de viajes especiales HVE.
- DATA-143 confirma que BackupManager preserva la matriz cruda; no existe acción restoreBackup en el dispatcher revisado.
- DATA-144 es una prueba positiva de consumidores indirectos, con CI pendiente al crear este consolidado.
- DATA-137 aporta la caracterización separada de escritura posicional de Historial_Viajes_Especiales.

## 4. Dictamen

El inventario estático de Configuracion en el código revisado queda consolidado. La cobertura de pruebas no convierte F33-COMP-05 en conforme: varias rutas reproducen defectos de appendRow posicional, duplicación de contadores o bootstrap ilegible cuando los encabezados están reordenados. Los correctivos siguen sujetos al contrato F-33, SchemaRegistry, IDs, relaciones, propiedad de tablas y migración.

No se modifica código productivo ni se autoriza reordenar hojas reales. No se ejecutan operaciones Google, despliegues ni pruebas Beta.

## 5. Siguiente prioridad

1. Cerrar DATA-144 con CI, comparación y Code Review.
2. Revisar el siguiente grupo de consumidores de F-33 según dependencias, manteniendo la caracterización test-first.
3. No iniciar correcciones productivas ni liberar Gate 0/F-33/Beta.


## 6. Cierre de la última ruta indirecta

DATA-144 CI 46911571866 SUCCESS: 229/229 PASS, 0 FAIL, 0 skipped. Los consumidores indirectos Agenda y carpeta Drive leen correctamente valores semánticos con headers reordenados cuando las filas están alineadas. El inventario estático de Configuracion queda consolidado para el código revisado. Esto no declara F33-COMP-05 conforme ni autoriza corrección productiva: las caracterizaciones DATA-122/131/138/139/140/141/142 siguen demostrando riesgos que dependen del contrato F-33.
