# Auditoría GOS-DATA-72 — fallo al guardar firmas antes de completar recepción (2026-12-01)

## 1. Objetivo
Caracterizar el flujo frontend de recepción cuando falla el guardado previo de firmas en OT y determinar si la operación continúa, generando una recepción exitosa sin las firmas.

## 2. Evidencia estática
- main.js, flujo de recepción: si existe otId, llama primero a routeAction('GOS_CORE','saveOTDetails') para guardar Firma_Tecnico, Firma_Cliente_Recepcion y FechaHora_Recepcion.
- La llamada está dentro de un try/catch que solo ejecuta console.error. Después del catch, el flujo llama saveVehicleReception sin condicionar su ejecución al resultado del guardado de firmas.
- Si saveOTDetails falla, la interfaz puede continuar y mostrar comprobante de recepción exitoso aunque las firmas no hayan quedado en OT.
- services/gos/gos-core.js: saveOTDetails realiza escrituras secuenciales; DATA-69/70/71 ya caracterizan sus fallos/contratos. saveVehicleReception no escribe los campos de firma de recepción en OT.
- La prueba debe simular la secuencia backend y documentar el comportamiento frontend estático; no afirmar que un browser real se ejecutó.

## 3. Diseño
- Preparar OI/OT sintéticas con campos de firma vacíos.
- Inyectar fallo solo en la primera escritura de saveOTDetails (Firma_Tecnico).
- Ejecutar la acción saveOTDetails y confirmar error; a continuación ejecutar saveVehicleReception como hace el flujo frontend después de capturar el error.
- Comprobar respuesta de recepción success, recepción/OI guardadas, firmas OT aún vacías, demás campos OT actualizados y registros de historial/auditoría.

## 4. Restricciones
Test-only, sin cambiar frontend, backend ni mocks compartidos; no usar datos/servicios reales, no desplegar ni ejecutar Beta. Gate 0/F-33 bloqueado.

## 5. Criterios
1. Fallo de firma localizado.
2. Secuencia de llamadas y respuestas comprobada.
3. Firma ausente pese a recepción exitosa, documentada sin inferir ejecución browser real.
4. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.