# GOS-DATA-115 — Usuario desconocido recibe sector predeterminado

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime de caracterización preparada; CI pendiente.  
**Alcance:** test-only; no autoriza cambiar la resolución de sectores ni añadir autorización de servidor.

## 1. Evidencia

`handleGetUserSector(payload)` busca primero un registro activo en Usuarios_Sectores y después un técnico por nombre. Si no encuentra coincidencia en ninguna fuente, devuelve `status: success` y `sector: San Pedro Sula`. No diferencia un usuario conocido sin sector de un username inexistente.

F33-SCH-13 y F33-AUTH-02 requieren que usuario sin sector/sector desconocido produzca error de conciliación y que no se asigne división predeterminada silenciosamente.

## 2. Diseño de prueba

Archivo: `tests/gos/data115-unknown-user-default-sector-runtime.test.js`.

- Consultar username sintético inexistente sin inicializar usuarios ni técnicos.
- Verificar que ambas hojas quedan solo con encabezados, pero la función devuelve success/San Pedro Sula.
- Todo en FakeSpreadsheet; no se consulta USERS externo ni usuarios reales.

## 3. Riesgos y límites

El fallback puede asignar operaciones/agenda a una zona incorrecta y ocultar errores de conciliación. La prueba no define el tratamiento final de técnicos nuevos ni el mecanismo de autenticación; solo evidencia el default silencioso. No añadir RBAC ni validaciones de rol en servidor.

## 4. Criterios

1. Username desconocido reproducible.
2. Respuesta success con sector default sin fila fuente verificada.
3. CI SUCCESS y Code Review aprobado.

**Dictamen:** caracterización de no conformidad F33-SCH-13/F33-AUTH-02. Corrección funcional requiere contrato de identidad/sector F-33/D96.
