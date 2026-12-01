

## GOS-DATA-27 — validación completada (2026-12-01)
- CI 46726691165: 66/66 PASS. Tests 52/53 confirman que updateOTConfig puede duplicar una clave y deleteTechnicianSignature no encuentra el técnico con columnas reordenadas.
- Code Review y comparación contra respaldo 2e9f29b80da4b7f530c27fef0996d2a5bcb54a82 aprobados; sin cambios productivos.
- GitHub Pages 46726688820: SUCCESS. H-124 caracterizada; seguir con GOS-DATA-28 getOTConfig y contrato completo de Firmas_Tecnicos.


## GOS-DATA-28 — getOTConfig y firmas (2026-12-01)
- H-125: getOTConfig devuelve defaults con columnas reordenadas; saveTechnicianSignature puede escribir nombre/firma en columnas equivocadas; getTechnicianSignature puede ocultar una firma existente.
- Tres pruebas runtime mock añadidas; junto con H-124 cubren los seis handlers OT/firmas afectados por índices físicos.
- Sin cambios productivos; correctivo requiere mapeo por encabezados y migración reversible.
