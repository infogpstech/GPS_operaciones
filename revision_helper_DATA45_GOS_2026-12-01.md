# Revisión DATA-45 — falso rechazo en selector

Se corrigió la lógica de la prueba contractual, no la implementación GOS.

- Selector OT: búsqueda exacta de ID y exigencia de unicidad.
- Si se proporciona OI, se comprueba directamente la coincidencia con el OI de la OT seleccionada.
- OI compartida por múltiples OT no hace fallar una OT exacta con OI coincidente.
- Consulta exclusivamente por OI: exige una sola OT.
- OT duplicada, no encontrada, OI contradictoria y selector ausente producen estados diferenciados.

La corrección evita una falsa ambigüedad en el harness y conserva cobertura. CI no está verificada.
