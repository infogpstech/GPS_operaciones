# GOS-DATA-169-R2 — Modelo lógico de catálogos configurables
Fecha: 2026-12-07
Estado: PROPUESTA TÉCNICA PARCIAL — NO ES SCHEMAREGISTRY APROBADO

## 1. Alcance

Definir el contrato conceptual para Sectores/Divisiones, Técnicos, Usuarios, Roles, Permisos UI y asignaciones temporales D25. La fuente de verdad operativa pertenece a GOS-Admin. GOS-Dispatch y GOS-Scheduler consumen referencias estables; no mantienen catálogos duplicados. El panel de desarrollador permanece separado del panel administrador.

La aprobación de ownership D01-D11 permite documentar este reparto, pero no aprueba automáticamente cardinalidades, claves, nullability, defaults ni migraciones. DATA-170 permanece bloqueada hasta cierre revisado de DATA-169.

## 2. Decisiones ya establecidas

- El usuario exige que divisiones/sectores, técnicos y roles no estén hardcodeados; deben poder agregarse y administrarse desde GOS-Admin sin modificar código.
- Administrador y desarrollador son perfiles distintos y no comparten privilegios por alias o inferencia.
- La configuración de roles/permisos organiza la interfaz frontend. No introducir RBAC, middleware ni autorización por rol/sector en los servidores.
- GOS tendrá identidad propia. GOS-Admin administra usuarios/perfiles/roles/permisos/sectores; GOS-Auth administra credenciales. Persistencia exclusivamente GOS.
- GPSpedia/CATALOG read-only es la única integración externa. Está prohibido acceder a Users, AUTH, WRITE o FEEDBACK de GPSpedia.
- D25: cada técnico conserva sector base; puede tener una asignación temporal a otro sector con inicio, fin, motivo e historial; se prohíben solapes; al vencer/cerrar vuelve al sector base. La UI proyecta Sector como sector efectivo y muestra SectorBase y vigencia. Sin fallback silencioso.

## 3. Modelo conceptual propuesto

### 3.1 Sectores
- Entidad canónica: Sectores.
- Campos conceptuales: SectorID estable, Nombre, Estado, metadatos geográficos opcionales y timestamps.
- División y sector se representan por el mismo catálogo operativo mientras no exista evidencia funcional de que sean entidades distintas.
- Las referencias usan SectorID; Nombre solo es etiqueta visible.
- Desactivar evita nuevas asignaciones, pero no elimina historial ni relaciones existentes.
- Coordenadas no son obligatorias. Un sector sin coordenadas no hereda el centro de otro.

### 3.2 Técnicos
- Entidad: Tecnicos.
- Campos conceptuales: TecnicoID estable, UsuarioID NOT NULL + UNIQUE FK a Usuarios.UsuarioID, Nombre visible, Estado y SectorBaseID FK a Sectores.
- GOS-Admin es owner de la identidad/perfil Tecnicos conforme a Instrucciones.md D26. SectorBaseID es la referencia permanente del técnico para D25.
- Lat/Lng/UltimaAct están mezclados en la hoja legacy; se propone Tecnicos_Ubicacion bajo GOS-Dispatch para telemetría, sujeto a aprobación explícita. No hay doble writer ni implementación física.
- Órdenes, indisponibilidad, firmas, viajes e historial deben migrar a TecnicoID; el nombre queda como proyección/etiqueta histórica, no clave relacional.
- Decisión D26 aprobada: todo técnico debe tener una cuenta GOS vinculada obligatoriamente y dicha cuenta debe tener asignado el rol Tecnico.

