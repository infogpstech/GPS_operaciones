# Auditoría GOS-DATA-62 — fallo del historial de transición en recepción (2026-12-01)

## 1. Objetivo y alcance
Caracterizar qué sucede si falla la escritura de Historial_Estados durante la transición de una OI a "Vehículo recibido" dentro de handleSaveVehicleReception. Esta tarea sigue a DATA-61 y mantiene alcance test-only.

## 2. Evidencia estática
- services/gos/gos-core.js: handleSaveVehicleReception inserta la recepción y llama handleUpdateOrderStatus.
- handleUpdateOrderStatus actualiza primero la celda Estado de Ordenes; después intenta appendRow en Historial_Estados dentro de try/catch propio. Si appendRow falla, captura el error y continúa devolviendo status success.
- handleSaveVehicleReception no recibe señal de que la fila de historial haya faltado; después registra el evento Auditoria y devuelve success.
- doPost serializa el success del handler.
- DATA-61 ya cubrió fallo de appendRow en Auditoria; DATA-62 debe aislar exclusivamente Historial_Estados para no duplicar el escenario anterior.

## 3. Diseño de prueba
- Invocar doPost con acción saveVehicleReception y una OI sintética.
- Inyectar excepción solo en appendRow de Historial_Estados; permitir las demás escrituras.
- Verificar response success, fila RecepcionVehiculos, Estado de OI, ausencia de fila Historial_Estados, evento Auditoria de éxito, diagnóstico console.error y liberación del lock.
- Mantener el test independiente y sin cambios a los mocks compartidos.

## 4. Restricciones
No modificar services/gos/gos-core.js, no alterar el comportamiento de logging, no usar Sheets/Drive reales, no desplegar Apps Script y no ejecutar Beta. Gate 0/F-33 permanece bloqueado. No convertir esta caracterización en aceptación funcional.

## 5. Criterios de aceptación
1. Fallo localizado únicamente en Historial_Estados.
2. Comprobar respuesta API y cada efecto persistido por separado.
3. Comprobar que el evento Auditoria final sí se escribe, distinguiéndolo del historial de transición fallido.
4. CI, diff y Code Review sin regresiones ni reducción de assertions.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.