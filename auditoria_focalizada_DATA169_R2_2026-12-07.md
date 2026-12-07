# Auditoría focalizada DATA-169-R2 — Admin/Auth
Fecha: 2026-12-07 · Rama: v1_work · HEAD auditado: d608e28cbb7eec27377e080d40fdb5b25244692d
Estado: auditoría focalizada completada; harness controlado pendiente.
Alcance: modelo Usuarios/Tecnicos/Roles/Permisos/Credenciales, ownership, cardinalidad, claves, integridad, alta coordinada e idempotencia. Revisión estática de documentación, tests y código legacy. Sin ejecución de handlers, acceso a Sheets/Drive, GPSpedia ni deployments.

## Evidencia
Revisados Instrucciones.md, Instrucciones.txt, README.MD, checkpoint, tareas, auditoría, changelog, plan de trabajo, modelo R2, SchemaRegistry preliminar, diseño R4, arquitectura, matriz F-33, auditorías de identidad/ownership, tests/gos/data169-technician-provisioning-contract.test.js y bloque de usuarios de services/gos/gos-core.js. HEAD y main consultados en GitHub; main permanece en 203f3c36b7ca41bdbab8b9001a2e2905a8ef7a40.

## Ownership conciliado
- GOS-Admin: Usuarios y RoleID, Roles, Permisos UI, Tecnicos, Sectores y asignaciones temporales.
- GOS-Auth: Credenciales exclusivamente, vinculadas por UsuarioID único.
- No crear GOS-Users adicional ni duplicar catálogos/credenciales.
- D25: sector base y asignación temporal por TecnicoID.
- D26: Técnico↔cuenta GOS 1:1; cuenta con rol Tecnico y perfil asociado.
- D27: un RoleID escalar por cuenta; PROVISIONING puede estar sin rol; ACTIVE requiere uno. Frontend resuelve permisos UI por RoleID; backend no revalida rol por petición.

## Hallazgos
### H-R2-01 — RoleID no se valida contra catálogo activo
En el harness, validateRequest solo comprueba que tecnicoRoleId sea una cadena no vacía. La fixture no modela Roles y la prueba denominada “RoleID de catálogo” no prueba existencia/estado. El comando GOS-Admin debe validar el ID contra su catálogo al preparar y activar; no se consulta en cada llamada operativa.

### H-R2-02 — Integridad transversal Admin/Auth incompleta
assertD26Integrity valida Usuarios↔Tecnicos, pero no expresa invariantes de Credenciales. La secuencia normal crea credencial antes de activar, pero faltan casos de ACTIVE sin credencial, PROVISIONING sin credencial, credencial huérfana y duplicidad por UsuarioID. Debe probarse la reconciliación sin introducir consultas Auth por petición.

### H-R2-03 — Allowlist de payloads y DTO insuficientemente explícita
Se prueba que Auth no recibe RoleID/permisos y Admin no recibe contraseña en un caso, pero no se fija el conjunto permitido de campos ni se valida una proyección completa sin secretos. Endurecer contrato: password solo cruza a Auth; hashes nunca se devuelven; RoleID/permisos no pertenecen a Credenciales.

### H-R2-04 — Falta escenario de rol desactivado durante PROVISIONING
La recuperación cubre fallos Auth y activación Admin, pero no el cambio de estado del catálogo entre preparación y activación. Debe permanecer PROVISIONING, sin duplicar identidad, y recuperarse con el mismo requestId cuando el RoleID vuelva a estar activo.

### H-R2-05 — PK/FK/UK, normalización y estados aún no cerrados
El modelo no fija todavía tipos/nullability físicos, normalización canónica de Nombre_Usuario, catálogo de estados y restricciones completas. No imponer UK de nombre visible sin normalización y preflight de colisiones. Sheets no ofrece FK/UK ni transacción ACID entre deployments: cada owner debe validar en sus comandos y reconciliaciones; no fingir constraints físicas.

### H-R2-06 — Nombre real del README
El repositorio contiene README.MD; README.md no existe. No crear duplicado ni declarar ausente el README.

## Riesgos/dependencias
No activar cuenta antes de confirmación Auth. Si Admin falla después de crear credencial, PROVISIONING es recuperable; no borrar credencial automáticamente. Desactivar en vez de borrar entidades referenciadas. No introducir RBAC, middleware, claims, tokens o KDF costosa. Users/AUTH/WRITE/FEEDBACK de GPSpedia continúan prohibidos; CATALOG read-only es la única integración externa.

## Dictamen
D27 está resuelta. DATA-169-R2 sigue abierta por H-R2-01..05. Se permite implementar únicamente harness Node y documentación. No tocar main.js, gos-core.js, endpoints, Apps Script, SchemaRegistry físico ni datos reales. Gate 0/F-33/Beta siguen bloqueados.

