# GOS-DATA-138 — getNextId y creación de contadores con Configuracion reordenada

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Base:** `0d35e48f4345327e7a8bc94cc0713876853ca3c8`  
**Estado:** auditoría inicial completada; prueba runtime test-only pendiente.

## 1. Alcance

Continuar F33-COMP-05/F33-SCH-03 con el helper getNextId cuando Configuracion conserva los encabezados pero cambia su orden físico. La tarea es test-first y no autoriza corregir el handler ni alterar el esquema.

## 2. Evidencia

Fuente services/gos/gos-core.js, blob 449a04adc4856778168fab3ad1b6830be3473185, 3,325 líneas; getNextId aprox. líneas 286–315.
- getNextId lee Clave y Valor mediante getHeaderMap, por lo que la búsqueda de un contador existente sigue las columnas semánticas.
- Si Counter_<prefix> no existe, inserta appendRow([Sistema, counterKey, nextVal, Activo]) en posiciones canónicas sin mapear los encabezados actuales.
- Con Configuracion reordenada, la fila nueva queda semánticamente desplazada. La siguiente lectura por encabezado no encontrará Counter_<prefix> y puede crear nuevos contadores incorrectos.
- DATA-108 cubre claves duplicadas con encabezados canónicos; DATA-131 cubre createOT con Clave/Valor reordenados, pero no la rama de creación de un contador faltante de getNextId.
- DATA-137 confirmó que otros consumidores de Configuracion pueden tener escrituras posicionales; no cubre este helper.

## 3. Riesgo

**H-138-01:** creación de Counter_<prefix> no respeta headers reordenados. Riesgo de contador invisible/duplicado, secuencias inconsistentes y potencial colisión de identificadores.

## 4. Tarea

- Objetivo: caracterizar getNextId en layouts canónico y reordenado cuando falta la clave Counter_TST.
- Alcance: test runtime test-only en FakeSpreadsheet; verificar ID retornado y valores almacenados por encabezado.
- Restricciones: no tocar producción, mocks compartidos, datos reales, Drive, CATALOG ni Apps Script desplegado.
- Criterios: canónico crea contador semánticamente correcto; reordenado reproduce desplazamiento; CI SUCCESS, revisión manual y comparación.
- Corrección productiva y decisión de unicidad/secuencia quedan pendientes del contrato F-33.

## 5. Respaldos previos

- Auditoria.txt: a692fcf7d8f2211a0b5b1fb6366247292712127c
- ChangesLogs.txt: b7355516725de169e0f92246219864b7c5548d70
- checkpoint.md: 338eedf31063e4d21a9026c37e810f68a1054083
- contexto_personal_GOS.md: b913f2d548366c349a94d5bb1bdd9a00c8115207
- tareas_pendientes.txt: dbaa40b3ca9915c60d8f29b3164303ee5bdb38bc
- services/gos/gos-core.js: 449a04adc4856778168fab3ad1b6830be3473185

**Dictamen:** auditoría inicial; sin implementación. Gate 0/F-33/Beta permanecen bloqueados.

## 6. Prueba preparada

Se añadió tests/gos/data138-getnextid-counter-header-reorder-runtime.test.js. El caso canónico confirma incremento; el reordenado demuestra que la clave no queda almacenada bajo Clave, que una segunda llamada vuelve a 000001 y que agrega otra fila. Solo FakeSpreadsheet; CI pendiente.


## 7. Revisión R1

El CI inicial 46896474957 registró 220/221 PASS. La aserción de la segunda fila esperaba Clave=2, pero el código vuelve a ejecutar appendRow con nextVal=1 porque no encuentra Counter_TST bajo la columna Clave reordenada. Se corrigió únicamente la expectativa del test a 1. No cambia el alcance ni el hallazgo H-138-01. CI R1 y nueva revisión pendientes.


## 8. Cierre

CI R1 46896775372 SUCCESS: 221/221 PASS, 0 FAIL, 0 skipped. La ejecución inicial falló por una expectativa incorrecta del test y se corrigió en R1. Code Review manual y comparación aprobados; diff limitado a la aserción y documentación. H-138-01 confirmado: getNextId repite el identificador y agrega filas desalineadas con Configuracion reordenada. DATA-138 queda IMPLEMENTADA (validación local), no corregida en producción. F-33/Gate 0/Beta permanecen bloqueados.