### 3.3 Usuarios y vínculo técnico
- Usuarios pertenece a GOS-Admin; Credenciales a GOS-Auth.
- La proyección de perfil mantiene compatibilidad frontend temporal con Nombre_Usuario, Nombre_Completo, Privilegios, Sector e ID; no expone hash.
- D26 aprobada: relación obligatoria 1:1 entre Tecnicos y Usuarios. Tecnicos.UsuarioID es NOT NULL, UNIQUE y FK a Usuarios.UsuarioID; GOS-Admin es owner de ambas entidades.
- Toda cuenta que tenga el rol Tecnico debe corresponder a exactamente un perfil Tecnicos; no puede existir perfil técnico sin cuenta ni cuenta con rol Tecnico sin perfil técnico.
- La asignación del rol debe referenciar RoleID del catálogo Roles de GOS-Admin. El texto visible Tecnico identifica el rol funcional, pero los consumidores deben operar por ID estable.
- TecnicoID continúa siendo la identidad canónica operativa; UsuarioID identifica la cuenta de acceso y el vínculo entre ambos perfiles.

### 3.4 Roles y permisos UI
- Roles: RoleID estable, Nombre editable, Estado.
- Permisos UI: PermissionID estable, RoleID, Módulo, Acción y Estado.
- Usuario proyecta RoleID como referencia; la UI resuelve el nombre y permisos desde GOS-Admin.
- D27 aprobada: cada cuenta tiene un único Usuarios.RoleID escalar; no existe tabla puente Usuario_Roles. Una cuenta ACTIVE debe tener un RoleID; PROVISIONING puede permanecer sin asignar.
- No comparar nombres visibles para determinar privilegios internos. Los identificadores internos no cambian al renombrar un rol.
- Administrador y desarrollador deben mapearse a perfiles/roles separados y áreas de UI separadas.

### 3.5 Asignaciones temporales D25
- Tabla conceptual Asignaciones_Temporales_Sector, propiedad GOS-Admin.
- Identidad de asignación: AsignacionTemporalID estable.
- Sector destino: SectorDestinoID.
- FK del sujeto: TecnicoID → Tecnicos.TecnicoID (D26 aprobada). No utilizar UsuarioID como identidad de las asignaciones temporales.
- Datos de negocio: fecha inicio, fecha fin inclusiva, motivo, estado, fecha/motivo de cierre anticipado y timestamps.
- Resolver sector efectivo en lectura; no usar triggers para restaurar el sector base.
- Rechazar solapamientos para la identidad canónica. Conflictos o ausencia de sector base deben producir error explícito.

## 4. Restricciones que NO se aprueban todavía

- PK/UK/FK finales y tipos/nullability de cada columna, excepto la decisión conceptual D26 ya aprobada: relación 1:1 obligatoria y FK temporal por TecnicoID.
- Unicidad del nombre de sector/rol.
- Nullability/defaults y valores de estado.
- Columnas físicas finales y constraints de integridad de roles/permisos; D27 ya resolvió un único RoleID escalar por cuenta.
- Migración de referencias textuales existentes.
- Zona horaria operativa concreta.
- Bootstrap y seeds de catálogo.

No implementar SchemaRegistry, migración ni cambios de datos reales por inferencia.

## 5. Evidencia revisada

- services/gos/gos-core.js: handleGetTechnicians devuelve filas de Tecnicos sin proyectar UsuarioID.
- services/gos/gos-core.js: handleAutoAssignTechnical selecciona/guarda nombre visible.
- main.js: una operación de ubicación envía AppState.user.ID como tecnicoId; el handler compara con Tecnicos.ID. Es una convención de un call site, no evidencia de cardinalidad universal.
- tests/gos/data161-identity-ui-projection-and-legacy-contract.test.js usa usuarios técnicos sintéticos, no demuestra vínculo universal.
- tests/gos/data109-user-sector-duplicate-mapping-runtime.test.js demuestra duplicados y actualización de primera fila en Usuarios_Sectores; es baseline defectuoso, no contrato aprobado.
- initializeSystem incluye seeds demostrativos de sectores y relaciones usuario-sector; su retiro requiere migración/bootstrap coordinado y pruebas, no se modifica en esta tarea.
- handleGetDivisionTechniciansCount tenía capacidad ficticia 4/1. Se corrigió en este commit, con pruebas específicas.

## 6. Decisión D26 — resuelta

