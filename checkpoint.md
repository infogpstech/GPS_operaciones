

## GOS-DATA-26 — cierre de caracterización (2026-12-01)
- Commit de pruebas: 602d4a047fd49bc8dbf5b6a0770694681dc051c4; respaldo previo del runtime test: c1d118f7ac3a7ea5904d3dfb0936a98d23c1ef84.
- CI 46726179752: SUCCESS, 64/64 PASS, 0 FAIL, 0 skipped. Tests 50/51 validan bootstrap de 18 hojas cuando Configuracion falta y omisión de bootstrap cuando Configuracion ya contiene datos.
- Primer CI 46726014971: 63/64 por expectativa incorrecta; corregida de 17 a 18 hojas. Revisión de diff confirmó solo dos tests añadidos; no se modificó core ni mocks.
- Code Review aprobado. GitHub Pages run 46726177295: SUCCESS. No hubo despliegue Apps Script ni acceso a recursos reales.
- H-123 confirmado en harness mock; GOS-DATA-26 queda CARACTERIZADA, no corregida.
- Siguiente: GOS-DATA-27 — inspeccionar updateOTConfig y deleteTechnicianSignature, especialmente índices físicos, encabezados y coherencia de escrituras, con pruebas mock test-only.


## GOS-DATA-27 — updateOTConfig / firmas, caracterización añadida
- HEAD de partida: 284d4f9b1dce432f69c928ba5d6b8bf106d0d615; rama v1_work.
- H-124: updateOTConfig busca Clave en índice físico 1 y escribe columna 3; deleteTechnicianSignature compara siempre la primera columna. Save/get de firmas también asumen posiciones 0/1.
- Se añaden dos pruebas runtime mock por doPost con encabezados reordenados: duplicación de OT_Base_Number y firma que no se elimina por buscar en columna incorrecta.
- Solo test y documentación; sin cambios productivos ni datos reales. CI/Review pendientes.
