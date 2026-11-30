# Investigación funcional, experiencia del técnico y plan de implementación FSM para GOS

Fecha: 2026-11-30  
Estado: investigación documentada y plan adaptado; implementación funcional pendiente.  
Contexto: despacho de técnicos dedicados a instalación, revisión, mantenimiento y atención de GPS vehicular.

## 1. Principio de diseño operativo

GOS debe ayudar al técnico a realizar bien su trabajo, no convertirse en una herramienta de vigilancia o presión constante. La plataforma debe organizar el trabajo, anticipar problemas, reducir pasos administrativos, conservar información útil y facilitar la coordinación. No debe perseguir al técnico con alertas, cronómetros, geolocalización permanente, comparaciones simplistas ni métricas usadas fuera de contexto.

Este principio no significa eliminar responsabilidad: deben existir procedimientos claros, calidad verificable, registro honesto de incidencias y cumplimiento de los pasos críticos. La diferencia es que el sistema debe apoyar y explicar, no hostigar. Debe distinguir retrasos causados por el técnico de esperas del cliente, tráfico, falta de repuestos, vehículo no disponible, diagnóstico complejo, errores de datos o fallos de conectividad.

**Regla de producto:** cada nueva función debe demostrar que reduce fricción o mejora coordinación, calidad, seguridad operativa o trazabilidad. Si solo aumenta vigilancia, carga de captura o presión sin mejorar el servicio, no se incorpora.

## 2. Cómo se investigará cada función

Para cada módulo F-34 a F-44, la investigación debe registrar:
- Estado real en GOS: implementado, parcial, defectuoso, ausente o no verificable; archivos, funciones, endpoints, datos y pantallas implicadas.
- Problema operativo concreto en instalaciones GPS que pretende resolver.
- Usuarios que interactúan: técnico, despacho, asesor, recepción, jefatura, administración y cliente.
- Flujo actual y flujo propuesto, con escenarios normales, excepciones y recuperación.
- Evidencia externa: manuales oficiales, foros, issues, reseñas y respuestas del proveedor. Cada afirmación debe enlazarse a su fuente, fecha y versión cuando exista.
- Opiniones y problemas de usuarios: separar petición, defecto, limitación, mala configuración y opinión; anotar impacto y solución/workaround.
- Requisitos de datos, UI, API, permisos, privacidad, rendimiento, móvil, offline, sincronización y observabilidad.
- Pruebas de aceptación, métricas, riesgos, dependencias, costo de mantenimiento y decisión: adoptar, adaptar, aplazar o descartar.

No se inferirá que una incidencia aislada es frecuente. Las reseñas comerciales se recopilarán con una muestra y método explícitos; nunca se inventarán puntuaciones ni consensos. Se contrastará lo encontrado con las experiencias diarias del personal de GOS.

## 3. Contexto existente que se debe reutilizar

Los siguientes elementos están documentados como parte del proyecto, pero cada uno debe auditarse contra el código y los datos vigentes antes de declarar su estado: OI y OT; agenda y turnos; sectores; técnicos y disponibilidad; rotación y asignación; trabajos extraordinarios; tipos de trabajo y tiempos base; recepción de vehículo; VIN, placa y cliente; historial de estados; Drive/evidencias heredadas; dashboard; reportes y métricas; PWA e IndexedDB; consulta técnica GPSpedia read-only.

Las nuevas funciones no deben crear órdenes paralelas, una agenda duplicada, un segundo catálogo de técnicos ni una fuente de verdad adicional. La interfaz nueva debe consumir y ampliar los servicios y modelos actuales. GPSpedia sigue siendo solo consulta técnica; no se escribe allí.

**Dependencia estructural:** F-33 (FindOrCreate, esquema declarativo, CONFIGURACIÓN, integridad y migraciones) debe resolverse antes de introducir nuevas hojas/columnas. También debe respetarse la restricción vigente de almacenamiento: no asumir que Drive puede usarse para nuevas evidencias; revisar y cumplir la política actual de no guardar documentos/archivos en Drive GOS y definir almacenamiento aprobado antes de ampliar adjuntos.

## 4. Requisitos transversales

