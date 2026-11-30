# Investigación de referencia: gestión de técnicos de instalación GPS y servicios de campo
Fecha: 2026-11-30
Estado: investigación preliminar; recomendaciones convertidas en requisitos candidatos, no implementados.
Alcance: plataformas FSM, diseño operativo, APIs con opciones gratuitas/autoalojables, OCR y repositorios OSS.

## 1. Principios de adaptación a GOS
GOS no es una suite genérica de RRHH. Debe coordinar órdenes de instalación, equipos de campo, técnicos, zonas, agenda, desplazamiento, recepción del vehículo, pruebas, evidencia, cierre y seguimiento. Las funciones deben minimizar la carga de captura y mantener un flujo verificable, sin complicar el uso móvil ni exigir conectividad constante.

## 2. Plataformas de referencia y patrones a estudiar
- Salesforce Field Service: despacho visual, skills, territorio, disponibilidad, ventanas horarias, duración estimada, optimización de agenda, estado del trabajo, visita y comunicación. Referencia de UX y flujo; no copiar su complejidad/licenciamiento.
- Microsoft Dynamics 365 Field Service: órdenes, recursos, skills, territorio, scheduling, activos, incidentes, checklist y trabajo móvil/offline. Referencia de estructura de orden y planificación.
- ServiceTitan: despacho, cronología, seguimiento, información de cliente/servicio, control operativo y métricas. Referencia de tablero y comunicación.
- Jobber: agenda, asignación, ficha de trabajo, checklists, notas, comunicación y facturación. Referencia de flujo simple para móvil.
- Odoo Field Service: tareas/órdenes, mapa, planificación, materiales, worksheets y firma. Referencia modular; evaluar el patrón, no asumir que todas sus funciones o licencias son libres.
- ERPNext/Frappe: órdenes, asignaciones, estados, historial y formularios configurables; útil como referencia de datos y módulos, aunque adaptar la estructura al flujo GOS.

Fuentes oficiales de producto (referencia, funciones/licencias pueden cambiar):
- Salesforce Field Service: https://www.salesforce.com/service/field-service/
- Microsoft Dynamics Field Service: https://dynamics.microsoft.com/field-service/
- ServiceTitan: https://www.servicetitan.com/
- Jobber: https://www.getjobber.com/
- Odoo Field Service: https://www.odoo.com/app/field-service
- ERPNext: https://erpnext.com/

## 3. Funciones candidatas para GOS
### F-01 — Tablero operativo de despacho en vivo
Una vista única de órdenes OI/OT activas y estado, sector, técnico asignado, hora planificada, ETA, retraso, ubicación (solo cuando el técnico comparte ubicación), carga, prioridad, bloqueos y alertas. Filtros por sector, día, estado, técnico y prioridad. Actualización eficiente, sin refrescos destructivos ni pérdida de foco.

### F-02 — Ficha de trabajo unificada y timeline
Consolidar información necesaria para el técnico: datos del cliente y vehículo, ubicación, contacto, tipo de instalación, instrucciones, historial, checklist, materiales, evidencias y eventos. Timeline de creación, asignación, aceptación, salida, llegada, inicio, pausa, pruebas, recepción/entrega y cierre. Eventos con actor y hora.

### F-03 — Asignación y replanificación asistida
Usar reglas transparentes: sector/territorio, disponibilidad, jornada, ausencias, habilidades requeridas, carga acumulada, duración, distancia/tiempo de viaje, prioridad, ventanas de servicio y trabajos ya comprometidos. Mostrar motivos de la recomendación; permitir despacho manual autorizado. No asignar automáticamente a personal indisponible ni omitir restricciones.

### F-04 — Capacidad y carga equilibrada
Calcular capacidad por turno a partir de horario, pausas, indisponibilidad, trabajo asignado, duración estimada y desplazamiento. Métricas de carga deben distinguir horas de instalación, desplazamiento y tiempo reservado; evitar usar conteo de órdenes como único indicador.

### F-05 — Checklists configurables por tipo de servicio
Pasos obligatorios, verificaciones, resultados, notas, fotos y condición de bloqueo. Los requisitos de evidencia de recepción/entrega se adaptan al tipo de trabajo; registrar pendientes y excepciones explícitas, no falsos cumplimientos.

### F-06 — Captura de evidencia y anotaciones
Captura desde móvil, clasificación, anotación sobre imagen, asociación con vehículo/orden y etapa, metadatos de hora/autor y flujo de almacenamiento aprobado. Esta investigación no autoriza persistir imágenes en Google Drive; debe respetarse la prohibición ya definida y decidirse el destino de archivos antes de implementación.

