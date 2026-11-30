# Auditoría integral de requerimientos — GOS
Fecha: 2026-11-29
Repositorio: infogpstech/GPS_operaciones
Rama auditada: v1_work
Commit auditado: 58505970be515038940dbcbea36dd97e43fa7239
Rama base protegida: main (sin modificaciones)

## 1. Alcance y método

Se contrastaron los requerimientos acumulados desde PRIMERO hasta VEINTEAVO de Instrucciones.txt, las matrices anteriores de Auditoria.txt y tareas_pendientes.txt, el plan existente y el código de la rama.

Archivos inspeccionados directamente:
- Normativa: Instrucciones.md.
- Historial de requerimientos: Instrucciones.txt.
- Auditorías y tareas: Auditoria.txt, tareas_pendientes.txt.
- Documentación: README.MD, checkpoint.md, plan_de_trabajo_gos.md, ChangesLogs.txt.
- Frontend: main.js (6,398 líneas), index.html, Interfaces/vistas/style.css (1,012 líneas), Interfaces/HTML/portal.html, portal.html.
- Backend: services/gos/gos-core.js (3,325 líneas), services/gos/despachador.js.
- Motores: todos los archivos de Motores de negocio/.
- Infraestructura y utilidades: service-worker.js, manifest.json, Utilidades/api-config.js, Utilidades/helpers.js, migracion.html.

La revisión fue estática, por archivo, función y flujo relacionado, con referencias a líneas concretas. No se ejecutó la aplicación desplegada ni se accedió a datos reales de Sheets/Drive. Por tanto, los hallazgos de código son verificables en la rama, pero las pruebas de navegador, PWA, Apps Script, concurrencia real y datos de producción siguen pendientes. No se declara certificación funcional al 100 %.

### Convenciones de estado
- Cumplido: la implementación existe y la evidencia revisada coincide con el requisito.
- Parcial: existe una parte funcional, pero faltan requisitos, validaciones o pruebas.
- No cumplido: la función no existe o el flujo no satisface lo solicitado.
- Defectuoso: existe, pero contiene un error que afecta el resultado.
- Mejora: funciona en lo básico, pero hay una mejora técnica aconsejable.
- Dependencia pendiente: requiere archivos, URLs o contratos aún no entregados.

## 2. Matriz de cobertura histórica: PRIMERO a VEINTEAVO