1. Fuente de verdad única para órdenes, técnicos, agenda, vehículos, estados y configuración.
2. Integración con OI/OT y sus estados existentes; transiciones válidas y compatibles.
3. Operaciones idempotentes: reintentar no duplica orden, asignación, evento, evidencia, alerta ni movimiento.
4. Concurrencia controlada en agenda y escritura compartida de Sheets.
5. Móvil primero: pantallas claras, acciones grandes, formularios cortos, bajo consumo y sin scroll horizontal para tareas principales.
6. Offline honesto: guardar borradores/acciones permitidas localmente, mostrar pendiente de sincronización y conflictos; nunca afirmar que el servidor confirmó una acción que aún no llegó.
7. Permisos según rol y sector, sin revalidaciones redundantes de sesión; conservar validaciones de datos e integridad que evitan errores.
8. Configuración central validada para horarios, tiempos, radios, reglas, plantillas y alertas. No dispersar valores operativos en el código.
9. Registro de cambios relevante, con actor y hora; correcciones sin borrar la historia.
10. Privacidad y proporcionalidad: recolectar solo lo necesario, explicar el uso y evitar seguimiento continuo.
11. Alternativa manual ante fallo de GPS, cámara, OCR, mapa, red o notificación.
12. No depender de APIs pagadas, cuotas gratuitas ni servicios externos indispensables sin alternativa operativa probada.
13. Medir rendimiento y confiabilidad en dispositivos reales de los técnicos; no solo en escritorio del desarrollador.
14. Las métricas deben mejorar planificación y soporte; no establecer rankings automáticos ni sanciones por velocidad sin contexto y revisión humana.

## 5. Fichas de investigación y requisitos por función

### F-34 — Consola visual de despacho
**Resultado esperado:** una vista operativa para que despacho vea órdenes pendientes, asignadas, en camino, llegadas, vehículos recibidos, finalizadas y canceladas; filtre y actúe sin abrir múltiples módulos.

**Comportamiento y requisitos:** consumir las OI/OT y agenda existentes; vistas de lista/calendario por sector y fecha; filtros por estado, tipo de trabajo, técnico y prioridad; búsqueda autorizada por ID, placa, VIN o cliente; detalle breve con hora, ubicación, vehículo, contacto permitido, servicio, técnico y alertas; acciones contextuales por rol; actualización incremental; indicador de datos en caché/sincronización; conflicto visible si otro despachador modificó la orden. En móvil, priorizar lista y acciones esenciales; mapa opcional, nunca bloqueo.

**Problemas a investigar:** tablero sobrecargado, filtros que se reinician, datos obsoletos, tarjetas duplicadas, asignación que desaparece, scroll horizontal, mapa lento, errores por concurrencia y acciones visibles para rol incorrecto.

**Pruebas:** 20/50/100 órdenes, cambio simultáneo de dos despachadores, refresco durante edición, conectividad intermitente, aislamiento sectorial y navegación móvil. Medir tiempo para encontrar/asignar una orden, errores y latencia.

### F-35 — Capacidad, habilidades y asignación explicable
**Resultado esperado:** recomendar técnicos elegibles respetando la operación real, sin romper rotación ni asignar a quien no puede atender.

**Comportamiento y requisitos:** primero filtrar elegibilidad; después puntuar. Considerar sector, turno, pausas, ausencias, carga, tipo de trabajo, habilidades requeridas, jornada restante, ubicación/tiempo de viaje, duración y ventanas de atención. Conservar reglas actuales de rotación y segundo trabajo; mostrar por qué se recomienda o excluye a cada técnico. Permitir decisión manual autorizada con motivo. Si nadie es elegible, informar y solicitar decisión; nunca usar un técnico arbitrario como fallback. Revalidar disponibilidad al confirmar.

**Problemas a investigar:** selección de técnico no disponible/de otro sector, fallback al último de una lista, favoritismo por velocidad, viajes subestimados, skills desactualizadas, doble reserva, rotación reiniciada y falta de explicación.

**Pruebas:** técnicos fuera de turno, ausencias parciales, sectores distintos, segunda orden, trabajo extraordinario, nadie elegible, dos asignaciones simultáneas y variaciones de duración. Medir reasignaciones, kilómetros/tiempo de traslado, equidad de carga y aceptación de sugerencias.

### F-36 — Timeline e historial de eventos de orden
**Resultado esperado:** reconstruir el ciclo de cada OI/OT y entender cambios sin depender de memoria o conversaciones informales.

**Comportamiento y requisitos:** mostrar creación, asignación, aceptación, cambio de técnico, salida, llegada, recepción, inicio/pausa/reanudación, pruebas, entrega, cierre, cancelación y correcciones. Evento con ID único, orden, actor, rol, hora de servidor, hora cliente si offline, tipo, resultado, motivo y clave de idempotencia. Corrección mediante nuevo evento compensatorio; no editar/borrar eventos confirmados desde la interfaz común. Registrar sincronización posterior.

