# GOS-DATA-132 — Reconciliación normativa de H-101 y H-102

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Base:** `428acb8f72b0d9fff91b3146954adfd9e8cc194b`  
**Estado:** auditoría completada; prueba estática preparada; CI pendiente.  
**Alcance:** documentos, tests estáticos y clasificación de hallazgos; sin cambios productivos.

## 1. Necesidad y alcance

La documentación histórica etiqueta H-101 y H-102 conjuntamente como bloqueadores de seguridad. La política vigente de `Instrucciones.md` exige independencia de datos GOS, pero asigna al frontend la organización de roles/permisos y prohíbe que los servidores administren sesiones, autentiquen usuarios o validen roles/autorización por solicitud. Se debe separar el conflicto de propiedad de datos del diseño de seguridad supersedido.

## 2. Evidencia actual

En `services/gos/gos-core.js`:
- `getGpsPediaUsersSheet` abre la hoja Users externa.
- `getUserRole` lee el rol desde Users por posición.
- `handleCreateUser` agrega filas; `handleUpdateUser` actualiza celdas; `handleDeleteUser` elimina filas.
- `handleVerifyPassword` lee la fuente externa y `handleChangePassword` escribe el hash.
- DATA-120..126 caracterizan partes de estas rutas con FakeSpreadsheet; no son pruebas de la cuenta GPSpedia real.

La normativa y el diseño reconciliado:
- `README.MD`: GOS debe usar Spreadsheet propio y no convertir AUTH/WRITE/USERS heredados en dependencias de escritura.
- `Instrucciones.md`: frontend administra la presentación de roles y permisos; servidores son una capa ligera de comunicación con Sheets y no implementan autorización de usuario.
- `reconciliacion_usuarios_seguridad_simple_GOS_DATA36`: especifica no crear sesiones/tokens/RBAC servidor y no llamar `getUserRole` para autorizar.

## 3. Dictamen de hallazgos

### H-101 — EXTERNAL-USERS-WRITE
**BLOQUEADOR VÁLIDO.** La dependencia de Users externo y las escrituras de GOS contradicen la independencia del proyecto. Se requiere definir Usuarios/Credenciales GOS en F-33, inventariar y mapear cuentas, preparar migración reversible y verificar continuidad. No se exportan datos ni se ejecuta migración en DATA-132.

### H-102 — SERVER-ROLE-CHECKS
**INTERPRETACIÓN HISTÓRICA SUPERSEDIDA; CÓDIGO LEGADO NO CONFORME.** La política vigente no solicita agregar autenticación, tokens, sesiones ni RBAC en servidor. Los `getUserRole` y filtros de rol que todavía existen en handlers son restos de una arquitectura anterior y contradicen la política. No se amplían. Su retirada se coordina con la migración de usuarios y la revalidación de flujos, evitando romper la UI o las operaciones. El riesgo de llamadas directas/manipulación del cliente se documenta honestamente como limitación aceptada del modelo, no se presenta el frontend como barrera contra un atacante.

### Decisiones D96
D96-01..D96-12 continúan pendientes y se refieren a locks, agenda, reportes e idempotencia. DATA-132 no las aprueba ni altera.

## 4. Investigación y alternativas

Se reutiliza la investigación DATA-36 y la política normativa, contrastándolas con el código actual. No se introduce librería, API o servicio nuevo; por tanto no se requiere benchmark externo. La alternativa descartada es reforzar RBAC de servidor, porque contradice la norma vigente. La migración propia GOS es la única dirección compatible con la independencia de datos, pero permanece bloqueada por F-33.

## 5. Prueba estática

`tests/gos/data132-normative-users-security-reconciliation.test.js` verifica:
1. La política vigente prohíbe autenticación/RBAC de servidor.
2. Users externo y sus operaciones de escritura siguen presentes.
3. Los role lookups de los handlers son legado incompatible, no un requisito para agregar más controles.

La prueba solo lee fuentes del repositorio. No accede a Google, no despliega y no ejecuta operaciones reales.

## 6. Criterios de aceptación

- H-101 separado de H-102 y correctamente clasificado.
- Sin cambios productivos, de configuración, de datos o de mocks compartidos.
- CI SUCCESS y Code Review sin modificaciones pendientes.
- Gate 0/F-33 y Beta permanecen bloqueados.

**Dictamen:** DATA-132 no libera Gate 0 ni autoriza migración. Mantiene H-101 abierto y corrige la interpretación de H-102 conforme a la fuente normativa vigente.


## 7. Revisión R1 de la prueba
- CI inicial 46874925464: 212/213 PASS; solo falló la frase esperada del assert de requestorUsername.
- DATA-36 define que requestorUsername es un valor declarado por la interfaz, no una prueba de identidad. El test se alineó a esa formulación exacta.
- No cambia la clasificación H-101/H-102 ni el código productivo. R1 requiere nuevo CI y Code Review.


## 8. Desambiguación del identificador H-102 (DATA-135)
La revisión cruzada detectó dos usos documentales:
- **H-102-SEC / DATA-97:** role lookups/controles heredados en servidor, contrarios a la política vigente. No añadir RBAC de servidor; retirar/reconciliar legado al migrar usuarios.
- **H-102 / GOS-RV-080:** consulta resumida de vehículos, tarea funcional independiente en plan_de_trabajo_gos.md y matriz_trazabilidad_revalidacion_GOS_2026-11-30.md.
H-101 sigue siendo el bloqueo de propiedad por Users externo. Esta distinción evita cerrar o modificar accidentalmente GOS-RV-080 al reconciliar seguridad.