| Bloque | Estado | Dictamen de auditoría |
|---|---|---|
| PRIMERO — procedimiento de desarrollo | Cumplido como documentación; cumplimiento histórico irregular | Instrucciones.md existe y contiene el procedimiento obligatorio. Auditorías anteriores declararon 100 % sin evidencia y fueron contradichas posteriormente por el propio historial. Esta auditoría corrige ese problema. |
| SEGUNDO — dashboard inicial y recepción | Parcial | Existe dashboard por rol y formulario con 11 categorías, fotos, anotación de daños y firmas. La calidad de imagen no valida realmente el encuadre y llama nitidez a una medición de contraste promedio. |
| TERCERO — integración OT, comprobante, QR y portal | Parcial | Se genera comprobante, QR y portal público; backend valida token y limita datos. Hay fallback de token predecible tok_ + ID cuando falta token guardado, que backend rechazará. El QR usa origin + /portal.html y puede perder el subdirectorio en GitHub Pages de proyecto. |
| CUARTO — tickets, estados, firmas, historial y dashboards | Parcial | Existen estados, firmas, historial de estados, historial de vehículo por VIN y vistas operativas/administrativas. No se comprobó máquina de estados estricta. OI/OT sigue incompleto en interfaz. |
| QUINTO — PWA independiente | Parcial con riesgo crítico | GOS tiene manifest, iconos, Service Worker y caché propia. Sin embargo, activate elimina todas las cachés del origen excepto la de GOS; puede borrar cachés de GPSpedia u otras aplicaciones del mismo dominio. El precache no incluye los PNG también declarados en manifest. |
| SEXTO — agenda y cupos | Parcial | Hay agenda, reservas, cupos extraordinarios, bloqueo temporal y actualización periódica. isExtraordinarySlot no clasifica como extraordinario 12:00-14:00 de lunes a viernes. |
| SEXTIMO — turnos, retrasos, seguimiento y retroalimentación | Parcial/defectuoso | Hay ubicación, detección de llegada/salida, estados y reasignación. Error de unidades en geocerca: calculateDistance devuelve metros, pero checkArrivalStatus compara con umbrales convertidos a kilómetros (0.2/0.3). La llegada puede no detectarse salvo a centímetros y la salida puede dispararse casi inmediatamente. No hay Outbox ni evidencia completa de retroalimentación. |
| OCTAVO — auditoría integral | Requisito de proceso | Exige cobertura completa y evidencia. Auditorías anteriores no cumplieron este criterio al marcar funciones como completas pese a stubs, fallos o ausencia de pruebas. |
| NOVENO — cobertura total | Requisito de proceso; incumplido por auditorías previas | Auditoría anterior afirmó cumplimiento total, pero matriz posterior y código demuestran omisiones. |
| DECIMO — roles y administración | Parcial/defectuoso | Existe RBAC frontend y controles en algunos handlers, pero sesión se restaura desde localStorage y backend acepta requestorUsername del cliente. La fuente de roles/usuarios es Users de GPSpedia. Segmentación por sector no se aplica uniformemente en backend. |
| ONCEAVI — geolocalización, persistencia y servicios | Parcial | Leaflet, geocodificación, ubicaciones guardadas, Drive propio y actualización de ubicación existen. Geocerca defectuosa; watchPosition se inicia antes de verificar sesión; separación de servicios por dominio no realizada. |
| DOCEAVO — pantalla inicial, navegación y agenda | Parcial | Existen navegación, agenda y dashboard, pero adaptación móvil real no implementada. |
| TRECEAVO — mejoras de agenda y reservas | Parcial | Existen reservas temporales, cupos extraordinarios y autocompletado. Persisten discrepancias en reglas extraordinarias, capacidad, sincronización y asignación. |
| CATORCEAVO — formulario unificado y borradores | Parcial | Existe flujo de OI/borrador y expiración desde getOrders. No se acredita expiración autónoma si nadie consulta órdenes. Falta probar obligatoriedad condicional de inventario, placa y selección de vehículo. |
| QUINCEAVO — separación OI/OT | Parcial | Backend genera OI, valida coincidencia de VIN y crea OT vinculada. No valida expresamente longitud de 17 caracteres. renderOrdersModule lista OI y no ofrece vista independiente para OT. |
| DIECISEISAVO — independencia, modularidad, offline, concurrencia y UI | Parcial | GOS tiene Spreadsheet, Drive y endpoint GOS_CORE propios. Users sigue en GPSpedia; consulta técnica backend es simulada; seis motores son stubs; no existe Outbox; no hay responsive móvil; servicios no separados por responsabilidad. |
| DIECISIETEAVO — auditoría y pendientes | Parcial | Los archivos existen, pero la matriz histórica contenía estados contradichos por el código. Se agrega matriz corregida. |
| DIECIOCHOAVO — plan ejecutable | Parcial | Existe plan_de_trabajo_gos.md, pero fase anterior de tokens complejos quedó obsoleta por VEINTEAVO. Se añade arquitectura objetivo y orden por dependencias. |
| DIECINUEVEAVO — continuidad | Parcial | Hay checkpoint y documentación. El archivo real es README.MD, no README.md; checkpoint debe reflejarlo. |
| VEINTEAVO — autenticación básica y GPSpedia read-only | No cumplido en código; requisito registrado | Login aún llama AUTH; usuarios se consultan/modifican en Users de GPSpedia; SHA-256 sin salt y acepta texto plano; no hay bloqueo temporal. Handler de consulta backend devuelve reglas simuladas, no catálogo real. Se cancela el diseño de tokens complejos. |

