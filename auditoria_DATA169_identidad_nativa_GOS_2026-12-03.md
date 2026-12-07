# GOS-DATA-169 — auditoría de identidad nativa y dependencias heredadas (2026-12-03)

**Repositorio:** infogpstech/GPS_operaciones  
**Rama auditada:** v1_work  
**Estado:** auditoría estática parcial completada; contrato de identidad en borrador; H-101/GOS-RV-045 ABIERTO.  
**Límites:** solo código y documentación del repositorio. No se consultaron hojas, propiedades, deployments ni datos reales. No se contactó ni modificó GPSpedia.

## 1. Continuidad y restricciones

- HEAD de trabajo verificado: c9af2f89d4d19733a0a3528dd1e1b53859426f83.
- HEAD protegido main: 203f3c36b7ca41bdbab8b9001a2e2905a8ef7a40.
- Comparación: v1_work 1,222 commits adelante y 2 detrás; ramas divergidas, merge base be1d051e85f2eb296171e88a5b08a6b9144b5dec.
- No ejecutar merge, rebase, force-push, PR ni escrituras en main.
- Se leyó la normativa vigente y se contrastaron README.MD, checkpoint, tareas, arquitectura, SchemaRegistry preliminar, formulario DATA-167 y auditorías DATA-84/92/93/109/110/115/120/123/124/125/134/155/156/160/168.
- La directiva vigente supersede D23=A: Users externo no se inspecciona, consulta, exporta, copia, sincroniza, modifica ni migra. La única integración externa autorizada es CATALOG read-only.

## 2. Dependencias externas confirmadas

### H-169-01 — Fuente externa de Users incrustada en GOS-CORE

**Archivo:** services/gos/gos-core.js  
**Bloque:** líneas 10–11, 1427–1430 y 1433–1672.

- CONFIG conserva GPSPEDIA_SPREADSHEET_ID y el helper getGpsPediaUsersSheet() abre la hoja Users externa.
- getUserRole, handleGetUsersList, handleCreateUser, handleUpdateUser, handleDeleteUser, handleVerifyPassword y handleChangePassword dependen de ese helper.
- Hay escrituras heredadas de alta, edición, baja física y cambio de contraseña. No se ejecutó ninguno de esos handlers contra recursos reales.
- handleCreateUser genera el ID a partir de data.length y guarda perfil y hash juntos; el nuevo diseño debe separar perfil (GOS-Admin) y credenciales (GOS-Auth), con IDs estables.
- handleChangePassword permite omitir currentPassword, aunque el contrato funcional de cambio propio requiere comprobarla.
- El bloque contiene comprobaciones de rol/sector en servidor. La política vigente asigna visibilidad y organización de roles al frontend; no se debe reproducir RBAC ni autorización por rol/sector en los nuevos handlers.

**Resultado:** dependencia externa confirmada estáticamente. No basta con borrar el helper: los contratos nativos deben existir y los consumidores frontend deben migrarse de forma coordinada.

### H-169-02 — Login todavía utiliza AUTH externo

**Archivo:** main.js, línea 2904; Utilidades/api-config.js, líneas 2–7.

- El login llama routeAction('AUTH','login').
- api-config.js declara AUTH, CATALOG, WRITE, USERS, FEEDBACK y GOS_CORE.
- En las llamadas de main.js inspeccionadas, CATALOG se usa para consulta técnica y GOS_CORE para operaciones GOS; AUTH permanece como ruta de login.
- La directiva actual excluye AUTH, USERS, WRITE y FEEDBACK. Solo CATALOG puede permanecer como integración GPSpedia read-only.
- No hay evidencia en los archivos inspeccionados de que el frontend ya esté conectado al ServiceRouter de los ocho deployments independientes ni a deployments GOS-Admin/GOS-Auth.

**Resultado:** el login necesita contrato GOS-Auth antes de retirar AUTH; no cambiar la ruta de forma aislada ni inventar URLs/deployments.

### H-169-03 — Fuentes locales de sector fragmentadas

**Archivo:** services/gos/gos-core.js, líneas 1077–1139, 1580–1624 y 2570–2636.

- Usuarios_Sectores guarda Usuario, Sector y Estado como texto, sin ID de relación.
- handleGetUserSector devuelve la primera relación activa; si no encuentra una, busca en Tecnicos y finalmente asigna San Pedro Sula.
- handleUpdateUserSector actualiza solo la primera coincidencia y no detecta duplicados.
- DATA-109 ya caracterizó dos relaciones activas duplicadas: la primera se actualiza y la segunda permanece.
- initializeSystem agrega tres relaciones usuario-sector demostrativas al encontrar la tabla vacía (DATA-110).
- handleLockSlot abre una hoja local Usuarios no declarada en initializeSystem, espera Nombre_Usuario/Sector y asigna San Pedro Sula si no encuentra el registro (DATA-84).
- DATA-115 caracteriza el fallback de sector desconocido.
- La UI consume un único campo Sector en el perfil. El comportamiento actual sugiere sector singular, pero no demuestra por sí solo que la regla de negocio deba ser singular.

