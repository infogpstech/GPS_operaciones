# Investigación técnica — RBAC, autenticación y migración de usuarios GOS

- Fecha: 2026-11-30
- Tareas: GOS-RV-040 y GOS-RV-045
- Hallazgos: H-61 y H-66
- Estado: POLÍTICA RBAC RESUELTA / IMPLEMENTACIÓN Y MIGRACIÓN BLOQUEADAS POR GATE 0 Y F-33
- Snapshot: e25432ca86e80e0a579a1b1fd664428ca574acc9 en v1_work

## 1. Identificación y alcance
Resolver la contradicción entre el requisito VEINTEAVO (login básico, sin revalidaciones repetidas ni llamadas de autenticación entre servicios) y la arquitectura posterior de ocho deployments independientes que exige autorización en los puntos de entrada y prohíbe confiar en el navegador.

Incluye autenticación GOS propia, separación GOS-Auth/GOS-Admin, credenciales hash+salt, limitación de intentos, autorización por acción/sector y migración no destructiva desde la fuente heredada. Excluye cualquier uso operativo de GPSpedia AUTH/USERS/WRITE/FEEDBACK.

## 2. Estado actual de GOS
- main.js llama AUTH/login y guarda el objeto usuario completo en localStorage bajo gos_session. init() restaura el objeto y muestra la aplicación sin verificar integridad o vigencia.
- API_ENDPOINTS.AUTH apunta al servicio heredado; Legacy/auth/auth.js se identifica como GPSpedia-Auth.
- Legacy/auth/auth.js compara password directamente contra la celda y registra fromSheet/fromClient en logs DEBUG. Crea SessionToken y escribe en Users/ActiveSessions externos.
- GOS_CORE getGpsPediaUsersSheet abre Users de GPSpedia. CRUD, getUserRole, verifyPassword y changePassword dependen de esa hoja; creación/actualización escriben y eliminación borra filas.
- GOS CORE hashPassword es SHA-256 directo sin salt; verifyPassword acepta también texto plano. El CRUD que almacena hash es incompatible con login heredado que compara texto plano.
- handleGetUsersList/createUser/updateUser/deleteUser confían en requestorUsername del payload para determinar rol; doPost no presenta una puerta central de autenticación/autorización previa al switch.
- initializeSystem declara Roles, Permisos, Sectores y Usuarios_Sectores, pero no una hoja Usuarios propia en el bloque inspeccionado.
- SESSION_LIMITS en AUTH limita sesiones simultáneas, no intentos fallidos; no se observó lockout por fuerza bruta.
- El esquema definitivo de Usuarios debe definirse en F-33; no se inventa ni inicializa una hoja parcial antes del contrato.

## 3. Política de autorización resuelta
1. El frontend conserva la sesión/privilegios para UX y navegación, pero los datos del navegador no son prueba de identidad.
2. No habrá llamadas de introspección a GOS-Auth/GPSpedia en cada operación ni validaciones repetidas entre saltos internos.
3. Cada deployment público constituye su propio límite de entrada. Verifica localmente una vez el contexto firmado de la solicitud y aplica autorización por acción/alcance.
4. GOS-Auth es el único emisor del contexto; GOS-Admin es propietario de roles, permisos y sectores. Los demás servicios no verifican contraseñas ni consultan la base de usuarios por separado.
5. No se permite que el navegador determine libremente userId, rol o sector; las claims deben ser verificables y los atributos de alcance se derivan de ellas.
6. No se colocan claves privadas ni secretos de firma en frontend. No se implementan refresh tokens, introspección remota ni autenticación repetida servicio-a-servicio.
7. La primitiva de firma/verificación debe probarse en un harness Apps Script antes de elegir implementación. La política no autoriza asumir soporte criptográfico no verificado.

Esta política interpreta VEINTEAVO como prohibición de revalidación remota/redundante, no como permiso para confiar en valores manipulables del cliente. Resuelve el conflicto con la decisión posterior de proteger los puntos de entrada.

