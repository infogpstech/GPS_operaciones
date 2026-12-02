# GOS-DATA-139 — Semillas iniciales de Configuracion con encabezados reordenados

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Base:** `1dfefa5b3913d84cf6fb354a50db6b1e8e4f36a1`  
**Estado:** auditoría inicial completada; prueba runtime test-only pendiente.

## 1. Alcance

Continuar F33-COMP-05 auditando la inicialización de parámetros por handleGetSystemConfig cuando Configuracion existe vacía (solo encabezados) y el orden físico no es canónico. Test-first; no corregir producción ni ejecutar la inicialización real en un Spreadsheet.

## 2. Evidencia

Fuente services/gos/gos-core.js, blob 449a04adc4856778168fab3ad1b6830be3473185, 3,325 líneas; handleGetSystemConfig aprox. líneas 583–633.
- Si Configuracion contiene únicamente la fila de encabezados, handleGetSystemConfig agrega ocho parámetros iniciales mediante appendRow con orden fijo [Categoría, Clave, Valor, Estado].
- Luego llama initializeSystem() y, posteriormente, lee los valores mediante getHeaderMap.
- Con encabezados reordenados, las filas añadidas no se corresponden con los nombres de columna; la lectura por encabezado puede ignorar todos los parámetros o devolver categorías incorrectas.
- DATA-122 cubre lectura/escritura OT_Config, DATA-131 cubre creación OT y DATA-138 cubre contador faltante getNextId; ninguna caracteriza el bootstrap de parámetros generales desde Configuracion vacía con headers reordenados.
- El test deberá sustituir initializeSystem localmente para aislar el flujo de seeds y evitar crear hojas adicionales.

## 3. Dependencias y riesgos

Flujo: handleGetSystemConfig → findOrCreateSheet(Configuracion) → appendRow de ocho defaults → initializeSystem → getHeaderMap → lectura/filtrado Estado Activo → objeto de configuración consumido por agenda y frontend.

**H-139-01:** las semillas iniciales usan appendRow posicional. Con encabezados reordenados, la configuración inicial puede quedar ilegible y el frontend recibir datos vacíos/incompletos. La llamada a initializeSystem es un efecto lateral que se aislará mediante stub en el test.

## 4. Tarea técnica

- Objetivo: comparar bootstrap de Configuracion vacía con encabezados canónicos y reordenados.
- Alcance: prueba runtime test-only en FakeSpreadsheet; sustituir initializeSystem para evitar efectos colaterales no relacionados; verificar filas y objeto devuelto.
- Restricciones: no modificar código productivo, mocks compartidos, servicios reales, datos, Drive, CATALOG ni Apps Script desplegado.
- Criterios: caso canónico devuelve categorías y parámetros activos; caso reordenado caracteriza filas desplazadas y respuesta incorrecta; CI SUCCESS, comparación y Code Review.
- Cualquier corrección productiva queda pendiente de contrato F-33 y de la revalidación documental obligatoria.

## 5. Respaldos previos

- Auditoria.txt: c49adbffbf3214fac71b040c4cbb34c98c345a61
- ChangesLogs.txt: 63332c36b0d454ad63da0b78d9ecc1d30cddba63
- checkpoint.md: cf868df96bd934bd267ee91f20bb14c6020f74ee
- contexto_personal_GOS.md: 0be67882f6551623f3912524f0200872f23933bc
- tareas_pendientes.txt: 77d53fc41c7f05de8dc9577c71521d118fb37afe
- services/gos/gos-core.js: 449a04adc4856778168fab3ad1b6830be3473185

**Dictamen:** auditoría inicial; sin implementación. Gate 0/F-33/Beta permanecen bloqueados.

## 6. Prueba preparada

Se añadió tests/gos/data139-system-config-seed-header-reorder-runtime.test.js. Verifica ocho defaults en el esquema canónico y respuesta vacía en el reordenado; sustituye initializeSystem localmente para evitar bootstrap de hojas no relacionadas. Solo FakeSpreadsheet; CI pendiente.


## 7. Revisión R1

CI inicial 46897407719 falló únicamente por comparar con deepStrictEqual un objeto vacío originado en el VM contra un literal del proceso Node. Se reemplazó por una aserción de longitud de Object.keys, sin cambiar el resultado esperado ni el alcance. CI R1 pendiente.


## 8. Cierre

CI R1 46897608615 SUCCESS: 222/222 PASS, 0 FAIL, 0 skipped. La ejecución inicial falló por una aserción cross-realm, corregida en R1. Code Review manual y comparación aprobados; diff limitado a la aserción y documentación. H-139-01 confirmado: los defaults de Configuracion se agregan en orden físico fijo y no son reconocidos cuando los encabezados están reordenados. DATA-139 queda IMPLEMENTADA (validación local), no corregida en producción. Gate 0/F-33/Beta continúan bloqueados.