**Resultado:** eliminar la fuente auxiliar Usuarios y los fallbacks; unificar lookup y asignación en GOS-Admin/Usuarios_Sectores después de resolver D25.

### H-169-04 — Reportes consumen indirectamente Users externo

**Archivo:** services/gos/gos-core.js, líneas 1680–1693.

- handleGetOvertimeReport usa getUserRole para clasificar solicitantes y filtrar por sector.
- DATA-92/93 caracterizaron esos controles heredados.
- Esta lógica es incompatible con la política actual de no validar rol/sector en servidor. El reporte debe consumir datos/proyecciones sin reconstruir RBAC backend; la interfaz organiza las opciones visibles.

**Resultado:** reemplazar la dependencia indirecta al retirar getUserRole. Revisar y actualizar pruebas DATA-92/93 para que no perpetúen controles supersedidos.

### H-169-05 — Contrato de frontend a preservar

**Archivo:** main.js, líneas 2904–2929, 3434, 3974 y 4948–5076.

- Login consume result.user y utiliza Nombre_Usuario, Nombre_Completo, Privilegios, Sector e ID.
- El listado administrativo consume id, nombre_usuario, nombre_completo, privilegios, sector, telefono y correo_electronico.
- Cambio de contraseña y verificación para firma guardada se enrutan hoy a GOS_CORE.
- Alta/edición/baja se enrutan hoy a GOS_CORE.
- Mantener adaptadores de respuesta temporales para no romper módulos existentes, sin devolver PasswordHash ni otros campos de credenciales.

**Resultado:** contrato frontend pendiente de migración a GOS-Auth/GOS-Admin. No se ha probado compatibilidad runtime de los futuros servicios.

## 3. Contrato nativo candidato (NO APROBADO)

| Entidad | Owner | Identidad y restricciones candidatas |
|---|---|---|
| Usuarios | GOS-Admin | UsuarioID estable como PK; Nombre_Usuario normalizado único; Nombre_Completo, RoleID, Estado, Telefono, Correo_Electronico y timestamps mínimos. Sin password/hash. |
| Credenciales | GOS-Auth | CredentialID PK; UsuarioID FK UNIQUE a Usuarios; PasswordHash, HashVersion/estado mínimo y Fecha_Cambio. Nunca incluir contraseña en claro, sesión, token o claims. |
| Usuarios_Sectores | GOS-Admin | Relación con ID estable; UsuarioID FK y SectorID FK; Estado y fechas de asignación/fin; evitar nombres visibles como FK. Cardinalidad pendiente de D25. |
| Roles | GOS-Admin | RoleID estable; Nombre único normalizado como clave de catálogo candidata. Un usuario mantiene un único RoleID en la proyección actual. |
| Permisos | GOS-Admin | PermissionID estable; RoleID FK; Módulo y Acción; UNIQUE(RoleID, Módulo, Acción) candidata para impedir duplicados de catálogo. No convierte permisos en autorización backend. |
| Sectores | GOS-Admin | SectorID estable; Nombre único normalizado como clave de catálogo candidata. |

### Reglas candidatas basadas en evidencia

1. IDs de texto opacos generados por el servicio propietario (UUID o equivalente), nunca por número de filas ni longitud de arreglos.
2. Nombre_Usuario se compara actualmente con trim/lowercase; el contrato debe fijar una normalización única y probar colisiones antes de imponer unicidad.
3. Credenciales separadas del perfil; relación UsuarioID única en Credenciales. Un usuario puede existir temporalmente sin credencial durante el alta coordinada, pero no puede iniciar sesión sin una credencial activa.
4. Usuario→Rol: el perfil actual expone un único Privilegios y el formulario envía un único rol; propuesta N:1 (muchos usuarios por un rol), no se observó necesidad de una tabla Usuario_Roles.
5. Rol→Permiso: un rol puede tener varios permisos; la combinación RoleID+Módulo+Acción es clave candidata.
6. Usuarios_Sectores: UNIQUE(UsuarioID,SectorID) para impedir pares duplicados. Máximo de relaciones activas por usuario queda PENDIENTE D25.
7. Sector ausente, usuario inexistente o relación ambigua no debe resolverse con Tecnicos ni con un sector predeterminado. La política DATA-36 exige resultado explícito sin fallback.
8. GOS-Admin administra perfiles/roles/sectores; GOS-Auth administra credenciales. No crear un noveno deployment GOS-Users.
9. No importar cuentas ni hashes de GPSpedia. Las cuentas se crean nativamente en GOS.
10. No introducir sesiones, tokens, claims, KDF costosa, salt obligatorio, RBAC backend ni validación de rol/sector por petición.

