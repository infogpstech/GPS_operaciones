# Inventario preliminar de superficies innerHTML — revisión XSS frontend
Fecha: 2026-12-01
Archivo inspeccionado: main.js (328,698 caracteres; 6,400 líneas aprox.) y Interfaces/HTML/portal.html.
Método: búsqueda estática de asignaciones a .innerHTML y revisión manual de puntos dinámicos seleccionados.

## Conteo
- Se localizaron 106 asignaciones de `.innerHTML` en main.js.
- El conteo incluye contenido estático seguro, estados de carga, plantillas y contenido dinámico; no significa que las 106 sean vulnerables.
- Se requiere clasificar cada sink por origen de datos, escape y contexto HTML/atributo/URL.

## Superficies dinámicas identificadas en inspección
- Autocompletado de ubicaciones: loc.nombre y loc.direccion.
- Autocompletado de clientes: c.nombre y c.empresa.
- Autocompletado de vehículos: v.marca, v.modelo, v.placa y datos derivados.
- Historial de vehículo: historyListHtml a partir de datos de backend.
- Tablas/listados de clientes, órdenes, notificaciones, firmas, reportes y métricas que construyen html antes de asignarlo.
- Mensajes de error: error.message / result.message en varias vistas; aunque suelen ser mensajes del servidor, deben insertarse como texto y no como HTML.
- Portal de cliente: ya confirmado en auditoria_autenticacion_portal_cliente_F33_2026-12-01.md.

## Evaluación
La cantidad de sinks hace insuficiente corregir solo el portal. Se requiere inventario contextual por sink y una política de renderizado:
1. Texto: textContent/createTextNode.
2. Atributos: DOM APIs y allowlists para href/src.
3. Estructura estática: templates constantes sin interpolación de datos no confiables.
4. HTML permitido: sanitizador mantenido y política explícita; no concatenar strings de datos externos.
5. URLs de imagen: aceptar solo data:image con MIME permitido o URLs de almacenamiento autorizadas.
6. Errores: renderizar como texto y normalizar respuesta del backend.

## Restricciones de alcance
No se aplicaron cambios XSS en esta etapa, porque la tarea vigente es auditoría Gate 0/F-33 y la corrección requiere clasificación de cada sink y pruebas. No se alteró código ni se ejecutaron pruebas de navegador.