D26 fue aprobada por el usuario el 2026-12-07: todo técnico debe tener cuenta GOS y rol Tecnico; relación obligatoria 1:1; UsuarioID obligatorio y único en Tecnicos; las asignaciones temporales D25 referencian TecnicoID. Ver el formulario de aprobación para el registro completo. La decisión de negocio está resuelta, pero la materialización de constraints queda pendiente de revisión DATA-169 y SchemaRegistry.

## 7. Próximos pasos

1. Incorporar D26 aprobada en el modelo lógico de identidad, técnicos y asignaciones temporales; verificar ownership y consistencia Admin/Auth.
2. Completar y revisar R2: IDs, cardinalidades, PK/UK/FK, nullability, flujo de alta coordinada e idempotencia.
3. Mantener R3 inventario de fuentes completado; planificar eliminación de hardcodes con contratos aprobados.
4. Completar R4: CRUD de catálogos y separación de paneles administrador/desarrollador.
5. Ejecutar R5 con fixtures sintéticos y CI.
6. Cerrar DATA-169 mediante Code Review; solo entonces DATA-170 SchemaRegistry v1.


## 8. Addendum de decisión aprobada D26 (2026-12-07)

La decisión de negocio queda fijada así:

| Relación | Contrato aprobado |
|---|---|
| Técnico ↔ cuenta GOS | 1:1 obligatoria |
| Tecnicos.UsuarioID | NOT NULL + UNIQUE + FK a Usuarios.ID (candidato conceptual, owner GOS-Admin) |
| Cuenta GOS de técnico | Debe tener el rol Tecnico mediante RoleID del catálogo GOS |
| Cuenta con rol Tecnico ↔ perfil | Debe existir exactamente un perfil Tecnicos asociado |
| Identidad operativa | TecnicoID |
| Asignaciones_Temporales_Sector | FK TecnicoID → Tecnicos.TecnicoID |
| UsuarioID en asignaciones temporales | No utilizar como FK del sujeto |

### Implicaciones de implementación pendientes de validación
- GOS-Admin mantiene el perfil Usuarios, el perfil Tecnicos, Roles y la relación; GOS-Auth mantiene exclusivamente credenciales. La creación de cuenta y perfil requiere un flujo coordinado con idempotencia y recuperación ante fallos parciales, sin transferir propiedad de datos entre servicios.
- El esquema debe definir cómo asegurar la regla inversa: un usuario asignado al rol Tecnico debe tener perfil técnico. UNIQUE/NOT NULL en Tecnicos.UsuarioID asegura solo una dirección; la otra se valida mediante comando coordinado y pruebas de integridad, o una constraint compatible con el almacenamiento aprobado. No asumir triggers/transactions no soportados por Sheets.
- D27 posterior a D26 resuelve que toda cuenta tiene un único RoleID escalar. Las cuentas técnicas reciben el RoleID configurable del rol funcional Tecnico. No crear tabla puente ni permitir colecciones.
- Los técnicos y usuarios se crean nativamente en GOS. No consultar, exportar ni migrar datos de Users de GPSpedia.
- Las referencias históricas por nombre se migrarán a TecnicoID mediante mapeo verificable; las coincidencias ambiguas deben quedar en cuarentena para resolución, nunca asignarse automáticamente por nombre.

D26 resuelve la decisión de negocio, pero no aprueba el SchemaRegistry ni autoriza cambios sobre datos reales, deployments, Gate 0, F-33 o Beta.


## 9. Contrato ejecutable de provisión — referencia aislada (2026-12-07)

Se añadió `tests/gos/data169-technician-provisioning-contract.test.js`, un harness Node.js ejecutable con adaptadores sintéticos para materializar y probar la secuencia propuesta sin conectarse a deployments, Apps Script ni hojas reales.