## 3. Hallazgos técnicos consolidados

### H-01 — Riesgo de borrar cachés ajenas
Severidad crítica. Archivo: service-worker.js, evento activate.
El código recorre caches.keys() y borra cualquier caché cuyo nombre no sea gos-pwa-cache-v3. Cache Storage pertenece al origen, no exclusivamente al Service Worker. Se debe borrar únicamente cachés con prefijo reservado de GOS.

### H-02 — Error de unidades en geocerca
Severidad crítica. main.js, checkArrivalStatus (líneas 357-397); Utilidades/helpers.js, calculateDistance.
La distancia Haversine retorna metros. El umbral se convierte a kilómetros y se compara directamente con metros. Corregir a una unidad única, preferiblemente metros, y agregar pruebas en 0, 50, 199, 200, 201, 299, 300 y 301 metros.

### H-03 — Motor de asignación no optimiza y puede elegir técnico de otra división
Severidad alta. Motores de negocio/despachador.js y services/gos/gos-core.js.
En el motor duplicado, getOptimalTechnicianForJob calcula score pero nunca compara ni actualiza minScore; asigna siempre el último técnico elegible y, si todos están indisponibles, devuelve technicians[0]. En handleAutoAssignTechnical, la rama de trabajo local selecciona desde la lista global tecnicos, no desde techsInSector; la lista normal no excluye indisponibilidades. La rotación especial no equivale a optimización por distancia, carga, habilidades y disponibilidad.

### H-04 — Módulos importados que son stubs
Severidad alta. agenda.js, planificacion.js, busqueda.js, sincronizacion.js, autenticacion.js y reportes.js contienen únicamente un objeto con nombre. main.js los importa, pero no delega la lógica en ellos. consultas.js sí contiene lógica sustancial. La arquitectura declarada no corresponde con la ejecutada.

### H-05 — Monolito frontend y estilos en línea
Severidad alta. main.js tiene 6,398 líneas, aproximadamente 328 KB y 480 atributos style=. UI, estado, eventos, lógica y peticiones están mezclados.

### H-06 — Autenticación, usuarios y contraseñas
Severidad alta. main.js y services/gos/gos-core.js.
Login llama AUTH; sesión se guarda en localStorage; CRUD de usuarios consulta/modifica Users de GPSpedia. hashPassword usa SHA-256 sin salt; verifyPassword acepta también contraseña en texto plano. No hay bloqueo temporal.
Ajuste de alcance: no implementar tokens complejos, refresh, revocación distribuida ni autenticación servicio-a-servicio. Mantener login básico, hash con salt y bloqueo temporal.

### H-07 — GPSpedia no está integrada según contrato nuevo
Severidad alta / dependencia pendiente. api-config.js, gos-core.js y consultas.js.
Frontend conoce endpoint CATALOG anterior y AUTH; configuración conserva WRITE, USERS y FEEDBACK. main.js usa AUTH, CATALOG y GOS_CORE; WRITE/USERS/FEEDBACK no se invocan desde main.js. No obstante, backend accede directamente a Users de GPSpedia. handleGetTechnicalConsultation no consulta CATALOG: produce Sí/No por reglas locales. Las nueve nuevas estructuras/URLs no están en el repositorio y son dependencia pendiente del usuario, no deben inventarse.

### H-08 — Evidencias no se guardan realmente como archivos de Drive
Severidad alta. gos-core.js y main.js.
Se crea estructura de carpetas Año/Mes/Orden, pero handleSaveVehicleReception serializa fotografías Base64, daños y calidad en celdas de Sheets. No se encontró flujo que suba fotos de recepción a subcarpetas Drive. Sheets debe guardar metadatos/IDs/URLs, no imágenes completas.

### H-09 — Calidad fotográfica incompleta
Severidad media-alta. main.js, líneas 3997-4089.
Nitidez se estima con desviación promedio de brillo/contraste, no detector de desenfoque. Encuadre aparece inicialmente como OK sin medición. Las imágenes se reducen a 400 px antes de analizarse. Validación parcial.

