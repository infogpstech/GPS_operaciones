# GOS-DATA-137 — Escritura de historial de viajes especiales con encabezados reordenados

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Base:** `3f4d942b726f63a884be911e171af6a02ca530b7`  
**Estado:** auditoría inicial completada; prueba runtime test-only pendiente.

## 1. Solicitud y alcance

Continuar la revalidación F-33 desde el punto posterior a DATA-136. Comprobar la ruta de escritura de handleAutoAssignTechnical hacia Historial_Viajes_Especiales cuando los encabezados no conservan el orden canónico. No corregir producción en esta etapa; caracterizar primero la compatibilidad mediante FakeSpreadsheet.

## 2. Evidencia de código

Fuente: services/gos/gos-core.js, blob 449a04adc4856778168fab3ad1b6830be3473185, 3,325 líneas.
- handleAutoAssignTechnical (aprox. líneas 683–825) obtiene Nombre/Sector de Tecnicos mediante getHeaderMap y calcula los viajes especiales con getNextRotationTechnician.
- La hoja Historial_Viajes_Especiales se obtiene con FindOrCreate; cuando ya existe, su orden físico se conserva.
- En el bloque de persistencia (aprox. líneas 805–817), genera un ID HVE y escribe con appendRow([id, fecha, tecnico, tipoViaje, destino, orderId]), sin mapear las posiciones a los encabezados existentes.
- getNextRotationTechnician y DATA-136 ya leen Técnico/Tipo Viaje/Fecha mediante getHeaderMap; DATA-136 no ejecuta el comando de asignación ni valida la escritura.
- classifyTravel identifica Viaje en moto para destinos que incluyen Villanueva, Choloma, Cofradía, Naco o El Progreso; permite un caso sintético reproducible.
- getNextId(HVE) actualiza/crea el contador en Configuracion. La prueba deberá preparar esta dependencia sin datos reales.

## 3. Dependencias y flujo

handleAutoAssignTechnical → Tecnicos (Nombre/Sector) → Configuracion (LastTechnicianIndex y contador HVE) → Ordenes (ID, Técnico Asignado, Estado, Dirección, Sector, Fecha, Hora) → Historial_Viajes_Especiales (lectura por encabezados y escritura posicional) → resultado de asignación.

## 4. Hallazgo y riesgo

**H-137-01:** la escritura del historial asume el orden canónico de seis columnas. Si la hoja está reordenada, la fila agregada puede almacenar el ID en otra columna y desplazar Fecha/Técnico/Tipo Viaje/Destino/OrdenID. Riesgo: historial incorrecto y decisiones de rotación posteriores con datos corruptos.

Archivos revisados: services/gos/gos-core.js, DATA-136, DATA-127 y DATA-128, harness tests/gos/mocks/apps-script.js, package.json y matriz F-33. No se modificó código ni mocks.

## 5. Tarea técnica

- Objetivo: demostrar si la asignación especial escribe los valores en las columnas semánticas con layout canónico y reordenado.
- Alcance: prueba runtime test-only para handleAutoAssignTechnical, con orden sintético y hoja HVE canónica/reordenada.
- Restricciones: no tocar handlers productivos, mocks compartidos, Spreadsheet real, CATALOG ni Apps Script desplegado; no cambiar el algoritmo de asignación.
- Criterios: selección del técnico y orden determinista; comprobar valores por encabezado y detectar desplazamiento; CI SUCCESS, revisión manual y comparación.
- Resultado esperado de caracterización: si se confirma el defecto, registrar la brecha y preparar corrección independiente; no marcar F-33 conforme.

## 6. Respaldo previo

- Auditoria.txt: e6dd1ceeee4462d95ed41241989c53e48d71fde4
- ChangesLogs.txt: 5c8f4eaff8eb65676e3017783727647430ec01e4
- checkpoint.md: cb915fca43a8389efc39ce1c93ce4752d735ed82
- contexto_personal_GOS.md: 06c281be60f18871ca5b27f9272ebd1c2a017344
- tareas_pendientes.txt: b3042ceb994e63bc536022635bfad30ee2c3c24b
- services/gos/gos-core.js: 449a04adc4856778168fab3ad1b6830be3473185

**Dictamen:** auditoría inicial; no se implementó cambio. Gate 0/F-33 y Beta permanecen bloqueados.

## 7. Prueba preparada

Se añadió tests/gos/data137-special-travel-assignment-write-header-runtime.test.js. Ejecuta handleAutoAssignTechnical con datos sintéticos y FakeSpreadsheet, compara HVE canónica y reordenada y valida los seis campos por nombre de encabezado. El escenario reordenado documenta el desplazamiento actual. No modifica producción ni mocks compartidos; CI pendiente.


## 8. Cierre de verificación

CI 46895805571 SUCCESS (job 143511734992). Code Review manual y comparación aprobados. El test canónico valida los seis campos HVE; el reordenado confirma desplazamiento por appendRow posicional y conserva la asignación de la orden. H-137-01 confirmado; la prueba caracteriza, no corrige producción. DATA-137 queda IMPLEMENTADA (validación local); F-33/Gate 0/Beta continúan bloqueados.
