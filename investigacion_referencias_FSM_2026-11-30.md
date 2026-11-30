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


---

# Ampliación de investigación comparativa — 2026-11-30
Estado: revisión documental de plataformas y de incidencias públicas; no equivale a encuesta representativa ni a prueba de GOS.

## 9. Comparación funcional orientada a GOS

| Plataforma | Funciones de referencia | Adaptación útil | Límites/decisión |
|---|---|---|---|
| Salesforce Field Service | Consola de despacho, mapa/agenda, recursos, territorios, skills, disponibilidad, ventanas, optimización, órdenes, activos y movilidad | Tablero, reglas de elegibilidad, habilidades, ETA y calendario | Comercial empresarial; tomar patrones, no replicar complejidad/licencias. |
| Dynamics 365 Field Service | Work orders, incident types, booking, recursos, skills, territories, schedule board, activos, inspecciones y app móvil/offline | Plantillas por servicio, agenda, historial, inspecciones y offline | Dependencia del ecosistema Microsoft y planes/licencias; validar disponibilidad por edición. |
| ServiceTitan | Despacho visual, calendario, seguimiento, historial cliente, cotizaciones, pagos, inventario y reportes | Dashboard, trazabilidad, estado/ETA y métricas | Enfocado en contratistas HVAC/plomería/electricidad; propietario y con procesos comerciales que GOS no requiere. |
| Jobber | Agenda, asignación, ficha de trabajo, checklists, cotizaciones, facturación, portal y recordatorios | Flujo móvil simple, ficha de orden y checklist | SaaS con límites por plan; CRM/facturación no son prioridad. |
| Odoo Field Service | Tareas de campo, planificación, mapa, worksheets, tiempos, materiales, firma e inventario | Checklists, tiempos, materiales y entrega | Personalización y mantenimiento pueden elevar costo; confirmar edición/licencia de cada módulo. |
| ERPNext/Frappe | Visitas de mantenimiento, activos, incidencias, stock, timesheets, asignaciones, workflows y formularios | Modelo de datos, historial, materiales y flujos auditables | OSS/autoalojable, pero el flujo móvil/offline no debe darse por resuelto. |

Funciones útiles identificadas:
1. Consola de despacho por estados, calendario y mapa opcional.
2. Planificación por turno, pausas, ausencias, skills, duración, viaje, carga y ventanas.
3. Recomendación explicable; el despachador confirma o modifica.
4. Reprogramación con detección de conflictos e impacto sobre otras órdenes.
5. Checklists por plantilla/etapa con resultados, notas, fotos y bloqueos.
6. Timeline de eventos con actor y fecha.
7. Historial de vehículo, dispositivo, serial/IMEI, instalación e incidencias.
8. Separación de traslado, espera, trabajo efectivo y pausa.
9. Geocerca contextual con precisión, antigüedad y excepciones; nunca prueba infalible.
10. Portal QR con información autorizada.
11. Trazabilidad de materiales/equipos; inventario formal solo al definir fuente.
12. Indicadores contextualizados: puntualidad, tiempos, retrabajo, primera visita, bloqueos y checklist.
13. Alertas agrupadas y deduplicadas.
14. Excepciones auditables para cancelación, reapertura, reasignación y cierre.

## 10. Opiniones de usuarios y problemas públicos

La evidencia de esta ampliación procede de incidencias y solicitudes públicas de GitHub. Son casos individuales, no una muestra estadística ni una puntuación de satisfacción.

### ERPNext
Issue #17034, “Maintenance Visit/ Schedule Doctype Offline”: un usuario explica que los técnicos pierden conectividad y no pueden registrar visitas. Abierto y etiquetado en el área de servicios/móvil.
Implicación GOS: Outbox, borradores locales, reintentos, idempotencia y resolución de conflictos desde el diseño.
Fuente: https://github.com/frappe/erpnext/issues/17034

### Tesseract.js
Issue #611 reporta OCR lento en aplicación móvil; #148 describe latencia de 18–21 segundos en una prueba; #101 pregunta por uso offline y modelos/idiomas personalizados.
Implicación: OCR opcional y asíncrono, medir en móviles reales, cargar modelos bajo demanda, reutilizar workers, reducir imagen y permitir corrección manual. Nunca bloquear recepción ni aceptar VIN/placa como dato confirmado automáticamente.
Fuentes: https://github.com/naptha/tesseract.js/issues/611 ; https://github.com/naptha/tesseract.js/issues/148 ; https://github.com/naptha/tesseract.js/issues/101

### ZXing JavaScript
Issue #42 reporta UI entrecortada durante decodificación continua de vídeo; #514 describe fallo al reiniciar/cambiar cámara en Firefox móvil; #474 reporta dificultad con códigos pequeños por tamaño/enfoque.
Implicación: inicio/parada explícitos, liberar MediaStream, gestionar permisos/cambio de cámara, fallback manual y probar Chrome/Firefox/Android/iOS. No mantener decodificación continua si no es necesaria.
Fuentes: https://github.com/zxing-js/library/issues/42 ; https://github.com/zxing-js/library/issues/514 ; https://github.com/zxing-js/library/issues/474

Los reportes no demuestran que estas herramientas sean defectuosas en general. Se traducen en escenarios de aceptación para GOS: desconexión, latencia OCR, CPU móvil, ciclo de vida de cámara y diferencias de navegador.