### F-07 — Offline y sincronización resiliente
Permitir consultar trabajos asignados y capturar checklist/notas/eventos/evidencias sin señal; cola local, reintentos, detección de conflictos y estado de sincronización. Evitar duplicar eventos y explicar qué acciones requieren conexión.

### F-08 — Navegación y ETA
Separar distancia lineal de tiempo de ruta. Proponer ruta, duración estimada, puntos de servicio y recalcular ETA bajo demanda. No prometer seguimiento en background permanente sin verificar permisos, consumo y compatibilidad móvil.

### F-09 — Comunicación y escalamiento
Alertas por asignación, cambio de horario, falta de aceptación, retraso, bloqueo, ausencia de señal y solicitud de ayuda. Evitar spam: agrupar, priorizar y registrar notificaciones. La comunicación debe funcionar mediante canales que no obliguen a contratar APIs con cuotas de pago.

### F-10 — OCR asistido, no autoritativo
Leer texto de fotos de documentos, placas, etiquetas, números de chasis, IMEI o seriales, mostrar campo sugerido y confianza, permitir corregir y confirmar. No asumir texto reconocido como válido, ni enviar imágenes sensibles a proveedores sin aprobación.

### F-11 — Inventario/materiales (fase posterior)
Lista de materiales requeridos, utilizados, faltantes y devolución, ligada a la orden. No inventar disponibilidad; requiere definir fuente de inventario y flujo.

### F-12 — Historial de vehículo y repetición de trabajo
Buscar instalaciones anteriores, equipos instalados, incidencias y evidencias autorizadas. Detectar duplicados y facilitar diagnóstico sin exponer información innecesaria.

### F-13 — Supervisión y métricas
Indicadores con definiciones claras: puntualidad, duración por tipo/vehículo, reprogramaciones, trabajos pendientes, tasa de primera visita completada, tiempos de traslado, causas de bloqueo y calidad de checklist. Evitar rankings sin contexto o métricas que incentiven cerrar de forma incorrecta.

### F-14 — Roles y sector
Técnico ve su agenda/órdenes asignadas; dispatcher/jefatura gestiona el ámbito autorizado; administración mantiene catálogos; Developer separado para diagnóstico/configuración. Las restricciones deben validarse en servidor, no solo ocultar UI.

## 4. Servicios públicos, librerías y APIs — alternativas a evaluar
La gratuidad no significa uso ilimitado ni SLA. Servicios públicos compartidos pueden limitar, cambiar política o bloquear abusos. Preferir librerías cliente, datos abiertos y autoalojamiento cuando el uso operacional sostenido lo requiera.

### Mapas, geocodificación y rutas
- OpenStreetMap: datos abiertos; atribución y políticas aplican. https://www.openstreetmap.org/
- Leaflet: librería de mapa web ligera, licencia BSD 2-Clause; https://leafletjs.com/
- OSRM: motor de rutas; autoalojable y basado en datos OSM. Demo pública no es servicio garantizado; https://project-osrm.org/ y https://github.com/Project-OSRM/osrm-backend
- Valhalla: motor de rutas multimodal autoalojable; https://github.com/valhalla/valhalla
- GraphHopper: motor de rutas OSS, opción autoalojada; revisar licencia y funcionalidades; https://github.com/graphhopper/graphhopper
- Nominatim: geocodificación sobre OSM; el servidor público tiene política estricta de uso, no usarlo como backend de consultas masivas o aplicaciones operativas sin cumplir límites; considerar instancia propia. https://nominatim.org/ y https://operations.osmfoundation.org/policies/nominatim/
- openrouteservice: API con cuotas gratuitas sujetas a límites y planes; no se propone como dependencia crítica si el usuario exige que no se degrade al requerir un plan pagado. https://openrouteservice.org/

### OCR / extracción de texto
- Tesseract.js: OCR en navegador/Node con WebAssembly; repo https://github.com/naptha/tesseract.js. Candidato a prueba en navegador móvil; validar español, fotos inclinadas, placas y calidad, y consumo.
- Tesseract OCR (motor): https://github.com/tesseract-ocr/tesseract ; opción local/autoalojada, necesita integración/ejecución apropiada.
- PaddleOCR: https://github.com/PaddlePaddle/PaddleOCR ; capacidades OCR y modelos variados, requiere evaluar tamaño, rendimiento y despliegue; no es plug-in trivial para web GAS.
- OCR.space API: servicio con plan gratuito/cuotas, no asumir ilimitado ni libre de restricciones; revisar condiciones antes de integrar. https://ocr.space/ocrapi
- Google ML Kit Text Recognition: SDK móvil con modelos locales según plataforma; investigar integración Android nativa, no asumir que es directamente usable en una PWA. https://developers.google.com/ml-kit/vision/text-recognition