## 4. Decisión adicional pendiente — D25

**Cardinalidad Usuario-Sector**

- **A — Un solo sector activo por usuario (RECOMENDADA):** cada usuario puede tener como máximo una relación Activa; las relaciones anteriores pueden conservarse como Inactivas con fechas. Consecuencia: coincide con el perfil actual (un campo Sector), simplifica lockSlot y reportes, y evita selección arbitraria. Se valida unicidad del par UsuarioID/SectorID y la regla de máximo una relación activa.
- **B — Varios sectores activos por usuario:** se permite N:M; el frontend deberá definir sector principal/sector actual y cómo cambiar contexto. Consecuencia: obliga a adaptar perfil, filtros, reportes, reservas y todos los consumidores que hoy esperan un solo Sector.
- **C — Aplazar:** no aprobar cardinalidad ni constraints de Usuarios_Sectores; DATA-169 queda parcialmente pendiente y SchemaRegistry sigue borrador.

La recomendación A se basa en el contrato de UI actual y el comportamiento de los handlers, no en una aprobación previa. No se aplica hasta que el usuario responda.

## 5. Tareas y dependencias

- DATA-169: continuar definición de identidad, IDs y constraints; pendiente D25 para cardinalidad Usuario-Sector.
- H-101/GOS-RV-045: retirar dependencia externa de Users, reemplazar login/credenciales con GOS-Auth, CRUD/perfiles con GOS-Admin, resolver Usuarios_Sectores y eliminar la hoja auxiliar Usuarios. Sigue abierto.
- H-169-06: reconciliar pruebas DATA-92/93 con política sin RBAC backend y agregar cobertura sintética de los contratos nuevos.
- DATA-170: SchemaRegistry v1 y pruebas de encabezados/IDs/relaciones; bloqueada hasta cerrar DATA-169 y decisiones pendientes.
- DATA-171: bootstrap/backup por propietario y pruebas aisladas; bloqueada por Gate 0/F-33.
- Gate 0/F-33/Beta: continúan bloqueados. No hay autorización de despliegue ni escritura productiva.

## 6. Criterios para cerrar H-101

1. Búsqueda global de código y configuración demuestra cero llamadas a AUTH/USERS/WRITE/FEEDBACK y cero acceso a Users externo.
2. Solo CATALOG permanece como integración GPSpedia read-only.
3. Login, listado, alta, edición, baja lógica, cambio y verificación de contraseña utilizan GOS-Auth/GOS-Admin conforme a ownership.
4. lockSlot, reportes y consumidores indirectos usan los contratos nativos; no hay tabla auxiliar Usuarios ni fallback de sector.
5. Las respuestas mantienen compatibilidad de perfil y nunca exponen hashes.
6. Pruebas sintéticas cubren duplicados, IDs, relaciones huérfanas, credenciales ausentes, sector ambiguo y fallos parciales entre Admin/Auth.
7. Code Review aprobado; no se afirma cierre a partir de auditoría estática.

**Dictamen:** H-101/GOS-RV-045 CONFIRMADO COMO DEUDA DE CÓDIGO. DATA-169 AVANZA EN DISEÑO, CON D25 PENDIENTE. SchemaRegistry sigue BORRADOR NO APROBADO. Sin cambios funcionales, acceso a datos reales ni despliegues.


## 7. Ampliación de auditoría frontend — cardinalidad sectorial y proyecciones

**Archivo:** main.js. Se revisaron todas las referencias de perfil en el archivo:

- 20 referencias a user.Sector / AppState.user.Sector, incluyendo filtros, agenda, asignación, formularios, recepción y perfil del técnico.
- 10 referencias a user.Privilegios / AppState.user.Privilegios, usadas por el organizador de visibilidad frontend y presentación.
- Tres asignaciones directas de Sector durante el login: el valor recibido, y dos ramas de fallback a San Pedro Sula.
- El frontend mantiene un único campo Sector en AppState.user y lo utiliza en múltiples flujos operativos.