### H-10 — QR y portal dependen del despliegue
Severidad alta. main.js, gos-core.js y portal.html.
Backend valida token, pero frontend crea fallback predecible tok_ID si orden no tiene token. Backend lo rechazará si no está guardado. Construir URL con origin + /portal.html puede eliminar ruta base de GitHub Pages de proyecto. Probar QR real desde móvil.

### H-11 — Separación OI/OT incompleta
Severidad alta. main.js y gos-core.js.
Creación OT vinculada existe, pero módulo de órdenes muestra tabla OI. Falta vista OT, filtros, detalle independiente y trazabilidad. VIN coincide con OI pero no se valida explícitamente longitud 17.

### H-12 — Offline sin Outbox
Severidad alta. helpers.js, sincronizacion.js y main.js.
IndexedDB tiene stores orders, clients, locations y config. No hay cola durable de mutaciones, IDs idempotentes, reintentos/backoff ni reconciliación. Cambios de estado, recepción, foto o firma pueden perderse ante fallo de red.

### H-13 — Responsive móvil inexistente
Severidad alta. Interfaces/vistas/style.css.
No hay media queries de ancho para móvil; solo reglas de impresión. Navegación y tablas necesitan adaptación móvil.

### H-14 — LockService demasiado amplio y no certificado
Severidad media-alta. gos-core.js, doPost (2459-2541).
ScriptLock de 10 segundos se usa para casi todas las acciones, incluidas lecturas. getOrders y getSystemConfig tienen escrituras indirectas. Protege peticiones por doPost, pero serializa lecturas y no demuestra cobertura de otros puntos de entrada. Mock documentado; prueba concurrente real pendiente. Separar lecturas puras y mantenimiento.

### H-15 — Reglas extraordinarias y expiración
Severidad media-alta. helpers.js y gos-core.js.
isExtraordinarySlot omite 12:00-14:00 entre semana. Expiración de borradores se ejecuta al consultar órdenes; no se acredita disparador autónomo. Probar fechas, zona horaria, límites y abandono.

### H-16 — Validación de operaciones
Severidad alta. gos-core.js.
handleSaveOTDetails actualiza cualquier campo coincidente con encabezado recibido en updates; falta lista blanca. handleUpdateOrderStatus no aplica máquina de estados central. Añadir validación de tipos, IDs, tamaños y transiciones sin revalidar sesión en cada servicio.

### H-17 — Persistencia y carpetas Drive
Severidad media-alta. gos-core.js.
GOS dispone de Spreadsheet y carpeta raíz propios mediante propiedades con IDs de respaldo. Estructura de carpetas usa año/mes actual, no necesariamente fecha operativa de orden. Debe verificarse configuración y persistencia real de fotos, PDF y firmas.

### H-18 — Navegación y geolocalización
Severidad media. main.js.
watchPosition se inicia durante init, antes de comprobar sesión; puede solicitar ubicación antes del login y consumir batería. Activarlo después del login, solo para técnicos activos y detenerlo al cerrar sesión/finalizar trabajo. Manejar fallo de red.

### H-19 — Documentación y migración
Severidad media. README.MD y migracion.html.
README real es README.MD y conserva referencias/versiones antiguas (v0.4.0 y microservicios legacy). migracion.html simula progreso y rollback; no es una migración ejecutable ni prueba migración de usuarios.

### H-20 — Pruebas y certificación
No se encontró suite automatizada ni configuración de test/build. Faltan pruebas de navegador, móvil, Apps Script real, concurrencia, coexistencia PWA, Drive y flujo completo OI-OT-QR. Certificación pendiente.

## 4. Estado resumido de las capas anteriores

