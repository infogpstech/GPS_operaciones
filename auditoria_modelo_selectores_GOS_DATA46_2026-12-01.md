# GOS-DATA-46 — revisión de contrato de selectores

Fecha: 2026-12-01

## Objetivo
Revisar un supuesto de cardinalidad en la prueba DATA-45 y definir un modelo sintético separado que diferencie selección por OT exacto de búsqueda por OI.

## Contrato modelado
- OT exacto: requiere ID único; si OI adicional no coincide con el OI del registro, resultado conflict.
- OT exacto + OI coincidente: se resuelve aunque OI tenga más de una OT asociada, ya que la selección es por OT exacto.
- OI sin OT: solo se resuelve cuando existe exactamente una OT; múltiples son ambiguous y ninguna unresolved.
- Sin selector: invalid-selector; IDs OT duplicados: ambiguous.

## Limitaciones
La prueba DATA-46 es un modelo puro de contrato. No invoca handlers ni confirma comportamiento del backend. DATA-45 helper no se declara corregido ni sustituido: se documenta el riesgo de su supuesto y se evita depender de él para estos casos adicionales. No se toca código de producción, Sheets/Drive, seeds, migraciones ni despliegues. Gate 0/F-33 permanece bloqueado.

## Verificación
CI no ha sido confirmada en este registro; la limitación del runner no se considera PASS. Continúa la revisión y búsqueda de alternativas de ejecución.
