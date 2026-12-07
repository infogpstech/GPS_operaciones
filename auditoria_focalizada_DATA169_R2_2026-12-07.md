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