Secuencia implementada en el harness:
1. GOS-Admin prepara Usuario y Técnico en estado `PROVISIONING`, sin rol Tecnico activo.
2. GOS-Auth crea o confirma la credencial mediante la misma clave idempotente y UsuarioID. La contraseña solo cruza el adaptador Auth; nunca se incluye en comandos Admin.
3. Tras confirmación de Auth, GOS-Admin realiza una transición local atómica: asigna el RoleID recibido desde catálogo y activa usuario y perfil técnico.
4. Si Auth o la activación Admin fallan, la identidad permanece `PROVISIONING`; un reintento con la misma clave recupera los mismos IDs y continúa sin duplicar usuario, técnico ni credencial.
5. Reutilizar una clave con contenido distinto, reclamar un TecnicoID existente con otra operación o omitir IDs/RoleID se rechaza.

Cobertura añadida: alta/reintentos, fallo Auth/Admin, RoleID activo/desconocido/configurable, desactivación de rol y recuperación, cardinalidad D26/D27, integridad Admin/Auth, CredentialID PK/UNIQUE, UsuarioID UNIQUE, FK RoleID, allowlists Admin/Auth, DTO sin secretos y normalización canónica de username.

**Límite deliberado:** es un modelo ejecutable de contrato y pruebas sintéticas, no está conectado al runtime ni constituye aprobación de endpoints, despliegues, almacenamiento o transacciones distribuidas. La activación atómica descrita debe ser implementada dentro de GOS-Admin; el coordinador solo ordena llamadas entre propietarios. Gate 0/F-33 y aprobación DATA-169 siguen siendo obligatorios antes de integrar.


### 9.1 Integridad bidireccional D26 materializada en el harness

El harness valida explícitamente ambos sentidos de D26:
- Cada perfil Tecnicos debe apuntar a un usuario existente, y ese usuario debe contener el RoleID Tecnico resuelto desde catálogo.
- Cada cuenta que contiene el RoleID Tecnico debe tener exactamente un perfil técnico.
- Una cuenta no puede estar vinculada a más de un perfil; tampoco se acepta perfil huérfano, cuenta técnica huérfana o perfil con rol distinto.
- Las validaciones se ejecutan con IDs sintéticos mediante `assertD26Integrity`; no simulan constraints físicas de Sheets ni sustituyen la validación transaccional local que deberá implementar GOS-Admin.


## 10. Contrato ejecutable D25 — asignaciones temporales por TecnicoID

Se añadió `tests/gos/data169-temporary-sector-assignment-contract.test.js` como harness sintético:
- El sujeto de la asignación es exclusivamente `TecnicoID`; no se usa UsuarioID ni nombre visible.
- El rango de fechas es inclusivo y los solapamientos se calculan por el mismo TecnicoID.
- Se permiten períodos coincidentes para técnicos diferentes.
- El sector efectivo se proyecta desde SectorBaseID o desde la asignación temporal vigente; al finalizar/cerrar vuelve al sector base sin modificarlo.
- Cierre anticipado exige fecha dentro del rango y motivo; la fecha de cierre limita el intervalo real y libera fechas posteriores para nuevas asignaciones.
- Ausencia de sector base y múltiples sectores efectivos producen error explícito; no hay sector predeterminado.
- La zona horaria no se decide en este harness: las fechas ISO se consideran previamente normalizadas a la zona operativa que se apruebe.

El harness no crea tablas ni modifica runtime/Sheets. Los contratos físicos y la integración siguen sujetos a DATA-169, SchemaRegistry y Gate 0/F-33.


## 11. Mapeo seguro de referencias históricas a TecnicoID

Se añadió `tests/gos/data169-technician-reference-mapping.test.js` como utilidad de referencia para migrar relaciones históricas almacenadas por nombre:
- Normaliza espacios, mayúsculas/minúsculas y diacríticos para buscar candidatos.
- Solo asigna TecnicoID cuando existe exactamente un ID estable candidato.
- Nombres ambiguos (dos técnicos con nombre equivalente) y nombres sin coincidencia se envían a cuarentena con motivo y candidatos.
- Conserva los campos de origen y no deriva IDs a partir del nombre visible.
- Duplicados de catálogo que apuntan al mismo TecnicoID no generan ambigüedad artificial.

No ejecuta migración ni lee datos reales; la salida de cuarentena requiere resolución explícita antes de cualquier cutover.