## 11. Requisitos técnicos nuevos

### F-34 — Consola visual de despacho
- Tablero por estados, calendario y mapa opcional; filtros sector/fecha/prioridad/técnico/tipo.
- Asignar, reasignar y reprogramar con permisos y confirmación.
- Actualización incremental sin perder filtros, scroll ni foco.
- Vista compacta móvil; aislamiento de sector validado en servidor.
- Aceptación: cambios concurrentes no duplican tarjetas ni muestran órdenes de otro sector sin permiso.

### F-35 — Capacidad, skills y asignación explicable
- Técnico: sector, turno, jornada, pausas, ausencias, skills y disponibilidad.
- Orden: prioridad, ubicación, ventana, duración y requisitos.
- Excluir no elegibles antes del score; explicar carga, viaje, duración, skill y prioridad.
- Replanificación muestra conflictos; despacho manual autorizado requiere motivo.
- Aceptación: nunca asignar fuera de turno, con ausencia o sin habilidad requerida; si no hay candidato, indicar “sin técnico disponible”.

### F-36 — Timeline inmutable de orden
- Eventos con ID, orden, actor, hora servidor, acción y metadatos mínimos.
- No sobrescribir historial; corregir mediante evento compensatorio.
- Aceptación: reconstruir quién cambió estado, asignación, horario o excepción.

### F-37 — Checklists versionados
- Plantillas por servicio/etapa; ítems obligatorios, resultados, notas y evidencia.
- Bloquear cierre normal ante faltantes; excepciones auditables.
- Mantener versión/snapshot usada por cada orden.

### F-38 — Historial de vehículo y equipo
- Relacionar vehículo, cliente, orden, dispositivo/serial, técnico, fechas e incidencias.
- Búsqueda y detección de duplicados con IDs estables; permisos por rol.
- No modificar órdenes cerradas.

### F-39 — Medición y calibración de tiempos
- Separar traslado, espera, ejecución, pausa y total.
- Reportes por tipo/vehículo/sector; sugerencias no cambian CONFIGURACIÓN sin aprobación.
- Manejar eventos offline e intervalos incompletos.

### F-40 — Ubicación contextual/geocerca
- Ubicación solo durante contexto operativo autorizado y con permiso visible.
- Guardar precisión y antigüedad; distancia siempre en metros.
- Geocerca como señal auxiliar; excepciones para GPS denegado/impreciso.
- No seguimiento permanente en segundo plano ni bloqueo automático por fallo de GPS.

### F-41 — Alertas internas
- Asignación no aceptada, retraso, bloqueo, ausencia, evidencia faltante y sincronización fallida.
- Deduplicación, agrupación, prioridad, caducidad y registro.
- Canales externos opcionales; sin dependencia de APIs pagas/cuotas.

### F-42 — Materiales y dispositivos por orden
- Trazar solicitado, reservado, entregado, instalado/usado, defectuoso, devuelto y faltante.
- Serial/IMEI y vínculo orden/vehículo.
- Inventario contable formal bloqueado hasta definir fuente y responsable.

### F-43 — Resiliencia de cámara, QR y OCR móvil
- Ciclo de vida seguro de cámara, liberación de pistas, cambio de cámara y fallback manual.
- Probar permisos, reinicio, QR pequeño y navegadores/dispositivos.
- OCR opcional/local/asíncrono, worker reutilizable, límite de tamaño y resultado editable confirmado por persona.
- Medir latencia/consumo en dispositivos reales; OCR nunca autoritativo.

### F-44 — Portal QR y privacidad
- QR no predecible, consulta limitada a una orden y campos autorizados.
- Protección contra enumeración, manipulación, expiración y acceso cruzado.
- Evidencias filtradas por etapa y permisos.

## 12. Priorización
Núcleo: F-34 a F-39 y F-41. Alta móvil: F-43 y Outbox. F-40 contextual con controles de privacidad. F-42 inicia con trazabilidad de dispositivos; inventario formal condicionado. F-44 refuerza el portal ya requerido. No adoptar como dependencia plataformas SaaS, APIs de cuota gratuita, geolocalización permanente ni OCR autoritativo.

## 13. Pruebas derivadas
- Offline: capturar checklist/evento/evidencia, cerrar temporalmente app, reconectar y sincronizar una sola vez.
- OCR: foto clara, inclinada, oscura, reflejo, baja resolución y móvil de gama baja; medir y confirmar manualmente.
- Cámara/QR: permiso denegado, frontal/trasera, cambio, reinicio, Firefox/Chrome, QR pequeño y sin enfoque.
- Despacho: dos despachadores concurrentes, técnico que deja de estar disponible, cambio de turno y ausencia de candidatos.
- Geocerca: precisión baja, coordenada antigua, GPS denegado, límites en metros y modo offline.
- Auditoría: reasignación, pausa, reapertura, excepción y cambios de evidencia.

## 14. Límites y siguientes verificaciones
- Capacidades comerciales se basan en la comparación de producto previamente documentada; precios, planes y ediciones deben verificarse antes de contratar.
- No se verificaron reseñas actuales de G2, Capterra o tiendas de aplicaciones en esta sesión; no se inventan calificaciones ni porcentajes.
- Antes de implementar: auditar código/contratos, validar modelo de datos, prototipar con datos ficticios y medir en dispositivos reales.