**Hallazgo H-169-06 — Perfil frontend escalar y fallbacks distribuidos.** La opción B de D25 (múltiples sectores activos) no se limita a cambiar Usuarios_Sectores: requiere adaptar las 20 referencias, definir sector principal/contexto y revisar cada filtro/operación. La opción A conserva la proyección escalar, pero igualmente requiere retirar los fallbacks silenciosos de San Pedro Sula y gestionar sector ausente explícitamente.

**Hallazgo H-169-07 — Proyección de roles.** Privilegios aparece como campo escalar en el perfil y alimenta la visibilidad frontend. La propuesta de esquema mantiene un RoleID por usuario y el adaptador devuelve el nombre de rol como Privilegios. No se observó una necesidad actual de múltiples roles por usuario.

Esta ampliación no cambia la recomendación D25-A; la decisión sigue pendiente. La evidencia estática no demuestra el comportamiento de deployments ni autoriza cambios de código.


## 8. Resolución D25 por el usuario — asignaciones temporales configurables (2026-12-03)

La decisión del usuario reemplaza las opciones anteriores A/B/C. Cada técnico conserva un sector base permanente y puede recibir una asignación temporal configurable a otra división por ausencia/baja de personal u otra necesidad operativa.

Modelo funcional aprobado:
- GOS-Admin registra sector destino, fecha de inicio, fecha de fin y motivo.
- Se admiten asignaciones futuras y se conserva historial.
- El sector efectivo es el destino de la asignación temporal mientras esté vigente; al finalizar o cerrarse anticipadamente, vuelve al sector base sin modificarlo.
- No se permiten períodos superpuestos por usuario ni dos sectores temporales efectivos a la vez.
- El cierre anticipado registra fecha/hora y motivo.
- Si falta sector base o existe conflicto, se informa; no se usa fallback.
- El campo Sector del frontend sigue representando el sector efectivo; se agregan sector base y datos de vigencia.
- Owner GOS-Admin; no se crea deployment adicional ni se añade RBAC backend.

**Impacto en el diseño:** la propuesta de solo Usuarios_Sectores es insuficiente. Se requiere SectorBaseID en Usuarios y una entidad Asignaciones_Temporales_Sector con ID estable, UsuarioID, SectorDestinoID, FechaInicio, FechaFin, Estado, Motivo y metadatos de cierre. La regla de no solapamiento debe validarse con pruebas sintéticas. El esquema sigue BORRADOR hasta DATA-170/revisión.


## 9. Contrato técnico preliminar para asignaciones temporales (DATA-169)

La expiración no dependerá de un trigger ni de una tarea programada. El sector efectivo se resolverá por fechas cada vez que GOS-Admin entregue el perfil o la asignación:
- Si la fecha operativa actual está dentro de [FechaInicio, FechaFin] y el registro no está cancelado/cerrado, el sector efectivo es SectorDestinoID.
- Si aún no inicia, se informa como Programada y no altera el sector efectivo.
- Si FechaFin ya pasó, la asignación deja de ser efectiva y el sector efectivo vuelve al SectorBaseID, aunque el registro histórico conserve su estado de cierre administrativo original.
- El cierre anticipado guarda FechaCierre y MotivoCierre; a partir de ese momento deja de ser efectiva.
- Fechas de inicio/fin serán valores de fecha ISO (YYYY-MM-DD), inclusivos. La zona horaria operativa debe venir de la configuración única de GOS; no codificar offsets locales en handlers. La zona concreta queda pendiente de confirmar en la configuración del proyecto.
- Para dos intervalos del mismo UsuarioID hay solapamiento si InicioA <= FinB y InicioB <= FinA. GOS-Admin debe rechazar el segundo intervalo cuando se solape, incluidos los límites del mismo día.
- No se requiere proceso batch para devolver al sector base al vencer el plazo; la proyección del sector efectivo se calcula al leer. La limpieza/cambio de estado histórico puede ser una tarea separada, no necesaria para la operación.
- El destino temporal debe ser diferente del SectorBaseID vigente al crear la asignación. Si el sector base cambia durante una asignación futura, GOS-Admin debe volver a validar el conflicto antes de activarla.
- Si existe más de una asignación efectiva por corrupción de datos, el resolver devuelve conflicto explícito y no elige la primera fila ni un sector por defecto.
- El DTO de perfil debe incluir: Sector (efectivo, compatibilidad), SectorBase, EsAsignacionTemporal, SectorTemporal, FechaInicioTemporal, FechaFinTemporal y EstadoAsignacionTemporal. No incluye hashes ni datos de credenciales.

### Pruebas sintéticas de aceptación propuestas