## 4. Credenciales y protección de intentos
- GOS-Auth será propietario de login, logout, verificación de contraseña, hash con salt individual y bloqueo temporal tras intentos fallidos.
- No se almacena contraseña en texto plano; no se registran contraseña, hash, salt, token ni payload de credenciales.
- El esquema debe registrar ID estable, username único, hash, salt, estado, contador de intentos, bloqueo temporal y metadatos mínimos.
- GOS-Admin mantiene datos de perfil, rol, permiso y sector; no guarda ni verifica contraseñas.
- No se selecciona algoritmo de hash distinto al requisito sin prueba de compatibilidad y rendimiento. SHA-256 sin salt actual no es aceptable.

## 5. Migración de usuarios
- F-33 debe definir el esquema y relaciones de Usuarios, Roles, Permisos, Sectores y Usuarios_Sectores.
- Inventariar campos, IDs, duplicados, cuentas inactivas, roles desconocidos y relaciones de sector de la fuente heredada.
- Preparar migración controlada no destructiva; preservar IDs externos solo como referencia histórica si se requiere, generar IDs GOS estables y mapear roles/sectores.
- No copiar contraseñas en claro a archivos, logs ni hojas intermedias. Si el formato de contraseña legado no es migrable con seguridad, ejecutar restablecimiento controlado de contraseña.
- Mantener acceso heredado solo durante la ventana de transición aprobada; desactivar AUTH/Users después de pruebas de cuentas piloto, CRUD, bloqueo, permisos y reversión.
- No se ejecutó ni se autoriza aún ninguna migración.

## 6. Pruebas y aceptación
- Login correcto/incorrecto, usuario inexistente, cuenta inactiva, contraseña débil según política, intentos repetidos y expiración del bloqueo.
- Verificar que logs no contienen credenciales.
- Verificar que el CRUD usa solo GOS y que ninguna llamada llega a AUTH/USERS de GPSpedia.
- Probar suplantación de username/rol/sector en payload y llamadas directas a cada servicio.
- Verificar claims alteradas, firma inválida, token vencido, acción/sector no permitido y replay según la política aprobada.
- Probar sesión frontend restaurada/modificada y confirmar que no concede permisos backend.
- Migración piloto, duplicados, roles alias, sectores, usuarios inactivos, rollback y continuidad de acceso.
- Pruebas mock de Apps Script antes de despliegues reales.

## 7. Dictamen
GOS-RV-040 queda resuelto a nivel de política: no hay autenticación repetida entre servicios, pero sí verificación local de contexto en el límite público. El mecanismo criptográfico queda pendiente de prueba. GOS-RV-045 sigue crítico: la implementación actual depende de GPSpedia, tiene contraseñas incompatibles y no saladas, y no tiene una migración propia. Gate 0/F-33 bloquean la implementación y el corte.


---

## Addendum de vigencia — política simple GOS (2026-12-01)

La política de seguridad básica de `Instrucciones.md` sustituye las decisiones anteriores de esta investigación que exigían contexto firmado, sesiones, middleware, autorización en servidor, KDF con salt obligatorio y bloqueo avanzado.

- GOS-Auth se limita a verificar y cambiar contraseñas con el hash sencillo solicitado; no emite sesión/token/contexto firmado.
- GOS-Admin es propietario de perfil, rol, permisos y sector. El frontend administra la visibilidad y disponibilidad de acciones.
- Los servidores no autentican sesiones ni autorizan por rol/sector en cada petición. Las comprobaciones permitidas son técnicas y de integridad de datos.
- AppState/localStorage es estado de interfaz, no sesión validada. No añadir introspecciones remotas ni middleware.
- Migración desde Users externo, propiedad GOS e IDs/relaciones estables siguen pendientes. CATALOG permanece read-only.
- SHA-256 simple tiene limitaciones conocidas; no guardar texto claro ni presentarlo como seguridad avanzada. No añadir KDF costosa.

Las recomendaciones históricas de las secciones 3, 4 y 6 que contradigan estos puntos quedan SUPERSEDIDAS; se conservan como antecedente, no como tareas de implementación.
