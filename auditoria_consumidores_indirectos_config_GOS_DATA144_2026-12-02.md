# GOS-DATA-144 — consumidores indirectos de handleGetSystemConfig

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Base:** `de28e087f2c824601bc7ba86b656625e6fb7eae4`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.

## 1. Alcance

Completar F33-COMP-05 revisando consumidores indirectos de `handleGetSystemConfig` que interpretan valores de Configuracion: `handleGetAgendaConfig` y `handleGetOrCreateOrderFolder`.

## 2. Evidencia

- `handleGetAgendaConfig` consume `handleGetSystemConfig().data` y lee HoraTurno/CantidadTecnicos desde la categoría Agenda.
- `handleGetOrCreateOrderFolder` consume la categoría Sistema y RootFolderId para seleccionar la raíz operativa de Drive; si no hay valor usa CONFIG.ROOT_FOLDER_ID.
- Ambos handlers heredan el mapeo por encabezados implementado en handleGetSystemConfig. Con filas semánticamente bien ubicadas, el orden físico de columnas no debería cambiar los valores consumidos.
- DATA-139 caracterizó la semilla posicional desde Configuracion vacía; DATA-113 caracterizó el override de raíz de Drive en el layout canónico. Esta prueba combina los consumidores indirectos con valores explícitos en ambos layouts.

## 3. Prueba

Archivo: `tests/gos/data144-indirect-system-config-consumers-header-reorder-runtime.test.js`.

- Prepara HoraTurno, CantidadTecnicos y RootFolderId semánticamente equivalentes en encabezados canónicos y reordenados.
- Verifica la respuesta de agenda y que la creación de carpeta usa la raíz alterna declarada.
- Usa FakeSpreadsheet/FakeDrive y datos sintéticos; no usa Google Drive real.
- No modifica código productivo ni mocks compartidos.

## 4. Resultado esperado y límites

Los dos consumidores deben producir los mismos resultados en ambos layouts. Esto valida únicamente lectura semántica con filas ya alineadas; no corrige el bootstrap posicional de DATA-139 ni certifica la raíz real de Drive. La configuración estructural de la raíz y su ownership continúan sujetos a F-33/decisiones de arquitectura.

## 5. Criterios

CI SUCCESS, revisión manual y comparación aprobadas. Gate 0/F-33/Beta permanecen bloqueados.


## 6. Cierre

CI 46911571866 SUCCESS: 229/229 PASS, 0 FAIL, 0 skipped. Code Review manual y comparación aprobados. Los dos consumidores indirectos devuelven resultados equivalentes con encabezados canónicos y reordenados cuando las filas están semánticamente alineadas. DATA-144 queda IMPLEMENTADA (validación local); no certifica Google Drive real ni corrige la inicialización posicional DATA-139.