1. Sin asignación temporal: Sector = SectorBase.
2. Asignación futura: se conserva SectorBase hasta FechaInicio.
3. Primer día de vigencia: Sector = SectorDestino.
4. Último día de vigencia: Sector = SectorDestino.
5. Día posterior a FechaFin: Sector = SectorBase sin trigger.
6. Cierre anticipado: retorno a SectorBase desde la fecha/hora de cierre y motivo registrado.
7. Intervalos consecutivos sin solapamiento: permitidos cuando el siguiente comienza el día posterior al fin anterior.
8. Intervalos con un día compartido: rechazados.
9. Dos asignaciones temporales simultáneas: conflicto explícito; no seleccionar arbitrariamente.
10. Usuario sin SectorBase: error funcional claro; no fallback.
11. Destino igual al sector base: rechazo o no-op explícito, sin crear registro redundante.
12. Asignación cancelada antes de iniciar: no modifica el sector efectivo.
13. Sector destino inexistente: rechazo por integridad referencial.
14. DTO de perfil: mantiene Sector efectivo y no expone información de Credenciales.

Estas son pruebas de contrato propuestas, no resultados ejecutados. La implementación y las pruebas automatizadas quedan pendientes de DATA-170/H-101 y revisión de servicios.


## 8. DATA-169-R2 — contrato lógico de catálogos configurables

Se propone una sola fuente de verdad GOS-Admin para Sectores/Divisiones, perfiles de técnicos, Roles y Permisos de UI. El catálogo «Sectores» cubre la división operativa actual; no crear una segunda entidad División hasta que se demuestre que sus atributos/ciclo de vida son diferentes.

Relaciones candidatas:
- Sector 1:N Técnico por SectorBaseID.
- Usuario N:1 Rol por RoleID, alineado con el perfil escalar actual.
- Rol 1:N Permiso UI por RoleID+Módulo+Acción.
- Técnico↔Usuario: cardinalidad sin resolver; UsuarioID opcional/único candidato hasta completar inventario de login y técnicos.
- Asignación temporal D25: FK estable única aún por resolver entre UsuarioID y TecnicoID; no mantener dos fuentes de asignación.

Ciclo de vida: catálogo activo seleccionable; inactivo no aparece para nuevas asignaciones, pero se conserva en historial y relaciones. Nuevos elementos se crean desde panel administrador y deben ser consumidos por las pantallas sin cambios de código. IDs opacos y relaciones por IDs.

### Panel administrador vs panel desarrollador
- Panel administrador: usuarios, técnicos, divisiones/sectores, roles, permisos de interfaz, asignación de roles y asignaciones temporales.
- Panel desarrollador: herramientas técnicas de desarrollo/auditoría/configuración técnica existentes. No es el lugar para administrar personal o roles de operación.
- Los perfiles no son equivalentes ni heredan privilegios entre sí. Los identificadores internos se mantienen estables aunque cambien etiquetas visibles.
- Conforme a la política vigente, el panel organiza la UI; no se implementa control de acceso RBAC en backend.

### Hallazgos adicionales de diseño
- H-169-14: no se ha probado que TecnicoID y UsuarioID sean 1:1; evitar imponer FK UNIQUE sin inventario.
- H-169-15: D25 está documentada con UsuarioID, pero el catálogo operativo Tecnicos tiene identidad propia candidata. Se debe reconciliar antes de fijar la FK.
- H-169-16: centros geográficos fijos y sectores de texto pueden producir selección de coordenadas por defecto incorrecta; las coordenadas serán opcionales y se resolverá ausencia como «sin centro geográfico configurado».

**Estado:** R2 en progreso, modelo lógico candidato registrado. No se modificó código funcional ni esquema desplegado. Siguiente: R3 inventario global de consumidores y relaciones Técnico/Usuario, luego cerrar constraints y diseñar pruebas.



## 9. DATA-169-R3 — inventario estático ampliado de consumidores (2026-12-03)

Archivos activos revisados: main.js, services/gos/gos-core.js, Utilidades/api-config.js, index.html, portal.html, services/gos/despachador.js y Motores de negocio/{agenda,autenticacion,busqueda,consultas,despachador,planificacion,reportes}. Los módulos placeholder revisados no contienen catálogos ni nombres de roles/sectores. Esta revisión cubre rutas principales, no constituye aún búsqueda exhaustiva de los 152 archivos JS/HTML/CSS/JSON del árbol.

