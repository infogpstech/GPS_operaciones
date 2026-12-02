# GOS-DATA-155 — cierre de inventario de consumidores Users externo (F33-COMP-01)

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** cobertura de caracterización de consumidores directos revisada; migración y corrección siguen bloqueadas por H-101.

## 1. Alcance
Se contrasta F33-COMP-01 con `services/gos/gos-core.js`, las pruebas DATA-120/123/124/125/126, la matriz F-33, DATA-132 y el plan de migración de usuarios. La revisión es estática/documental y utiliza exclusivamente pruebas previas con FakeSpreadsheet; no consulta Users real ni exporta cuentas.

## 2. Mapa de consumidores y evidencia

| Consumidor actual | Acceso observado | Caracterización |
|---|---|---|
| `getUserRole` | Lee username en B y privilegios en D | DATA-120 |
| `handleGetUsersList` | Lee ID/username/privilegios/contacto/nombre por índices A:G | DATA-120 |
| `handleCreateUser` | Detecta duplicados en B; ID derivado de data.length; append A:H fijo | DATA-125 |
| `handleUpdateUser` | Busca ID en A y escribe B:G por número físico | DATA-123 |
| `handleDeleteUser` | Busca username en B y elimina fila | DATA-124 |
| `handleVerifyPassword` | Lee username/password en B/C | DATA-124 |
| `handleChangePassword` | Lee B/C y escribe hash en columna C | DATA-126 |
| `handleGetOvertimeReport` | Consume `getUserRole` para su flujo heredado | DATA-93/94 y caracterización directa del helper en DATA-120 |

La matriz de pruebas registra:
- DATA-120: CI 46869608357 SUCCESS, 199/199.
- DATA-123: CI 46870414828 SUCCESS, 202/202.
- DATA-124: CI 46870653442 SUCCESS, 203/203.
- DATA-125-R1: CI 46871073191 SUCCESS, 204/204.
- DATA-126: CI 46871283251 SUCCESS, 205/205.

Los tests comprueban layouts canónicos/reordenados y reproducen lecturas, escrituras, detección de duplicados, verificación y eliminación posicionales. Los resultados son caracterizaciones locales, no correcciones de los handlers.

## 3. Hallazgos

### H-155-01 — Cobertura de consumidores directos
La cobertura DATA-120/123/124/125/126 alcanza los principales consumidores directos encontrados en el bloque Users de `gos-core.js`: lectura/listado, creación, actualización, eliminación, verificación y cambio de contraseña. El uso indirecto de `getUserRole` en `handleGetOvertimeReport` queda relacionado con DATA-93/94. No se identifica una nueva ruta directa de Users que justifique duplicar pruebas sin evidencia adicional.

### H-155-02 — Compatibilidad posicional no corregida
Los tests muestran que el código sigue dependiendo de columnas A:H. No existe contrato canónico aprobado para la hoja externa, y el encabezado H continúa reservado/desconocido en el inventario. No corregir la hoja externa ni adaptar sus columnas como solución permanente: GOS no debe conservar Users de GPSpedia como fuente de identidad.

### H-155-03 — H-101 continúa bloqueando
GOS abre Users externa y mantiene escrituras de creación/actualización/eliminación/cambio de contraseña. La matriz SchemaRegistry excluye Users externa del ownership GOS. GOS-Admin será propietario del perfil y GOS-Auth de las credenciales, conforme al addendum vigente. La migración requiere autorización y entorno aislado; no se exportan ni modifican cuentas reales.

### H-155-04 — Separación de política de seguridad
H-102-SEC corresponde a controles heredados de rol en servidor y no autoriza agregar RBAC, sesiones ni autenticación por petición. La política vigente asigna la organización de roles/visibilidad al frontend. Este hallazgo es distinto de H-101, que sí bloquea la dependencia de propiedad externa.

## 4. Dictamen F33-COMP-01
**CARACTERIZACIÓN DE CONSUMIDORES DIRECTOS COMPLETADA EN HARNESS; REQUISITO GLOBAL PARCIAL / BLOQUEADO POR H-101.**

No se considera corregida la compatibilidad posicional ni resuelta la migración. No se modifican handlers, configuración, mocks compartidos, Users externo ni datos reales. No se realiza despliegue ni Beta.

## 5. Siguiente paso
Completar el contrato/migración de Usuarios y Credenciales GOS a partir del addendum normativo vigente, verificar el mapa de consumidores frontend/API y preparar pruebas sintéticas de migración/rollback. La exportación real y el corte permanecen bloqueados hasta autorización y Gate 0/F-33.