## DATA-169 — preflight de migración de referencias a TecnicoID (2026-12-07)
- Auditoría del alcance: el mapeador previo resolvía nombres únicos y enviaba nombres ambiguos/ausentes a cuarentena, pero no detectaba referencias fuente duplicadas ni identificadores de referencia vacíos antes de generar un plan.
- Implementación limitada al harness sintético: `buildTechnicianMigrationPreview` genera una vista previa determinista, marca `DRY_RUN`, informa cero escrituras, preserva los registros fuente y pone en cuarentena IDs de referencia duplicados o ausentes.
- Admite nombres de campos configurables para adaptar la previsualización a diferentes tablas sin modificar la fuente original.
- No realiza migración, escritura, acceso a Apps Script, hojas reales ni GPSpedia. No modifica runtime productivo.
- Backup previo del archivo de pruebas: blob `40de2c3532f66ce4f75f152c44ed2ecf263b86ee`.
- Pruebas nuevas: IDs duplicados, ID ausente, campos personalizados y no mutación de datos. CI pendiente.
- DATA-169-R2 continúa abierto por cierre de constraints lógicas, reconciliación documental F-33/SchemaRegistry y Code Review; D27 está resuelta. DATA-170, Gate 0, F-33 y Beta siguen bloqueados.


## DATA-169-R2 — evidencia de cardinalidad de roles y decisión D27 pendiente (2026-12-07)
Auditoría focalizada de consumidores existentes:
- `main.js`: el objeto RBAC lee un único valor escalar `AppState.user.Privilegios` y compara cadenas (líneas 14–25); los formularios mantienen una lista fija de roles (alrededor de línea 5006). Otros bloques repiten comparaciones escalares.
- `services/gos/gos-core.js`: el contrato legacy de usuarios recibe un campo escalar `privilegios`, lo devuelve desde una columna y lo actualiza en una sola celda; no representa una relación Usuario_Roles.
- El inicializador contiene catálogos Roles y Permisos, pero Permisos referencia el rol mediante texto en el esquema legacy. Esto no constituye un contrato RoleID/Usuario_Roles aprobado.
- La arquitectura de ocho servicios asigna perfiles/roles/permisos a GOS-Admin y deja la organización de visibilidad al frontend; no autoriza RBAC backend.
- Evidencia insuficiente para concluir que el producto deba prohibir roles adicionales: el runtime actual es legado y no define necesidades futuras de composición. No fijar cardinalidad por inferencia.
Estado: PENDIENTE DE DECISIÓN D27. DATA-169-R2 no puede cerrar su cardinalidad de asignación de roles hasta respuesta del usuario. Las demás tareas independientes continúan habilitadas.


## 12. Decisión aprobada D27 — cardinalidad única de rol y proyección frontend (2026-12-07)

- **Aprobada:** Usuarios.RoleID es un único valor escalar FK a Roles.RoleID. No existe Usuario_Roles ni arreglo roleIds.
- En PROVISIONING puede estar sin asignar; una cuenta ACTIVE debe tener exactamente uno.
- GOS-Admin administra el catálogo y asignación. Backend incluye RoleID en el DTO y no revalida roles/permisos en cada llamada operativa.
- Frontend utiliza RoleID y permisos UI configurables para presentar menús y acciones; los nombres visibles son etiquetas, no claves de lógica.
- Evitar consultas repetitivas: proyectar rol junto al perfil y reutilizar el estado frontend durante la sesión.
- D27 cierra la cardinalidad de roles en R2. Continúan pendientes la conciliación final de SchemaRegistry/matriz, revisión de PK/FK/UK lógicas, migración nativa sin Users externo, Code Review y aprobación de Tecnicos_Ubicacion si se decide materializar.