Inventario adicional:
- main.js líneas 14–40: comparaciones de rol en RBAC; línea 535, 1098–1099, 1741, 2946 y 3066 repiten arrays de nombres de rol/perfil. Línea 5007 mantiene lista fija de roles del formulario administrativo.
- main.js líneas 1105, 5008 y 2196: catálogos de sectores y centros de mapa estáticos. Otras apariciones de «San Pedro Sula» se usan como defaults en formularios, agenda, cupos, recepción y proyecciones; deben eliminarse o transformarse en estado explícito «sin sector configurado» tras mapear cada flujo.
- main.js línea 2722 contiene fallback de nombre «Carlos Ruiz» para Vendedor; no se considera técnico confirmado, pero es un nombre personal hardcodeado y debe eliminarse como identidad ficticia/default.
- gos-core.js líneas 179–198: seeds de sectores y relaciones demostrativas; líneas 1451–1541 y otros handlers mantienen comparaciones por cadenas de rol. El backend conserva controles heredados por rol/sector incompatibles con la política vigente y no deben copiarse al nuevo GOS-Admin.
- gos-core.js contiene consumidores de Tecnicos por nombre (órdenes, indisponibilidad, firmas, historial, reportes y despachador); los registros vienen de tabla, pero las referencias son textuales en varios recursos. Requiere migración a TecnicoID sin perder etiquetas históricas.
- services/gos/despachador.js línea 141 compara lock.tecnico con tech.nombre; es dependencia por nombre y debe migrarse a ID estable.
- index.html línea 73 solo define etiqueta/navegación de «Técnicos»; no contiene nombres de técnicos ni catálogos de divisiones.
- Motores de negocio/agenda.js, autenticacion.js, busqueda.js, planificacion.js y reportes.js son placeholders sin listas de catálogos; consultas.js no presenta coincidencias de división/rol/técnico. portal.html tampoco presenta coincidencias.

Límites: términos «Técnico» en etiquetas/encabezados no son nombres personales. Coordenadas de centros geográficos son configuración y deben trasladarse a metadatos opcionales. No asumir que cada técnico tiene cuenta de usuario; cardinalidad pendiente.

Nuevos hallazgos:
- H-169-17: referencias operativas a técnico almacenadas/contrastadas por nombre (despachador y tablas de órdenes/firmas/indisponibilidad/historial); riesgo de colisiones y renombres.
- H-169-18: default personal «Carlos Ruiz» en main.js debe desaparecer; no usar personas ficticias como fallback de vendedor/actor.
- H-169-19: defaults de sector aparecen en múltiples flujos; cada uno requiere tratamiento específico, sin reemplazar por otro sector fijo.
- H-169-20: inventario no puede cerrarse solo con main.js/gos-core; queda búsqueda global del resto del árbol y clasificación de Legacy/plantillas antes de retirar rutas.

Estado R3: avance parcial, no cerrado. DATA-169-R2 mantiene pendientes cardinalidad Técnico↔Usuario y FK temporal D25. No cambios funcionales, pruebas runtime, datos reales ni despliegues.



## 10. DATA-169-R4 — auditoría de paneles administrador/desarrollador
- main.js línea 2947 controla la visibilidad del enlace «Administración» mediante una lista hardcodeada que incluye jefe, gerente, desarrollador y administrador. No existe una matriz dinámica consultada desde GOS-Admin.
- main.js alrededor de línea 5007 implementa formulario de usuario con listas fijas de roles y sectores. No se encontró en el código revisado un flujo completo de CRUD de catálogos Sectores/Roles/Permisos desde persistencia.
- index.html línea 73 define una entrada única «Administración»; su visibilidad depende del condicional hardcodeado. La sección actual está centrada en administración de usuarios.
- migracion.html se presenta expresamente como «Módulo de Migración y Consola Técnica» y rotula «Consola de Desarrollador». Debe conservarse como área técnica separada; no convertirla en panel de administrador ni mezclar operaciones de personal con herramientas de desarrollo.
- H-169-21: no se evidencia panel administrador con CRUD dinámico de divisiones, técnicos, roles y permisos; el formulario actual usa listas fijas.
- H-169-22: el acceso a Administración se deriva de cadenas de roles y mezcla perfiles operativos/desarrollador; necesita consumir configuración de UI de GOS-Admin, manteniendo el panel de desarrollador separado.
- Diseño requerido: área de administración con secciones independientes de usuarios/técnicos, divisiones/sectores, roles/permisos de UI y asignaciones temporales; panel de desarrollador independiente para diagnóstico y herramientas técnicas. Las asignaciones de roles se hacen desde administración. La UI no constituye RBAC backend.
- El inventario de rutas activas confirma index.html carga main.js; migracion.html es página separada. No se realizó navegación ni ejecución de la consola, ni llamadas de red.

Estado R4: auditoría de situación actual completada; diseño detallado de pantallas/contratos y pruebas de integración pendiente. DATA-169 continúa abierta.