### Captura, escaneo y utilidades web
- ZXing: lector de códigos de barras/QR open source; https://github.com/zxing-js/library (JavaScript) y https://github.com/zxing/zxing (ecosistema).
- Browser APIs (camera, geolocation, offline storage): evitar proveedores si el navegador soporta capacidades; HTTPS, permisos, compatibilidad y políticas del dispositivo son requisitos.
- IndexedDB: almacenamiento local para órdenes en modo offline; diseñar sincronización y límites de almacenamiento.

### Notificaciones
- Web Push: estándar web, requiere servicio push y configuración del servidor; no es una API de envío ilimitado gratis universal. Evaluar primero notificación interna/polling controlado y push sólo si se establece infraestructura.
- WhatsApp Business, SMS y correo transaccional: normalmente dependen de proveedores, cuotas o cobros; no considerarlos gratuitos permanentes. Preferir canales internos y enlaces/acciones, y evaluar costos antes de adopción.

## 5. Repositorios OSS prioritarios para inspección técnica (no copiar sin revisar licencia)
- Tesseract.js — OCR web: https://github.com/naptha/tesseract.js
- PaddleOCR — OCR: https://github.com/PaddlePaddle/PaddleOCR
- OSRM — rutas: https://github.com/Project-OSRM/osrm-backend
- Valhalla — routing: https://github.com/valhalla/valhalla
- Leaflet — mapas web: https://github.com/Leaflet/Leaflet
- ZXing — QR/barcodes: https://github.com/zxing-js/library
- ERPNext — módulos de gestión/ERP: https://github.com/frappe/erpnext
- Odoo — Field Service (repositorio general; revisar licencia/edición y módulo): https://github.com/odoo/odoo
- Frappe Framework — framework modular: https://github.com/frappe/frappe

Antes de reutilizar: inspeccionar licencia exacta de versión, dependencia, mantenimiento, vulnerabilidades, compatibilidad, privacidad, tamaño, pruebas y si la funcionalidad está disponible en Community o depende de componentes comerciales.

## 6. Arquitectura sugerida para GOS (propuesta, no implementación)
- Catálogo de estados de orden y transición permitida, eventos de timeline y registro de actor.
- Reglas de asignación desacopladas del UI y parametrizadas; explicación del score.
- Modelo de recursos: técnico, sector, turno, skills, ausencias, capacidad, equipo/vehículo y restricciones.
- Módulo de ubicación: permisos, última ubicación conocida, antigüedad del dato, ETA y rutas; indicador explícito de ubicación desactualizada.
- Checklist/evidencias por plantilla y etapa, con política de almacenamiento pendiente de decisión.
- Outbox/cola local para offline, idempotencia y resolución de conflictos.
- Integración OCR con interfaz intercambiable, procesamiento local primero y confirmación humana.
- APIs/proveedores intercambiables; nunca acoplar GOS a un servicio con cuota gratuita que sea requisito de continuidad.
- Observabilidad: registro de fallos, estado de sincronización y diagnóstico, sin datos personales innecesarios.

## 7. Riesgos, condiciones y preguntas por resolver
1. Determinar mecanismo de almacenamiento de imágenes/evidencias compatible con la prohibición de Drive y evitar Base64 en Sheets.
2. Definir actualización de dashboard (polling de baja frecuencia, cambios incrementales o arquitectura Apps Script adecuada); evitar prometer realtime push sin soporte.
3. Verificar permisos/consumo de GPS en móviles, frecuencia y consentimiento operativo.
4. Prueba real de OCR en español con fotografías representativas y baja iluminación.
5. Confirmar licencia y límites de uso de mapas/datos, software y APIs.
6. No integrar APIs que exijan una cuenta de pago para sostener la operación sin alternativa.
7. Separar recomendación automática de asignación de decisión del despacho, al menos en primera etapa.

## 8. Próxima etapa
Realizar una inspección técnica más profunda y comparativa de repositorios (estructura, APIs, licencia, componentes reutilizables y pruebas), medir OCR y rutas con casos representativos, y priorizar los requisitos por dependencias, riesgo y beneficio. Este informe no constituye aprobación de implementación inmediata.