**Problemas a investigar:** eventos duplicados, hora de móvil incorrecta, actor ambiguo, cambios sin explicación, registros borrados y exceso de ruido técnico.

**Pruebas:** doble clic, reintento offline, reloj incorrecto, cambio de técnico, corrección de estado y reconstrucción cronológica. El timeline debe ser legible para el técnico y suficientemente detallado para resolver incidencias.

### F-37 — Checklists por servicio y etapa
**Resultado esperado:** recordar los pasos críticos de una instalación/revisión sin convertir la pantalla en un formulario interminable.

**Comportamiento y requisitos:** listas distintas según instalación, revisión por falla, traspaso, desinstalación o mantenimiento; etapas de recepción, instalación, pruebas y entrega. Ítems obligatorios solo cuando previenen un error real; respuesta sí/no/no aplica, comentario y evidencia cuando corresponda. Progreso visible, guardado parcial y uso offline. Plantilla versionada: los cambios futuros no alteran una OT ya iniciada. Bloquear cierre solo ante requisitos críticos; excepciones justificadas quedan auditadas.

**Problemas a investigar:** formularios largos/repetidos, pasos no aplicables, obligatoriedad excesiva, fotos sin asociación, imposibilidad offline y cambios de plantilla durante un trabajo.

**Pruebas:** cada tipo de servicio, omisión crítica, No aplica, excepción, cambio de versión y sincronización offline. Medir omisiones, tiempo adicional de captura y retrabajo.

### F-38 — Historial de vehículo y GPS instalado
**Resultado esperado:** consultar qué equipo se instaló en un vehículo, qué trabajo se realizó, quién lo atendió y qué incidencias hubo.

**Comportamiento y requisitos:** enlazar vehículo/VIN/placa, cliente, OI/OT, técnico, fecha, servicio, dispositivo GPS, serial/IMEI, SIM y resultado de pruebas. Distinguir activo, retirado, sustituido, defectuoso, devuelto y pendiente de verificación. Alertar si existe instalación previa relevante. Resolver VIN dudoso con confirmación humana; no fusionar registros por similitud.

**Problemas a investigar:** VIN incorrecto, vehículos duplicados, serial repetido, equipo retirado que sigue activo, historial incompleto y exposición innecesaria de IMEI/SIM.

**Pruebas:** historial de varios equipos por vehículo, reemplazo, traspaso, VIN corregido y búsqueda por serial. Confirmar que no se mezclen clientes/vehículos.

### F-39 — Tiempos por etapa
**Resultado esperado:** planificar con tiempos realistas y detectar dónde se pierde tiempo sin presionar injustamente al técnico.

**Comportamiento y requisitos:** separar traslado, espera, recepción, ejecución, pruebas, pausa y entrega. Las revisiones por falla no tendrán duración rígida. Permitir motivos de espera: cliente, vehículo, repuesto, autorización, tráfico, diagnóstico u otros configurables. Mostrar estimado frente a real, sin ranking punitivo. Ajustes de tiempos base requieren permiso y trazabilidad; las métricas se agregan al cerrar, sin recalcular todo el histórico.

**Problemas a investigar:** cronómetros olvidados, pausas no cerradas, tiempo de espera contado como ejecución, promedios sesgados, casos complejos penalizados y manipulación de marcas de tiempo.

**Pruebas:** pausa/reanudación, cambio de técnico, cruce de medianoche, offline, sesión abierta y revisión sin tiempo fijo. Medir precisión de estimación y proporción de tiempo atribuible a causas externas.

### F-40 — Ubicación contextual y geocerca
**Resultado esperado:** apoyar navegación, llegada y asignación cuando sea útil, sin rastrear al técnico continuamente.

**Comportamiento y requisitos:** solicitar ubicación solo al ejecutar acciones operativas justificadas; registrar precisión, antigüedad, hora y distancia en metros. La geocerca es una señal auxiliar, no prueba de recepción o finalización. Si permiso/GPS no disponible o precisión deficiente, permitir marcar llegada manualmente con motivo. No capturar ubicación fuera del contexto de trabajo ni impedir completar una orden por fallo de GPS.

**Problemas a investigar:** deriva en interiores, ahorro de batería, permisos denegados, lecturas antiguas, unidades metros/kilómetros inconsistentes, radios excesivos y falsa llegada.