## 11. DATA-169-R2/R5 — capacidad dinámica y criterios de aceptación
- H-169-23: services/gos/gos-core.js, handleGetDivisionTechniciansCount (línea 2068) devuelve count=4 cuando Tecnicos está vacío y también usa totalTechs.length || 4. Esto inventa capacidad aunque no haya técnicos registrados. La capacidad debe derivarse de registros activos/configuración explícita; si no hay técnicos, devolver 0 o estado vacío, no un número fijo.
- handleGetTechnicians (línea 2180) obtiene técnicos dinámicamente desde la tabla Tecnicos, pero el DTO no proyecta explícitamente un ID contractual normalizado y los consumidores operativos siguen usando nombre. Debe devolver TecnicoID y usarlo en relaciones.
- handleAutoAssignTechnical (línea 683) consulta Tecnicos pero selecciona/almacena el nombre en Ordenes. La migración a TecnicoID debe abarcar selección, orden, disponibilidad, firmas, historial y métricas, conservando nombre como etiqueta histórica/proyección.
- D25 se había documentado con UsuarioID, mientras que el catálogo Tecnicos ya posee ID propio y el modelo operativo asigna técnicos. No fijar FK de Asignaciones_Temporales_Sector hasta determinar si cada técnico tiene cuenta GOS y cómo se relacionan UsuarioID/TecnicoID. Propuesta de trabajo: una identidad canónica para asignaciones temporales y proyección al usuario asociado, si existe.
- Pruebas sintéticas de aceptación propuestas:
  1. Crear división nueva desde Admin y verla en formularios, agenda, filtros y asignaciones sin editar código.
  2. Desactivar división: no aparece para nuevas asignaciones; el historial conserva su nombre/ID.
  3. Crear técnico desde Admin y verlo en asignación/disponibilidad; cambiar su nombre no altera referencias por TecnicoID.
  4. Crear rol nuevo, asignarlo desde Admin y cargar su configuración UI por RoleID sin agregar cadenas al código.
  5. Administrador y desarrollador abren áreas distintas; uno no se convierte en el otro por alias ni comparte automáticamente sus privilegios.
  6. Catálogo vacío no produce divisiones, usuarios, técnicos, roles o capacidad ficticia.
  7. División sin coordenadas no usa centro de otra división.
  8. Asignación temporal D25 resuelve sector efectivo y vuelve al sector base; no hay solapes ni fallback.
  9. El frontend no depende de nombres visibles como claves de relación.
  10. Búsqueda estática final no encuentra listas hardcodeadas de roles/divisiones ni seeds personales en código productivo.
- R5 queda como diseño de pruebas; no se ejecutó runtime. La búsqueda global sigue parcial, por lo que no declarar ausencia total de hardcodes.


## 12. Continuidad 2026-12-07 — evidencia R2/R3 y corrección R5

### Evidencia adicional del modelo Técnico↔Usuario
- services/gos/gos-core.js, handleGetTechnicians (aprox. línea 2180): lee la tabla Tecnicos y devuelve sus columnas normalizadas, pero no define ni proyecta un vínculo UsuarioID.
- services/gos/gos-core.js, handleAutoAssignTechnical (aprox. línea 683): selecciona técnicos por nombre y persiste el nombre en la orden.
- main.js (aprox. línea 362) pasa AppState.user.ID como tecnicoId en una operación de ubicación; el handler correspondiente compara ese valor con el campo ID de Tecnicos. Es evidencia de una convención puntual, no prueba de que todos los técnicos deban tener cuenta GOS ni de cardinalidad 1:1.
- tests/gos/data161-identity-ui-projection-and-legacy-contract.test.js caracteriza un perfil sintético de usuario técnico, pero no demuestra relación universal entre Usuarios y Tecnicos.
- tests/gos/data109-user-sector-duplicate-mapping-runtime.test.js confirma que el esquema Usuarios_Sectores permite duplicados y que update/lookup actúan sobre la primera fila. No se toma como aprobación de ese comportamiento.
- Dictamen: la FK temporal D25 no debe fijarse todavía en UsuarioID ni TecnicoID sin decisión D26. DATA-169-R2 sigue abierta.

### Hallazgo implementado: capacidad ficticia
- services/gos/gos-core.js, handleGetDivisionTechniciansCount: se reemplazaron defaults 4 y 1 por el conteo real, incluido cero.
- main.js: los dos consumidores inicializan capacidad en cero y conservan respuestas cero; no usan fallback de cuatro.
- Respaldo previo: core 449a04adc4856778168fab3ad1b6830be3473185; main 2594c9dd6f18b24df6ed4a5875d09172835d4060.
- Nuevo test runtime con cinco escenarios; ejecución CI pendiente en este punto.
- Limitación conocida: el conteo todavía compara Sector y Técnico por etiquetas textuales y no filtra un campo Estado de técnico no acreditado en el encabezado observado. Resolver al cerrar catálogo/IDs y confirmar contrato.