## DATA-169-R2 — proyección dinámica de permisos UI por RoleID (2026-12-07)
- Se amplió el harness con `resolveFrontendPermissions`: resuelve permisos activos usando RoleID, catálogo Roles y filas de permisos; no compara nombres visibles ni usa roles hardcodeados.
- Se comprueba que RoleID desconocido/inactivo produce una lista vacía, sin fallback, y que GOS-Auth no recibe RoleID ni permisos UI al crear credenciales.
- CI run `47934062577` sobre `5ba5808f664184266012d78a85d13a86687e0fb2`: SUCCESS; `npm test` 311/311 PASS, 0 FAIL.
- El harness sigue siendo contrato sintético, no implementación conectada a runtime. No modificar main.js/gos-core.js ni crear endpoints hasta completar DATA-169, DATA-170, F-33 y Gate 0 según la norma.
- Próximo R2: concluir la conciliación de matriz/SchemaRegistry, resolver la propuesta Tecnicos_Ubicacion con aprobación explícita si se materializa, completar Code Review y confirmar gates antes de DATA-170.


## 13. Auditoría focalizada Admin/Auth — H-R2-01..06 (2026-12-07)
El expediente auditoria_focalizada_DATA169_R2_2026-12-07.md registra la revisión. D27 permanece resuelta. El harness aún no demuestra resolución de RoleID contra catálogo activo ni invariantes completas de credenciales. La secuencia Admin→Auth→Admin es válida como contrato de referencia, pero requiere pruebas de rol inactivo/desconocido, recuperación, integridad Admin/Auth y allowlists de payload. PK/FK/UK, normalización y estados siguen en diseño. Sheets no proporciona FK/UK ni transacciones ACID cross-service; cada owner valida invariantes en sus comandos y procesos de reconciliación.

## 14. Plan controlado
Ver plan_implementacion_DATA169_R2_Admin_Auth_2026-12-07.md. Próxima implementación: fases 1 y 2 en harness aislado. No modificar runtime, endpoints, SchemaRegistry físico, Apps Script ni datos reales. DATA-169-R2 no cierra hasta CI, comparación con backups, revisión cruzada y Code Review.


## 15. DATA-169-R2 — propuesta consolidada de claves, relaciones y estados (2026-12-07)
Estado: DISEÑO LÓGICO PROPUESTO PARA DATA-169; todavía no es SchemaRegistry aprobado ni migración física.

| Entidad | PK | FK/UK y obligatoriedad lógica |
|---|---|---|
| Usuarios (Admin) | UsuarioID | RoleID→Roles.RoleID; NombreUsuarioClave UNIQUE; RoleID nullable solo en PROVISIONING y obligatorio en ACTIVE |
| Tecnicos (Admin) | TecnicoID | UsuarioID NOT NULL + UNIQUE→Usuarios.UsuarioID; SectorBaseID NOT NULL→Sectores.SectorID |
| Roles (Admin) | RoleID | etiqueta editable; el ID permanece estable; desactivación lógica |
| Permisos UI (Admin) | PermissionID | RoleID NOT NULL→Roles.RoleID; UNIQUE(RoleID, Modulo, Accion); no es autorización backend |
| Sectores (Admin) | SectorID | ID estable; desactivación lógica, conservar referencias históricas |
| Credenciales (Auth) | CredentialID | UsuarioID NOT NULL + UNIQUE→Usuarios.UsuarioID; hash/estado solo en Auth |
| Asignaciones_Temporales_Sector (Admin) | AsignacionTemporalID | TecnicoID NOT NULL→Tecnicos.TecnicoID; SectorDestinoID NOT NULL→Sectores.SectorID; no solapar rangos por TecnicoID |

### Normalización de Nombre_Usuario
Clave lógica canónica: `NFC(trim(Nombre_Usuario)).toLowerCase()`, aplicada por GOS-Admin antes de verificar unicidad y persistir. Se conserva el nombre de presentación si el producto lo requiere, pero la comparación usa la clave canónica. Antes de imponer UK en datos existentes debe ejecutarse preflight de colisiones; no se altera ni importa Users externo. No aplicar NFKC ni transformaciones de caracteres de compatibilidad sin evidencia de producto.

