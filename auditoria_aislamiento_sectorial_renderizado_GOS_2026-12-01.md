# Auditoría de aislamiento sectorial y renderizado dinámico — GOS

**Fecha:** 2026-12-01  
**Rama:** v1_work  
**Tipo:** inspección estática; sin ejecución ni cambios funcionales.

## Alcance revisado
- `main.js`: estado de sesión, carga de agenda, vista de órdenes, técnicos, ubicaciones guardadas y renderizado de resultados.
- `Utilidades/api-config.js`: transporte routeAction.
- `services/gos/gos-core.js`: handlers de órdenes, clientes, técnicos, ubicaciones y dispatcher.
- `Motores de negocio/consultas.js` y `despachador.js`.
- `Interfaces/HTML/portal.html` ya auditado en documento específico.

## Hallazgos

### H-104 / GOS-RV-082 — Filtrado sectorial solo en frontend
**Severidad:** bloqueante.  
**Evidencia:** `handleGetOrders()` (services/gos/gos-core.js, aprox. líneas 548–577) serializa todas las filas de `Ordenes` y devuelve el conjunto completo. En `main.js`, aprox. líneas 1737–1748, la vista aplica filtro por sector únicamente después de recibir `result.data`, usando `AppState.user.Sector`. La agenda también consume `getOrders` directamente (aprox. líneas 1484–1510) y actualiza IndexedDB con toda la respuesta.  
**Riesgo:** cualquier usuario que invoque directamente la acción puede obtener órdenes de otros sectores; ocultar registros en la interfaz no es autorización. La caché local también puede retener datos ajenos al sector.  
**Recomendación:** derivar identidad/sector desde sesión validada en servidor y aplicar el alcance en el handler antes de serializar; no aceptar sector/rol del payload. Diseñar invalidación/partición de caché por usuario y sector.  
**Pruebas locales requeridas:** dos sectores sintéticos; usuario A no debe recibir órdenes de B aunque manipule UI, payload, parámetros o caché; probar cambios de sector/sesión y datos antiguos en IndexedDB.

### H-105 / GOS-RV-083 — Listados de técnicos, clientes y ubicaciones sin alcance de autorización
**Severidad:** bloqueante.  
**Evidencia:** `handleGetTechnicians()` (aprox. líneas 2180–2197), `handleGetClients()` (aprox. líneas 1029–1048) y `handleGetSavedLocations()` (aprox. líneas 1999–2020) devuelven sus registros completos sin derivar actor ni filtrar por sector. Los consumidores frontend cargan esas respuestas sin filtro de seguridad equivalente.  
**Riesgo:** exposición entre divisiones de datos de clientes, personal, ubicaciones y coordenadas.  
**Recomendación:** definir matriz de acceso por rol/recurso y aplicar autorización/filtrado en backend. Minimizar los campos devueltos por cada vista; evitar exponer coordenadas y datos personales cuando no sean necesarios.
**Pruebas locales requeridas:** pruebas negativas por rol y sector, incluyendo llamada directa al handler/API simulado y campos no autorizados.

### H-106 / GOS-RV-084 — Renderizado de datos externos mediante innerHTML
**Severidad:** alta; puede ser bloqueante según origen/campos.  
**Evidencia:** `main.js` contiene 109 asignaciones `innerHTML` (el conteo incluye contenido estático y no equivale a 109 vulnerabilidades). Se confirmó interpolación dinámica en sugerencias de ubicaciones (aprox. línea 2048), tabla de técnicos (aprox. líneas 1045–1049) y listado de órdenes (aprox. líneas 1750–1783), incluyendo valores como nombre, dirección, cliente, marca, modelo, fecha, coordenadas e ID.  
**Riesgo:** si un dato almacenado o retornado por API contiene HTML/atributos maliciosos, puede ejecutarse en el contexto de la aplicación. Los atributos inline `onclick` interpolados en las filas de órdenes elevan el riesgo de inyección en atributos y rotura de contexto.  
**Recomendación:** usar `textContent`, `createElement`, `setAttribute` con validación, listeners enlazados por código y allowlists para URL; no interpolar valores no confiables en HTML ni en atributos. Clasificar los 109 sinks por contexto antes de corregirlos.
**Pruebas locales requeridas:** payloads XSS sintéticos en cada campo y verificación de que se muestran como texto; casos de comillas, etiquetas, SVG/event handlers, URLs javascript:, atributos y datos vacíos.

### H-107 / GOS-RV-085 — Sesión cliente manipulable y no vinculada a petición de backend
**Severidad:** bloqueante.  
**Evidencia:** `AppState.setUser` guarda el objeto usuario completo en localStorage (main.js aprox. líneas 280–290); al iniciar, el objeto se restaura directamente (aprox. líneas 332–338) y se usa para decidir rol/sector y renderizar vistas. `routeAction` envía únicamente `{action,payload}` (api-config.js aprox. líneas 10–30), sin aportar una sesión GOS verificable.  
**Riesgo:** el usuario puede editar localStorage y alterar rol/sector visual; el backend no debe tratar esos valores como autoridad. Combinado con handlers que devuelven datos completos, permite eludir restricciones de interfaz.  
**Recomendación:** sesión propia GOS validada en el límite del servidor; derivar actor, rol y sector del contexto confiable. localStorage solo puede conservar datos no autoritativos o un identificador de sesión protegido según diseño aprobado.

### H-108 / GOS-RV-086 — Datos de ubicación sin aislamiento por división
**Severidad:** alta.  
**Evidencia:** `handleGetSavedLocations()` retorna todas las ubicaciones; `handleSaveSavedLocation()` persiste campo División pero el getter no lo usa como filtro. Frontend inserta nombre/dirección dinámicamente en sugerencias.  
**Riesgo:** fuga de ubicaciones/coordenadas entre divisiones y posibilidad de que se sugiera una dirección de otra división.
**Recomendación:** derivar división de la sesión, filtrar en backend y validar acceso al guardar/consultar. No aceptar división del cliente como autoridad.

## Contratos y lógica adicional observada
- `routeAction` admite `routeActionMock`, útil para pruebas de contrato locales, pero el mock no sustituye la verificación de autorización real en deployment.
- `ConsultasEngine.getTechnicalCapabilities` establece valores por defecto en “No” cuando los datos faltan; debe contrastarse con el requisito de distinguir “Sin dato” de un “No” confirmado antes de certificar el contrato de consulta.
- `getOptimalTechnicianForJob` en despachador.js recorre técnicos y asigna `bestTech = tech` sin usar realmente el score calculado; ante indisponibilidad devuelve el primer técnico de respaldo aunque podría no ser elegible. Registrar como hallazgo funcional independiente para la revisión del motor de asignación.
- Los motores de negocio inspeccionados no hacen llamadas de red directas; la orquestación API permanece concentrada en main.js/api-config.js.

## Estado de verificación
- Inspección estática de fuentes: realizada en el alcance indicado.
- Pruebas locales/mocks: no ejecutadas en esta etapa.
- Code Review: pendiente de implementación futura.
- Comparación contra respaldos: no aplica porque no se modificó código funcional.
- Despliegues Apps Script / pruebas Beta: no ejecutados; registrar casos al planificar implementación en `pruebas_beta.md`.
- Gate 0 / F-33: BLOQUEADO.