| Capa | Estado real |
|---|---|
| Infraestructura/PWA | Parcial: precache actualizado y .gitignore agregado; falta aislamiento de cachés y pruebas. |
| Backend/concurrencia/seguridad | Parcial: LockService en doPost; prueba real pendiente. Auth básica, hash+salt, lockout y migración no implementados. |
| Motores de negocio | Parcial: ConsultasEngine existe; despachador defectuoso; agenda, búsqueda, planificación, reportes, autenticación y sincronización son stubs. |
| Frontend/OI-OT/CSS | Parcial: recepción y vistas existen; OI/OT UI incompleta; main.js monolítico y estilos inline. |
| Móvil/offline | No cumplido: sin responsive real ni Outbox. |
| Certificación | No cumplido: pruebas reales y suite automatizada pendientes. |

## 5. Arquitectura objetivo propuesta

### Principios
1. GOS conserva Spreadsheet, Drive y servicio Apps Script propios.
2. GPSpedia se consume solo mediante las nueve estructuras/URLs read-only que entregará el usuario.
3. GOS mantiene órdenes, técnicos, agenda, turnos, asignación, despacho, seguimiento y tiempos.
4. Autenticación: login básico, hash con salt por usuario y bloqueo temporal. Sin tokens complejos ni revalidaciones repetitivas.
5. Modularidad por responsabilidad. No crear despliegues independientes que escriban concurrentemente al mismo Spreadsheet sin coordinación.
6. Validar datos, integridad, idempotencia y registrar eventos, sin repetir autenticación entre servicios.

### Dominios de servicio

| Servicio lógico | Responsabilidad |
|---|---|
| GOS-Auth | Login básico, hash+salt, bloqueo temporal y carga inicial de rol |
| GOS-Admin | Usuarios, roles, permisos, sectores y configuración |
| GOS-Orders | OI/OT, clientes, vehículos, VIN, estados e historial |
| GOS-Scheduler | Agenda, cupos, reservas, bloqueos, borradores, horarios y capacidad |
| GOS-Dispatch | Asignación/reasignación, disponibilidad, carga, habilidades, viajes y retrasos |
| GOS-Reception | Recepción, inspección, checklist, daños, firmas y comprobantes |
| GOS-Files | Fotos, PDF y evidencias en Drive, metadatos y enlaces |
| GOS-Reports | Rendimiento, horas extra, productividad, SLA y exportaciones |
| GOS-GPSpedia-ReadOnly | Adaptador de nueve consultas técnicas por entregar |

### Estructura de código recomendada

    services/gos/
      router.js
      shared/config.js
      shared/database.js
      shared/validation.js
      shared/locking.js
      shared/errors.js
      shared/audit-log.js
      auth/auth-service.js
      admin/admin-service.js
      orders/orders-service.js
      scheduler/scheduler-service.js
      dispatch/dispatch-service.js
      reception/reception-service.js
      files/files-service.js
      reports/reports-service.js
      integrations/gpspedia-readonly-client.js

    Motores de negocio/
      agenda.js
      planificacion.js
      despachador.js
      busqueda.js
      consultas.js
      sincronizacion.js
      reportes.js
      autenticacion.js

    Interfaces/
      HTML/
      vistas/
      modulos/dashboard/
      modulos/ordenes/
      modulos/agenda/
      modulos/recepcion/
      modulos/administracion/
      modulos/reportes/
      modulos/consulta/

La primera etapa debe ser modularización interna dentro del proyecto Apps Script GOS, con router único y capa compartida de persistencia/locking. ScriptLock de un proyecto no coordina proyectos Apps Script distintos. Si se requieren URLs independientes, servicios de lectura pueden separarse antes; escrituras deben pasar por una puerta de persistencia común o coordinación probada.

### Roles propuestos para revisar
- Administrador: usuarios, roles, configuración global, auditoría y reportes globales.
- Despachador: asignar/reasignar técnicos, organizar agenda, revisar capacidad, retrasos y ubicación; sin administración de cuentas.
- Jefe de división: administración y aprobaciones de su sector, métricas y disponibilidad.
- Asesor: crear OI, registrar solicitudes y reservar cupos.
- Recepción: recibir vehículo, validar información y emitir comprobantes.
- Técnico: trabajos asignados, estados, inspección, fotos y firmas.
- Desarrollador: configuración técnica y diagnóstico; no mezclar con administrador operativo.