### Estados e invariantes
- Usuarios/Tecnicos: PROVISIONING → ACTIVE; desactivación lógica a INACTIVE. ACTIVE exige RoleID; para Técnico, D26 exige cuenta/rol funcional y perfil 1:1.
- Roles/Sectores: ACTIVE o INACTIVE; desactivar no elimina ni reescribe referencias históricas.
- Credenciales: ACTIVE o INACTIVE; ACTIVE en Usuarios requiere credencial ACTIVE confirmada. Una credencial puede existir mientras la cuenta siga PROVISIONING por fallo recuperable de activación Admin.
- Asignación temporal: SCHEDULED/ACTIVE/CLOSED/CANCELLED/EXPIRED, sujeto a fechas inclusivas y anti-solape D25 por TecnicoID. La zona horaria operativa debe quedar fijada en el contrato temporal antes de materialización.
- Las altas y cambios de rol de una cuenta técnica deben mantener D26 en ambas direcciones; no activar la cuenta antes de confirmar Auth.

### Generación, borrado e integridad entre owners
- PK opacas, estables y no derivadas de row count/posición; UUID o equivalente generado por el owner. El generador físico y el tipo de columna se fijarán en DATA-170/F-33.
- Cada owner valida sus PK/UK y FKs locales dentro de sus comandos. Admin valida Usuarios.RoleID y Tecnicos.UsuarioID/SectorBaseID; Auth valida CredentialID y unicidad de UsuarioID; los vínculos entre deployments se verifican durante la provisión coordinada y mediante reconciliación, no consultando Admin/Auth en cada operación.
- Sheets no aporta FK/UK ni transacción ACID cross-service. No afirmar constraints físicas: se implementan validaciones del owner, locks locales, idempotencia y auditoría de huérfanos.
- No borrado físico ni cascadas sobre entidades referenciadas; usar INACTIVE y preservar historia.
- No tabla Usuario_Roles ni colecciones; RoleID es un único escalar. No hardcodear nombres/IDs de roles, sectores o técnicos.

### Límite de aprobación
Esta propuesta cierra el diseño conceptual de R2 para claves y reglas, pero no aprueba columnas/tipos/nullability físicos, hojas, SchemaRegistry, migración, endpoints, despliegues ni acceso a datos reales. Esos elementos corresponden a DATA-170/F-33 y sus gates.


## 16. Reconciliación de ownership F-33 — Tecnicos (2026-12-07)
Instrucciones.md D26 y arquitectura_servicios_GOS.md determinan que GOS-Admin es el único propietario de Tecnicos como perfil de identidad. La fila anterior de la matriz F-33 y la fila inicial del SchemaRegistry que asignaban Tecnicos a GOS-Dispatch eran obsoletas y se corrigen. GOS-Dispatch consume TecnicoID/SectorID y no escribe la identidad.

La hoja legacy mezcla identidad (ID/Nombre/Sector) con telemetría (Lat/Lng/UltimaAct). Se propone Tecnicos_Ubicacion bajo GOS-Dispatch para separar la ubicación de alta frecuencia, sin duplicar Nombre/RoleID/SectorBaseID. Esta entidad y su ownership son una propuesta pendiente de aprobación; no forman parte de las entidades aprobadas ni se implementan en R2. Mientras siga pendiente, no se crea segundo writer ni se modifican las columnas reales.


## 17. Estado de implementación sintética y revisión F-33 (2026-12-07)
El harness de DATA-169-R2 pasa 324/324 pruebas en CI (run 47937175409, commit a8a3a7bd1c7e55f1898259b8ff2c4ab844b9dfd0). Se cubren RoleID configurable/activo, recuperación idempotente, D26/D27, integridad Admin/Auth, CredentialID y normalización NFC/trim/lowercase. Es contrato sintético, no runtime.

La revisión cruzada alinea Tecnicos (perfil) con GOS-Admin según Instrucciones.md D26. D25 usa TecnicoID. La entidad Tecnicos_Ubicacion bajo GOS-Dispatch queda como propuesta de ownership pendiente de aprobación, sin tabla ni endpoint. SchemaRegistry continúa borrador y no se libera DATA-170/F-33/Gate 0/Beta.
