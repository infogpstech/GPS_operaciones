# DATA-43 — revisión del simulador sintético de resolución

La inspección encontró un riesgo: valores de referencia vacíos o campos ausentes podían coincidir por conversión de valores undefined. El resolver ahora valida referencias, IDs destino, kinds de relación y forma del snapshot antes de considerar resolución.

Casos adicionales: referencia vacía; destino sin ID; kind desconocido; snapshot sin colecciones; inmutabilidad/rollback preservados. Este modelo no invoca Apps Script ni APIs externas. CI aún sin verificación.