## Tareas
R2-T01 catálogo RoleID activo y validación en Admin; R2-T02 auditor de integridad Admin/Auth; R2-T03 allowlists y DTO sin secretos; R2-T04 rol desactivado y recuperación idempotente; R2-T05 constraints lógicas/normalización/estados; R2-T06 revisión cruzada y Code Review.


## Addendum de revisión cruzada F-33 — H-R2-07/H-R2-08 (2026-12-07)
### H-R2-07 — contradicción de ownership de Tecnicos
La normativa vigente Instrucciones.md (D26, líneas 616-630) y arquitectura_servicios_GOS.md establecen que GOS-Admin es propietario de perfiles operativos de técnicos y de la entidad Tecnicos. La matriz F-33 todavía asigna Tecnicos a GOS-Dispatch (perfil operativo/ubicación), y el SchemaRegistry preliminar repite esa asignación en la fila de inventario, aunque su addendum D26 posterior ya establece GOS-Admin. Se trata de documentación obsoleta, no de una nueva decisión de negocio.
Resolución normativa: Tecnicos (TecnicoID, UsuarioID, Nombre, Estado, SectorBaseID) pertenece a GOS-Admin. GOS-Dispatch consume TecnicoID/SectorID. Las columnas legacy Lat/Lng/UltimaAct mezcladas en la hoja actual no autorizan a Dispatch a escribir el perfil. Se propone separar la telemetría/ubicación de alta frecuencia en una entidad candidata `Tecnicos_Ubicacion` de GOS-Dispatch; esa entidad/ownership adicional se mantiene como propuesta pendiente de aprobación antes de DATA-170, no se implementa ni se considera aprobada en este commit. Mientras no se apruebe, no se materializa la separación ni se asigna segundo escritor a Tecnicos.
### H-R2-08 — referencias D25 obsoletas a UsuarioID
El SchemaRegistry preliminar contiene secciones antiguas de Asignaciones_Temporales_Sector que usan UsuarioID y anti-solape por usuario. La directiva normativa D25/D26 y el modelo actual exigen TecnicoID como sujeto/FK y anti-solape por TecnicoID. Se debe corregir todo el texto de diseño antiguo para evitar que una fase futura materialice la FK equivocada.

## Estado de hallazgos tras implementación y revisión
- H-R2-01 resuelto en harness: RoleID se valida contra Roles ACTIVE al preparar y activar.
- H-R2-02 resuelto en harness: integridad de cuentas activas/provisioning y credenciales, orfandad, cardinalidad UsuarioID y CredentialID.
- H-R2-03 resuelto en harness: allowlists exactas Admin/Auth y proyección sin secretos.
- H-R2-04 resuelto en harness: desactivación del rol durante provisión, estado PROVISIONING y recuperación idempotente.
- H-R2-05 diseño lógico propuesto y NFC/trim/lowercase probado; preflight de colisiones y materialización física siguen DATA-170/F-33.
- H-R2-06 resuelto: README.MD es el archivo existente.
- En el momento de la primera auditoría, H-R2-07/H-R2-08 requerían conciliación; ambos quedaron RESUELTOS en el dictamen final. La telemetría separada queda propuesta pendiente de aprobación.



## Dictamen final de revisión cruzada (2026-12-07)
- H-R2-07 RESUELTO documentalmente: D26 de Instrucciones.md prevalece; Tecnicos perfil es GOS-Admin. Matriz F-33, SchemaRegistry preliminar, arquitectura y modelo alineados. GOS-Dispatch consume TecnicoID/SectorID.
- H-R2-08 RESUELTO documentalmente: asignaciones temporales D25 usan TecnicoID como sujeto/FK y clave anti-solape; menciones antiguas de UsuarioID fueron corregidas o marcadas como relación distinta (Credenciales/Usuarios).
- H-R2-01..04 RESUELTOS en harness; H-R2-05 propuesta lógica y normalización probada; H-R2-06 resuelto.
- CI final de código: run 47937175409, SUCCESS, 324/324 PASS, 0 FAIL, 0 skipped. Comparación con backup y Code Review interno completados.
- Estado global: DATA-169-R2 LISTA PARA APROBACIÓN DEL USUARIO; no se marca cerrada antes de aprobar PK/FK/UK y reglas lógicas. Tecnicos_Ubicacion/owner Dispatch permanece propuesta adicional pendiente de aprobación y no se implementa.
- No se modificó runtime, endpoints, Apps Script, datos reales, hojas, deployments ni GPSpedia. SchemaRegistry sigue BORRADOR; DATA-170, Gate 0, F-33 y Beta bloqueados.
