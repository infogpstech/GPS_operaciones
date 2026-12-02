# GOS-DATA-106 — Clave de agregación de Estadisticas omite dimensiones

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime de caracterización preparada; CI pendiente.  
**Alcance:** test-only; no autoriza cambiar la clave de agregación ni el esquema.

## 1. Evidencia

`handleUpdateStatistics(payload)` declara columnas Marca, Modelo, Técnico, Tipo Trabajo, Cantidad, Promedio, Última Act y además Zona y Servicio. Para localizar una fila existente compara únicamente Marca, Modelo, Técnico y Tipo Trabajo. Cuando encuentra coincidencia, incrementa Cantidad y recalcula Promedio, pero no actualiza Zona ni Servicio.

Dos mediciones del mismo vehículo/técnico/tipo de trabajo en zonas o servicios distintos se consolidan en una fila. La fila conserva Zona/Servicio del primer registro, por lo que no permite segmentar correctamente esas dimensiones si forman parte del análisis esperado.

## 2. Diseño de prueba

Archivo: `tests/gos/data106-statistics-key-omits-zone-service-runtime.test.js`.

- Insertar primera medición con Zona A/Servicio Básico/60 minutos.
- Insertar segunda medición con misma Marca/Modelo/Técnico/Tipo Trabajo pero Zona B/Servicio Full/90 minutos.
- Verificar una sola fila agregada, Cantidad 2, Promedio 75, y que Zona A/Básico permanecen como valores de la primera medición.
- Todo con FakeSpreadsheet; no usa datos reales ni servicios externos.

## 3. Riesgos y límites

La prueba no decide si Zona y Servicio deben formar parte de la clave compuesta; eso requiere definir granularidad de métricas, compatibilidad de históricos, actualización incremental y consumidores de reportes. No modificar Estadisticas ni migrar claves en esta tarea.

## 4. Criterios

1. Dos dimensiones diferentes se reproducen bajo una misma clave actual.
2. Conteo/promedio y atributos retenidos verificados.
3. CI SUCCESS, diff limitado y Code Review aprobado.

**Dictamen:** caracterización segura para métricas y contrato de claves; implementación bloqueada por definición F-33/contrato de estadísticas.