**Pruebas:** estacionamiento, edificio, zona rural, coordenadas antiguas, baja precisión, permiso denegado y saltos imposibles. Medir falsos positivos/negativos y batería.

### F-41 — Alertas operativas
**Resultado esperado:** informar a la persona que puede actuar, no interrumpir a todos por cada cambio.

**Comportamiento y requisitos:** alertas de asignación/cambio, retraso relevante, ausencia, bloqueo, evidencia crítica faltante y fallo de sincronización. Cada alerta indica orden, motivo, prioridad, destinatario y acción. Agrupar y deduplicar eventos; caducar avisos informativos; persistir avisos críticos hasta atención. La notificación externa es secundaria: el centro de alertas dentro de GOS es la referencia.

**Problemas a investigar:** fatiga de notificaciones, duplicados, retraso de entrega, destinatarios incorrectos, alertas que no caducan y push bloqueado.

**Pruebas:** ráfagas de eventos, cambios de responsable, push denegado, reintentos y alertas vencidas. Medir avisos por usuario/día, atención y duplicidad.

### F-42 — Materiales y dispositivos
**Resultado esperado:** identificar qué GPS, SIM y accesorios se usaron, devolvieron o quedaron pendientes por OT.

**Comportamiento y requisitos:** trazabilidad por orden con estados solicitado, reservado, entregado, instalado, defectuoso, sustituido, devuelto y faltante. Asociar serial/IMEI, SIM y responsable. Evitar que el mismo dispositivo figure instalado simultáneamente en dos vehículos, salvo corrección auditada. No simular inventario global: stock formal requiere definir fuente oficial y custodio.

**Problemas a investigar:** serial mal capturado, equipo asignado a OT equivocada, SIM intercambiada, devolución no registrada, doble instalación lógica y diferencia con inventario físico.

**Pruebas:** entrega, instalación, reemplazo, devolución, equipo defectuoso, serial duplicado y ajuste autorizado.

### F-43 — Cámara, QR y OCR asistido
**Resultado esperado:** reducir escritura manual y facilitar evidencias, sin que una lectura automática incorrecta se convierta en dato oficial.

**Comportamiento y requisitos:** abrir cámara solo bajo acción del usuario y liberar todos los tracks al salir/cambiar cámara; lector QR con encuadre y fallback manual; OCR asíncrono, cancelable, editable y confirmado por el técnico. No bloquear la interfaz. Medir en teléfonos reales; usar recursos offline solo si su descarga/tamaño y licencia son aceptables. No enviar imágenes a terceros sin política y alternativa aprobadas.

**Problemas públicos registrados:** Tesseract.js #611 reporta lentitud móvil; #148 latencia; #101 dudas de idioma/modelos offline. ZXing #42 reporta UI entrecortada al escanear vídeo; #514 problemas de reinicio/cambio de cámara en Firefox móvil; #474 dificultad con códigos pequeños. Son casos individuales, no estadísticas.

**Pruebas:** etiquetas GPS, VIN, seriales y QR pequeños con reflejos, baja luz, desenfoque, cámara cambiada, permiso denegado y navegador móvil. Medir tasa de corrección humana, latencia y fluidez. OCR no puede confirmar VIN/IMEI por sí solo.

### F-44 — Portal de cliente por QR
**Resultado esperado:** permitir consultar el avance de la orden propia y la información que la empresa autorice, sin abrir el sistema interno.

**Comportamiento y requisitos:** token aleatorio no predecible ligado a una orden; consulta de solo lectura; respuesta con lista blanca de campos; revocación/regeneración; interfaz móvil. Mostrar estado y evidencia autorizada. No exponer notas internas, IMEI, SIM, cableado, ubicación personal del técnico ni datos de otras órdenes.

**Problemas a investigar:** QR manipulable, enumeración de IDs, tokens permanentes filtrados, fotos públicas, estado desactualizado y página móvil lenta.

**Pruebas:** token alterado/revocado, orden ajena, navegador privado, caché, acceso directo a evidencias y datos que deben permanecer ocultos. Revisar portal.html y contrato actual antes de rediseñar.

## 6. Hallazgos públicos concretos y cómo afectan el diseño

