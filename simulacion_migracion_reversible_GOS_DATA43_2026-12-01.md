# GOS-DATA-43 — Simulación aislada de resolución de IDs y migración reversible

**Estado:** simulación y contrato test-only; no aprobación de esquema ni migración real.

## Objetivo
Probar en memoria un patrón de migración reversible para relaciones Ordenes (OI) → Ordenes_Trabajo (OT) → Historial_Estados → RecepcionVehiculos, y Usuarios → Usuarios_Sectores → Credenciales, sin acceso a Google ni datos reales.

## Política de resolución
- IDs existentes se conservan sin renumerar.
- Referencias textuales se resuelven únicamente cuando hay una coincidencia única en el conjunto sintético; cero coincidencias y varias coincidencias se registran como unresolved/ambiguous y no se vinculan.
- La salida propuesta contiene un mapa de cambios, un inventario de excepciones y una copia de entrada (snapshot) para rollback.
- Aplicar la migración al snapshot crea una salida nueva; nunca muta el origen.
- Rollback devuelve la copia original exactamente, sin depender de los datos transformados.
- La prueba sintética es una validación del patrón, no de los handlers actuales, Sheets, Drive, triggers, permisos o runtime Apps Script.

## Casos de simulación
1. OI con ID existente y OT con OI_ID único: preservación.
2. Referencia de nombre única: resolver.
3. Referencia duplicada: no resolver automáticamente.
4. Referencia ausente: no resolver.
5. Usuario sectorial con relación única: resolver en memoria.
6. Snapshot y rollback byte-equivalente mediante JSON.
7. No mutation de los objetos de origen.

## Condiciones para pasar a migración real
Gate 0/F-33, contratos y owners aprobados, revisión de todas las funciones/consumidores, estrategia de snapshot/restore comprobada, verificación de permisos y raíz Drive oficial, mock/runtime aislado, CI y plan de recuperación; aprobación específica de migración y de datos reales.
