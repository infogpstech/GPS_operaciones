# Auditoría de contratos Frontend–API y límites de servicios — F-33 / Gate 0
Fecha: 2026-12-01
Archivos: main.js, Utilidades/api-config.js, services/gos/gos-core.js, Motores de negocio/*, portal.html, README.MD y arquitectura_servicios_GOS.md.
Alcance: inspección estática; no se efectuaron solicitudes a endpoints ni pruebas de despliegue.

## 1. Mapa de llamadas del frontend
Se localizaron 62 invocaciones literales a routeAction en main.js, distribuidas en 39 pares servicio/acción únicos:
- AUTH/login
- CATALOG/getCatalogData
- GOS_CORE: autoAssignTechnical, changePassword, createClient, createOT, createOrder, createUser, deleteUser, generateReport, getClientPortalData, getClients, getDivisionTechniciansCount, getOTConfig, getOrCreateOrderFolder, getOrders, getOvertimeReport, getSavedLocations, getSystemConfig, getTechnicianMetrics, getTechnicianSignature, getTechnicians, getUnavailability, getUserSector, getUsersList, getVehicleHistory, lockSlot, reassignNextJob, saveOTDetails, saveSavedLocation, saveTechnicianSignature, saveUnavailability, saveVehicleReception, sendNotification, unlockSlot, updateOrderStatus, updateOrderTechnician, updateTechnicianLocation, updateUser, verifyPassword.
La lista es de llamadas estáticas detectadas; llamadas construidas dinámicamente, otros módulos HTML y servicios no cubiertos podrían ampliar el inventario.

## 2. Contrato routeAction
`Utilidades/api-config.js`:
- Enruta mediante API_ENDPOINTS y POST JSON {action,payload}.
- Usa Content-Type text/plain y parsea texto como JSON.
- Si window.routeActionMock existe, lo usa antes de cualquier red.
- Convierte status=error en excepción y registra el error en consola.
- No agrega identidad autenticada, credenciales de sesión, firma, nonce ni contexto de actor al request. El backend por tanto no puede derivar una identidad confiable de esta envoltura.
- El mock es una puerta útil para pruebas aisladas, pero no prueba contrato real ni autorización.

## 3. Discrepancias de arquitectura / endpoints
- README.MD y arquitectura_servicios_GOS.md establecen GOS independiente y ocho dominios desplegados por separado, con CATALOG como única integración externa read-only.
- API_ENDPOINTS conserva definiciones AUTH, WRITE, USERS y FEEDBACK heredadas, además de CATALOG y GOS_CORE. La existencia de esas URLs no prueba su uso activo, pero contradice una configuración limpia del contrato objetivo y puede inducir dependencias indebidas.
- En main.js se encontró uso literal de AUTH/login y CATALOG/getCatalogData, además de GOS_CORE. El endpoint AUTH está siendo invocado pese a la regla documental que prohíbe convertir AUTH de GPSpedia en dependencia de GOS.
- Los módulos Motores de negocio/autenticacion.js, sincronizacion.js y reportes.js son stubs (solo exportan objeto con nombre); no constituyen servicios ni contratos funcionales.
- El backend real inspeccionado continúa concentrado en un solo doPost de GOS_CORE, no en los ocho deployments independientes descritos como arquitectura objetivo. Es una brecha de implementación, no una afirmación de que los ocho servicios existan.

## 4. Hallazgos de seguridad y datos
1. **Autenticación heredada activa:** main.js invoca AUTH/login. Debe trazarse flujo de credenciales, origen de usuario, almacenamiento en localStorage y transición a sesión GOS propia; no basta con reemplazar endpoint sin diseñar sesión propia.
2. **Actor no autenticado en payload:** múltiples acciones GOS_CORE pasan requestorUsername/username o usan AppState.user. La ruta HTTP no añade un contexto confiable. El rol y sector pueden depender de datos declarados por el cliente.
3. **Consultas públicas / portal:** getClientPortalData se llama desde frontend; requiere definir acceso por token de alcance limitado, caducidad, vinculación OI/OT y minimización de campos. portal.html es solo redirección hacia Interfaces/HTML/portal.html; falta revisar el destino real y su contrato.
4. **Mock vs red:** routeActionMock puede ocultar diferencias entre comportamiento simulado y endpoint real; las pruebas de contrato deben validar ambos escenarios, sin utilizar recursos productivos.
5. **Errores del backend:** routeAction convierte cualquier status error en excepción, pero no preserva códigos/categorías estructuradas; dificulta reintentos seguros y distinguir errores transitorios de validación/permiso.
6. **Dependencia monolítica:** las acciones operativas se concentran en GOS_CORE. Antes de dividir deployments se debe definir propietario de cada dato, contratos interservicio, idempotencia, correlación y estrategia de migración, evitando escrituras concurrentes duplicadas.

## 5. Nuevos requisitos para Gate 0
- Inventariar todas las llamadas en main.js, Interfaces/HTML, módulos y portal; comparar acciones solicitadas contra switch doPost y detectar llamadas sin handler/handlers sin consumidor.
- Eliminar AUTH/WRITE/USERS/FEEDBACK heredados del runtime GOS; conservar exclusivamente CATALOG read-only y autenticación/usuarios propios GOS según arquitectura aprobada.
- Diseñar sesión propia GOS y un actor de servidor derivado de sesión validada. No confiar en nombre/rol/sector de payload ni localStorage como autoridad.
- Definir contrato de portal con token limitado y acceso solo a datos de su OI/OT.
- Definir errores estructurados, clasificación de reintentos y correlación de solicitudes.
- Especificar transición del GOS_CORE monolítico a ocho servicios independientes, cada uno con proyecto/deployment, configuración y propietario de datos, sin implementar hasta cerrar Gate 0/F-33.
- Añadir tests de contrato usando routeActionMock y mocks del backend; nunca conectar pruebas de Gate 0 a Sheets/Drive productivos.

## Estado
- Hallazgos estáticos; no se modificó código funcional ni se llamaron endpoints.
- F-33/Gate 0 sigue BLOQUEADO.
