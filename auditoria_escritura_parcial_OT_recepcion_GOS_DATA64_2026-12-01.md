# Auditoría GOS-DATA-64 — escritura parcial de detalles OT durante recepción (2026-12-01)

## 1. Objetivo
Caracterizar el efecto de un fallo intermedio entre las escrituras secuenciales de Fotos, Danos, CalidadCheck y Estado en Ordenes_Trabajo. DATA-63 cubre fallo en la primera escritura; DATA-64 cubre fallo posterior a una escritura exitosa.

## 2. Evidencia estática
- services/gos/gos-core.js, handleSaveVehicleReception: las cuatro llamadas setValue se ejecutan secuencialmente dentro de un único try/catch.
- No existe rollback ni compensación entre columnas. Si una escritura posterior falla, las escrituras previas permanecen.
- El catch captura el error y el handler sigue con Auditoria y respuesta success.
- Consecuencia a comprobar: OT puede quedar con Fotos nuevas, pero Danos/CalidadCheck/Estado anteriores, mientras recepción y OI ya están persistidas.

## 3. Diseño de prueba
- Ejecutar doPost con OI/OT sintéticas relacionadas.
- Instrumentar solo el setValue de la hoja OT: permitir la primera escritura (Fotos) y lanzar excepción en la segunda (Danos); mantener getValues y otras funciones de FakeRange intactas.
- Comprobar que Fotos cambió, Danos/CalidadCheck/Estado permanecen con valores anteriores, recepción y OI se guardan, historial y Auditoria se registran, API devuelve success, diagnóstico aparece y LockService se libera.

## 4. Restricciones
Test-only; sin cambios productivos ni mocks compartidos, sin datos reales ni despliegues. Gate 0/F-33 bloqueado y Beta pendiente.

## 5. Criterios
1. Fallo inyectado exactamente en segunda escritura OT.
2. Confirmar estado parcial exacto por columna.
3. Verificar todos los efectos del flujo y respuesta API.
4. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.