| Fuente | Reporte del usuario | Requisito/prueba que se deriva |
|---|---|---|
| [ERPNext #17034](https://github.com/frappe/erpnext/issues/17034) | Se solicita registrar visitas de mantenimiento cuando el técnico pierde conectividad. | Outbox, borradores locales, reintentos, idempotencia, conflictos y estado visible de sincronización. |
| [Tesseract.js #611](https://github.com/naptha/tesseract.js/issues/611) | Lentitud OCR en entorno móvil. | Medir en hardware real, procesar asíncrono, reducir imagen y ofrecer captura manual. |
| [Tesseract.js #148](https://github.com/naptha/tesseract.js/issues/148) | Latencia de reconocimiento. | OCR solo se adopta si reduce tiempo/error frente a escritura manual. |
| [Tesseract.js #101](https://github.com/naptha/tesseract.js/issues/101) | Dudas de configuración de idioma/recursos offline. | Probar descarga, idioma y funcionamiento sin red; no prometer offline sin verificar assets. |
| [ZXing JS #42](https://github.com/zxing-js/library/issues/42) | Interfaz entrecortada durante decodificación de vídeo en PWA móvil. | Limitar carga/FPS, no bloquear hilo principal y probar gama media. |
| [ZXing JS #514](https://github.com/zxing-js/library/issues/514) | Reinicio/cambio de cámara problemático en Firefox móvil. | Gestionar permisos/tracks/cierre del stream y probar navegadores. |
| [ZXing JS #474](https://github.com/zxing-js/library/issues/474) | Dificultad para leer códigos pequeños. | Mejorar encuadre/zoom opcional y fallback manual. |

Estos issues son ejemplos de problemas reportados; no permiten afirmar prevalencia ni satisfacción general. La revisión previa no reunió una muestra comparable de reseñas comerciales actuales de G2/Capterra/App Stores. Esa recopilación queda como trabajo explícito: producto, fecha, plan/versión, reseña, tema, evidencia y limitación.

## 7. Plan por fases de implementación adaptado a GOS

### Fase 0 — Corregir cimientos y riesgos ya detectados
- Resolver F-33: esquema declarativo, FindOrCreate idempotente, encabezados, CONFIGURACIÓN, integridad, relaciones, migraciones y prueba desde hoja vacía.
- Auditar y priorizar defectos existentes de geocerca/unidades, cachés PWA, elegibilidad de asignación, expiración de propuestas, URL/token QR y seguimiento GPS.
- Confirmar almacenamiento permitido para evidencias, evitando asumir Drive; auditar BackupManager conforme a la restricción vigente.
- Mapear OI/OT, agenda, estados, técnicos, sectores, usuarios, configuración y todos sus consumidores.
**Gate:** no crear hojas ni módulos nuevos hasta validar F-33 y contratos de datos.

### Fase 1 — Trazabilidad que ayuda al técnico
- F-36 timeline como registro común de cambios.
- F-38 historial de vehículo/GPS y relación de equipos.
- F-37 checklists breves por tipo de servicio y etapa, con solo pasos críticos obligatorios.
**Resultado:** la información acompaña al técnico y evita repetir diagnósticos/preguntas; no crea burocracia.

### Fase 2 — Despacho útil y explicable
- Corregir primero el motor existente F-35: elegibilidad, sector, turnos, ausencias, rotación, viajes y carga.
- Incorporar explicación y despacho manual con motivo.
- Implementar F-34 como una vista del mismo modelo de órdenes/agenda, priorizada en vivo, con lista móvil y mapa opcional.
**Resultado:** jefatura ve y coordina; el técnico recibe información clara y estable, sin reasignaciones silenciosas.

### Fase 3 — Operación móvil tolerante a conectividad
- Outbox transversal y estados de sincronización.
- Checklists y acciones permitidas offline.
- F-43 cámara/QR primero; OCR solo tras benchmark real.
- F-40 ubicación contextual con alternativa manual y sin tracking permanente.
**Resultado:** menos pérdida de información y menos tareas repetidas por falta de señal.

### Fase 4 — Planificación y coordinación
- F-39 tiempos por etapa, separando causas controlables y externas.
- F-41 alertas agrupadas, deduplicadas y accionables.
- F-42 trazabilidad de dispositivos/materiales por OT; inventario formal solo si se define responsable y fuente.
**Resultado:** mejores estimaciones, menos llamadas de seguimiento y mejor trazabilidad.

### Fase 5 — Transparencia con cliente
- Auditar portal y token actual.
- F-44 portal QR con campos permitidos, revocación y pruebas de privacidad.
**Resultado:** el cliente consulta su orden sin depender de llamadas y sin acceder a información interna.

### Fase 6 — Piloto y expansión
- Pilotear por un sector y un grupo de técnicos.
- Comparar línea base antes/después y entrevistar a técnicos, despacho, recepción y asesores.
- Corregir fricciones y solo después ampliar al resto de sectores.
**Gate de salida:** evidencia de mejora operativa y experiencia del técnico; ausencia de regresiones críticas y aceptación de usuarios.

## 8. Métricas que no deben convertirse en presión

Medir tiempo de asignación, reasignaciones, viajes, puntualidad, tiempos por etapa, retrabajos, omisiones críticas, fallos offline, alertas duplicadas, errores de lectura y consultas QR. Siempre contextualizar por tipo de servicio, zona, tráfico, disponibilidad del vehículo, espera de cliente/repuestos y complejidad del diagnóstico.

No publicar rankings individuales automáticos ni usar un promedio aislado para evaluar rendimiento. Mostrar tendencias y causas para mejorar planificación, capacidad, capacitación y procesos. El técnico debe poder registrar una incidencia o explicar una demora sin que el sistema lo penalice automáticamente.

## 9. Diario de experiencia del técnico instalador

Se crea un diario vivo en `diario_tecnico_instalador.md`. Cada vez que el usuario relate en esta conversación una experiencia personal relacionada con su trabajo como técnico instalador GPS, se deberá preparar y registrar una entrada nueva en ese archivo del repositorio, sin pedir que repita la experiencia ni limitarse a responder en el chat.

**Cómo redactar cada entrada:** resumir la idea con palabras claras, no transcribir literalmente. Conservar fecha del evento si se conoce, contexto, tipo de vehículo/servicio, qué ocurrió, pasos relevantes, dificultad real, causa conocida o hipótesis diferenciada, cómo lo resolvió, impacto en tiempo/calidad/cliente/seguridad y aprendizaje. Si falta un dato, omitirlo o marcarlo como no indicado; nunca inventarlo.

**Conversión en mejoras:** separar observación, problema, causa probable, necesidad del técnico, propuesta funcional, prioridad, dependencias y prueba que demostraría la mejora. Relacionar la experiencia con F-34..F-44 o abrir un requisito nuevo si no encaja. No convertir automáticamente una experiencia aislada en regla universal: buscar patrones en entradas posteriores y validar con otros escenarios.

**Norma de trato y diseño:** GOS debe ser una herramienta de apoyo y coordinación, no un supervisor que hostigue. Evitar rastreo continuo, alertas repetitivas, cronómetros punitivos, formularios innecesarios, rankings simplistas y solicitudes de actualización que interrumpan una instalación. Mantener controles razonables de calidad, seguridad, evidencia y responsabilidad; registrar excepciones y causas con neutralidad. Diseñar con el técnico, no contra el técnico.

**Privacidad del diario:** no registrar nombres completos, teléfonos, placas, VIN, direcciones, identificadores de clientes o seriales reales salvo necesidad demostrada y autorización; usar descripciones generales o datos anonimizados. No registrar información de terceros que no sea necesaria. El diario se utiliza para mejorar GOS, no para evaluar o sancionar al técnico.

**Plantilla de entrada:**

```markdown
## YYYY-MM-DD — Título breve
- Contexto y tipo de trabajo:
- Situación observada:
- Dificultad o necesidad del técnico:
- Resolución aplicada:
- Impacto en tiempo, calidad o cliente:
- Hallazgo/aprendizaje:
- Mejora propuesta para GOS:
- Módulo/requisito relacionado:
- Validación pendiente:
```

El diario comienza sin experiencias inventadas. La primera entrada se agregará cuando el usuario comparta su primer evento.

## 10. Entregables que deben mantenerse en el repositorio

- Este documento como plan rector de investigación y adaptación.
- `diario_tecnico_instalador.md` como registro evolutivo de experiencias de campo.
- `arquitectura_estructura_GOS.md` para árbol real, hojas, columnas, relaciones y configuración, actualizado tras verificar cada cambio.
- `plan_de_trabajo_gos.md`, `tareas_pendientes.txt`, `Auditoria.txt`, `ChangesLogs.txt` y `checkpoint.md` sincronizados con el estado real.
- Cada investigación deberá incluir fuentes fechadas, limitaciones, requisitos aceptados/descartados, plan por fases y pruebas.

## 11. Siguiente paso

Continuar la auditoría técnica de F-33 y del esquema/consumidores reales, sin saltar a nuevas implementaciones. Después, avanzar por las fases anteriores. El tablero F-34 es prioridad funcional aprobada, pero depende de corregir cimientos e integridad del modelo. Esta documentación no declara funciones implementadas ni pruebas runtime ejecutadas.