### Inventario R3 — alcance de esta pasada
- Confirmados call sites en main.js: RBAC por cadenas en el bloque inicial; defaults de sector; maxTechCount; listas fijas de roles/sectores en renderUserFormModal (aprox. línea 5007).
- Confirmados call sites en services/gos/gos-core.js: seeds de cinco sectores y tres relaciones Usuario-Sector en initializeSystem; fallbacks de sector; búsquedas de técnico por nombre; acceso a Users externo (prohibido, debe retirarse).
- Los tests históricos DATA-48/109/110/115/161 documentan comportamientos existentes y deben clasificarse como fixtures/baseline, no tratarse como fuente de catálogo ni requisito operativo.
- La auditoría global del árbol aún no se declara cerrada: quedan páginas HTML/Legacy y consumidores indirectos por clasificar.

Estado: R2 PARCIAL; R3 PARCIAL; R5 IMPLEMENTACIÓN DE CAPACIDAD AÑADIDA, CI pendiente. H-101/GOS-RV-045 abierto. DATA-170, Gate 0, F-33 y Beta no liberados.


## 13. Inventario ampliado R3 y diseño R4 — 2026-12-07

- Archivos activos revisados adicionalmente: index.html, migracion.html, portal.html, Interfaces/HTML/portal.html, Utilidades/api-config.js, Motores de negocio (ocho módulos), services/gos/despachador.js, services/GPSpedia/catalog.js y archivos Legacy de usuarios/autenticación.
- main.js conserva arrays de roles, fallbacks de sector y listas de roles/sectores en formulario administrativo.
- gos-core.js conserva seeds de sectores/relaciones demo, usuarios auxiliares y referencias textuales de técnicos; H-101 externo permanece pendiente.
- api-config.js aún declara AUTH/USERS/WRITE/FEEDBACK legacy. No retirar rutas aisladas sin completar transición coordinada GOS-Admin/GOS-Auth/ServiceRouter.
- Los seis motores agenda/autenticacion/busqueda/planificacion/reportes/sincronizacion continúan stubs; consultas/despachador tienen lógica sin listas de catálogos operativos.
- services/GPSpedia/catalog.js se clasifica como código del servicio CATALOG externo; no modificar ni usar como fuente de roles GOS.
- Legacy/users, Legacy/auth y Legacy/gpspedia/users.html contienen roles históricos; no son catálogos activos de GOS.
- Se diseñó R4 en diseno_panel_administrador_GOS_DATA169_R4_2026-12-07.md. Incluye usuarios/técnicos, sectores, roles/permisos UI y asignaciones D25; la consola de desarrollador se mantiene aparte. No implementado por contratos/SchemaRegistry pendientes.
- R3 sigue PARCIAL; 147 archivos JS/HTML en el árbol; no se ejecutó un barrido exhaustivo automatizado. No afirmar ausencia de hardcodes.


### Ampliación del inventario R3 (2026-12-07)
- La revisión se extendió a 36 archivos de implementación/HTML seleccionados.
- Utilidades/helpers.js y módulos stub no contienen listas de roles/sectores. Los stubs no se consideran funcionalidad modular implementada.
- Legacy/gpspedia/ui.js y Legacy/utilities/utilities.js mantienen nombres de roles históricos; Legacy/users/auth y users.html también contienen reglas antiguas. Se mantienen clasificados como Legacy.
- services/GPSpedia/catalog.js contiene su propio modelo de roles para el servicio externo CATALOG. No modificarlo ni reutilizarlo como catálogo GOS.
- Total árbol: 147 archivos JS/HTML; 36 revisados focalizadamente. R3 permanece parcial porque no se ejecutó escaneo automatizado exhaustivo ni revisión línea por línea de todos los tests/archivos.


### Cierre del inventario de fuentes R3 (2026-12-07)
- Árbol verificado: 36 archivos JS/HTML de implementación/Legacy/portal/servicios y 111 archivos de pruebas bajo tests/ (147 total).
- Se revisaron los 36 archivos no pertenecientes a tests/. Los hardcodes operativos relevantes están concentrados en main.js y services/gos/gos-core.js.
- services/GPSpedia/catalog.js y Legacy contienen reglas históricas/propias de integración y no se deben transformar en catálogos GOS.
- R3 inventario de fuentes: COMPLETADO. La sustitución de hardcodes y el diseño de pruebas de aceptación continúan pendientes; no se declara DATA-169 cerrada.
