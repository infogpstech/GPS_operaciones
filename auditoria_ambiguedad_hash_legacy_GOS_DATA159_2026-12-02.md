# GOS-DATA-159 — ambigüedad al clasificar hashes legacy Users

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** hallazgo documental; no se inspeccionan cuentas reales.

## 1. Evidencia de código
En `services/gos/gos-core.js`, `hashPassword` calcula SHA-256 y serializa el digest como 64 caracteres hexadecimales. `verifyPassword` acepta tanto la comparación del hash calculado como la comparación directa del texto ingresado contra el valor almacenado. Por ello, la misma columna heredada puede contener hashes SHA-256 o contraseñas en texto plano.

El contrato A:H de Users no incluye HashVersion, formato de credencial, fecha/procedencia de hash ni marcador de migración.

## 2. Hallazgo H-159-01
Una expresión regular de 64 caracteres hexadecimales identifica la forma del digest, pero no prueba su origen. Una contraseña de texto plano formada por 64 caracteres hexadecimales es indistinguible por forma de un hash SHA-256. Por tanto, el reconocimiento sintáctico utilizado inicialmente en DATA-158 no debe interpretarse como clasificación suficiente para una migración real.

## 3. Reconciliación con DATA-36 y DATA-158
- DATA-36 exige separar Usuarios y Credenciales, no copiar texto claro, marcar ResetRequerido para formatos no reconocidos y no exportar datos reales sin autorización.
- DATA-158 es una simulación test-only. Su primera versión aceptaba cualquier valor de 64 hex como hash; esa regla debe endurecerse para representar una clasificación de procedencia explícita.
- La simulación puede recibir una etiqueta de clasificación proveniente de un manifiesto de auditoría controlado. Esa etiqueta es solo fixture sintético; no existe en la hoja Users actual.
- Si no existe evidencia verificable del formato, la cuenta debe permanecer ResetRequerido; no se debe inferir el formato solo por longitud/caracteres.

## 4. Ajuste test-only requerido
Modificar DATA-158 para que:
1. Solo trate como hash migrable una credencial sintética marcada explícitamente como SHA-256 por el manifiesto de clasificación.
2. Trate un valor de 64 caracteres hexadecimales sin esa clasificación como no reconocido/ResetRequerido y no lo copie.
3. Mantenga el caso de texto plano, vacío, desconocido y duplicado.
4. No registre valores originales en excepciones ni en el perfil.
5. No cambie handlers ni el plan de producción; no invente una columna HashVersion en Users externo.

## 5. Dictamen
La clasificación real de credenciales legacy queda **BLOQUEADA POR FALTA DE PROCEDENCIA**. DATA-158 debe ser una simulación conservadora y no una receta de migración por regex. Cualquier clasificación real requiere autorización, entorno restringido y revisión de evidencia sin incluir secretos en repositorio. H-101, Gate 0/F-33 y GOS-RV-045 continúan bloqueados.
