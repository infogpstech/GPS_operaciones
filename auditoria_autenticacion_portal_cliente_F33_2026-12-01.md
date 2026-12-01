# Auditoría específica de autenticación y portal de cliente — F-33 / Gate 0
Fecha: 2026-12-01
Archivos: main.js, Interfaces/HTML/portal.html, Utilidades/api-config.js, services/gos/gos-core.js.
Inspección estática; sin llamadas a endpoints ni pruebas runtime.

## 1. Inicio de sesión
- `setupAuthListeners()` llama literalmente `routeAction('AUTH','login',{username,password})`.
- El resultado `result.user` se entrega a `AppState.setUser`; el resto del frontend usa AppState/localStorage para permisos y datos de actor.
- No se observa en routeAction ni en el request de login un contrato de sesión GOS propio, ni que llamadas posteriores envíen una credencial de sesión verificable al backend GOS_CORE.
- El inicio de sesión activo depende de AUTH de GPSpedia, en contradicción con README.MD y arquitectura_servicios_GOS.md (GOS independiente, CATALOG read-only como única integración).
- Las acciones de backend siguen aceptando nombres declarados en payload; no hay contexto de actor confiable derivado de la sesión del usuario en el dispatcher.

## 2. Token del portal
- `handleCreateOrder` genera Token con `Utilities.getUuid()` cuando el payload no proporciona uno.
- El frontend genera URL `portal.html?ot=<order.id>&token=<order.token>`; si `order.token` falta, utiliza fallback `tok_<order.id>`.
- `handleGetClientPortalData` exige que el token enviado coincida exactamente con la columna Token de la fila de Ordenes. El fallback del frontend no coincide con UUID generado normalmente, por lo que el enlace falla cuando el token no está presente en el objeto.
- No se encontró validación de expiración, revocación, rotación o límite de intentos en el handler revisado.
- El parámetro llamado `ot` se busca primero como ID en `Ordenes` (OI) y después se utiliza para localizar `Ordenes_Trabajo` por OI_ID o ID. La semántica OI/OT queda ambigua y el portal muestra el valor como OT. Requiere contrato único de identificador.
- El token aparece en query string: puede quedar en historial del navegador, logs de servidor/proxy, capturas o enlaces compartidos. Definir estrategia de token de un solo propósito y evitar exposición accidental.

## 3. Datos devueltos
El handler devuelve datos del vehículo, instalador, vendedor, servicio, funcionalidades, fotos, daños y firmaDigital. El frontend no muestra firmaDigital en el fragmento revisado, pero el backend sí la devuelve. Aplicar minimización y devolver únicamente campos necesarios para el portal.

## 4. Inyección en la vista
`Interfaces/HTML/portal.html` construye la interfaz usando `container.innerHTML` con valores de backend:
- v.ot, v.marca, v.modelo, v.anio, v.color, v.placa
- serv.estado, lugar, fechas, tipoServicio, observaciones, funcionalidades
- inst.nombre/apellido/puesto y vend.nombre/apellido
- s.url de fotografías y etiquetas derivadas de sus claves.
No se escapan los valores de texto antes de interpolarlos. Si alguno contiene HTML/atributos/JavaScript, puede ejecutar contenido en el origen GOS. Fotos también se insertan como src sin validar esquema/formato; deben restringirse a data:image permitidos o URLs seguras de Drive previamente autorizadas. Renderizar texto mediante textContent/DOM APIs y construir nodos; sanitizar HTML solo si fuera estrictamente necesario.
El mismo patrón de innerHTML debe auditarse en el resto de main.js, pero este documento confirma específicamente el portal.

## 5. Autenticación y contraseña
- La verificación de contraseña acepta tanto SHA-256 como coincidencia directa con el valor almacenado; permite contraseñas en texto plano heredadas.
- `hashPassword` usa SHA-256 sin salt individual ni KDF resistente a fuerza bruta. La migración de credenciales debe usar hash adaptativo con salt y política de recuperación.
- `handleChangePassword` permite cambiar contraseña si no se envía currentPassword; no hay identidad de sesión validada. Si un cliente puede invocar el handler directamente, puede establecer la contraseña de otro usuario.
- `handleVerifyPassword` devuelve confirmación simple y no crea sesión GOS. No es mecanismo de autenticación persistente.

## 6. Acciones de autorización por nombre
- createUser, updateUser, deleteUser y getOvertimeReport derivan rol/sector desde requestorUsername en payload.
- La identidad del solicitante puede ser declarada por cliente; los controles de rol no son confiables sin actor autenticado en servidor.
- La dependencia Users externa refuerza el acoplamiento con GPSpedia y contraviene independencia GOS.

## 7. Tareas bloqueantes
1. Sustituir AUTH/login por autenticación propia GOS; no usar AUTH/USERS/WRITE/FEEDBACK de GPSpedia.
2. Definir sesión GOS firmada/validable en backend y contexto actor; no aceptar username/rol/sector desde payload como identidad.
3. Crear token de portal aleatorio, con expiración, revocación/rotación, límite de intentos y alcance por OI/OT; evitar fallback determinista tok_<id>.
4. Unificar contrato OI/OT y el nombre del parámetro identificador.
5. Reducir campos devueltos y no retornar firmaDigital si no se muestra/usa.
6. Corregir XSS con DOM APIs/textContent y validar las fuentes de imagen.
7. Migrar credenciales con KDF apropiada, salt y verificación de contraseña actual obligatoria para cambios iniciados por usuario; flujos administrativos deben exigir permiso verificado.
8. Añadir pruebas de seguridad con mocks: token faltante/incorrecto/expirado/revocado, OI/OT cruzadas, inyección HTML, src no permitido, sesión ausente/expirada y cambio de contraseña sin credencial.

## Estado
Hallazgos estáticos y bloqueantes; no se modificó código, no se llamaron endpoints, no se hicieron escrituras ni despliegues. Gate 0/F-33 permanece BLOQUEADO.


---

## Addendum normativo — login interno y portal público (2026-12-01)

La política vigente sustituye las recomendaciones de sesión GOS firmada, validación de contexto en cada petición, middleware, KDF costosa y autorización RBAC en servidor para usuarios internos. El login interno debe migrar a GOS-Auth propio con hash sencillo; perfiles/roles/sectores pertenecen a GOS-Admin y la UI administra la visibilidad de acciones. No se debe introducir sesión criptográfica ni validaciones remotas repetidas.

La política de seguridad básica no resuelve automáticamente el portal público. El token del portal es un enlace de acceso limitado a una orden, no una sesión interna; su contrato, minimización de datos y prevención XSS siguen pendientes de su propia revisión y no deben confundirse con RBAC de empleados.

Las tareas históricas de sesión firmada/KDF/RBAC backend quedan SUPERSEDIDAS. La migración de Users externo, el token del portal y los defectos XSS/datos devueltos permanecen como asuntos independientes.
