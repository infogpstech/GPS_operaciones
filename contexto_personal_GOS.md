

## GOS-DATA-27 — validación completada (2026-12-01)
- CI 46726691165: 66/66 PASS. Tests 52/53 confirman que updateOTConfig puede duplicar una clave y deleteTechnicianSignature no encuentra el técnico con columnas reordenadas.
- Code Review y comparación contra respaldo 2e9f29b80da4b7f530c27fef0996d2a5bcb54a82 aprobados; sin cambios productivos.
- GitHub Pages 46726688820: SUCCESS. H-124 caracterizada; seguir con GOS-DATA-28 getOTConfig y contrato completo de Firmas_Tecnicos.


## GOS-DATA-28 — getOTConfig y firmas (2026-12-01)
- H-125: getOTConfig devuelve defaults con columnas reordenadas; saveTechnicianSignature puede escribir nombre/firma en columnas equivocadas; getTechnicianSignature puede ocultar una firma existente.
- Tres pruebas runtime mock añadidas; junto con H-124 cubren los seis handlers OT/firmas afectados por índices físicos.
- Sin cambios productivos; correctivo requiere mapeo por encabezados y migración reversible.


## GOS-DATA-28 — validación completada (2026-12-01)
- CI 46727128523: 69/69 PASS. Tests 54-56 confirman getOTConfig devuelve defaults, saveTechnicianSignature escribe campos invertidos y getTechnicianSignature no encuentra una firma con columnas reordenadas.
- Code Review y comparación contra respaldo 759f8c79f4065c72c574b7293843052325acf7f4 aprobados; sin cambios productivos.
- GitHub Pages 46727125443: SUCCESS. H-125 caracterizada; continuar con GOS-DATA-29 revisión de otros handlers de Configuracion.