Son propuestas de separación funcional. Antes de implementarlas deben cotejarse con roles existentes y migración de cuentas.

## 6. Funciones adicionales como benchmark

No se realizó búsqueda web en vivo porque no hay herramienta de navegación web disponible en este entorno. Las siguientes son referencias funcionales conocidas de plataformas del sector (por ejemplo Samsara/Motive para operaciones y seguimiento, Fleetio para mantenimiento e inspecciones, Onfleet para despacho y prueba de servicio); son ideas para evaluar, no requisitos aprobados ni afirmaciones sobre versiones actuales.

| Función candidata | Valor para GOS | Prioridad |
|---|---|---|
| Tablero de despacho en vivo | Trabajos por sector, técnico, estado, retraso, ETA y capacidad | Alta |
| Asignación por habilidades | Experiencia/certificación por tipo de instalación | Alta |
| ETA y ruta real | Tiempo por carretera, no solo distancia lineal | Alta |
| Checklist digital configurable | Lista por tipo de trabajo con campos obligatorios | Alta |
| Evidencia completa | Fotos antes/después, firma, ubicación y hora vinculadas a OT | Alta |
| Notificaciones al cliente | Técnico en camino, llegada, inicio, finalización y entrega | Media |
| SLA y alertas | Tiempo objetivo por etapa y órdenes atrasadas | Media |
| Reprogramación asistida | Proponer turnos/técnicos ante retraso o indisponibilidad | Media |
| Mantenimiento preventivo de flota propia | Recordatorios por fecha/kilometraje | Opcional |
| Inventario de GPS y accesorios | Equipos/arneses asignados por técnico y OT | Opcional, requiere aprobación |

No se recomienda agregar telemetría completa, combustible, conducción, facturación ni gestión financiera en esta fase: no son el objetivo actual de GOS.

## 7. Dependencias del usuario

1. Dos archivos con servicios/estructuras de consulta GPSpedia.
2. URL de consulta y métodos, parámetros y formato de respuesta.
3. Confirmación de las nueve estructuras y su relación con bloqueo, apertura y botón de pánico.

Hasta recibirlos no crear URLs ficticias, no simular resultados, no escribir en GPSpedia ni usar AUTH/WRITE/USERS/FEEDBACK para integración técnica.

## 8. Orden de ejecución recomendado

1. Corregir geocerca, asignación por sector/disponibilidad, reglas de cupos y token/URL QR.
2. Diseñar migración reversible de usuarios a GOS; después login básico, hash+salt y bloqueo temporal.
3. Corregir Service Worker para no borrar cachés ajenas y certificar coexistencia PWA.
4. Separar OI/OT en UI y completar máquina de estados, VIN y recepción.
5. Mover evidencias reales a Drive; Sheets conserva metadatos/enlaces.
6. Implementar Outbox offline e idempotencia.
7. Modularizar backend y frontend por dominio, sin reescritura total.
8. Rediseñar responsive móvil y navegación de campo.
9. Integrar nueve consultas read-only al recibir archivos/URLs.
10. Ejecutar pruebas unitarias, integración, Apps Script real, PWA, Drive, roles, concurrencia y flujos completos.
11. Actualizar README, changelog, tareas y checkpoint con evidencia.

## 9. Dictamen final

GOS cuenta con una base funcional considerable: agenda, órdenes, recepción, firmas, portal, mapas, métricas y persistencia básica. Sin embargo, no puede considerarse terminado ni certificado. Modularidad, experiencia móvil, trabajo offline, integración read-only nueva, independencia de usuarios, asignación óptima, persistencia de evidencias y geocerca presentan omisiones o defectos verificables.

La prioridad no es agregar muchas funciones nuevas todavía. Primero hay que corregir defectos operativos, estabilizar arquitectura por dominios y completar flujos existentes. Las funciones de benchmark quedan como propuestas opcionales hasta aprobación.
