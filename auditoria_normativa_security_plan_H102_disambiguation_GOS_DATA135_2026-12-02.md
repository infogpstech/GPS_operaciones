# GOS-DATA-135 — Reconciliación documental de seguridad y desambiguación H-102

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Base:** `0150ebe15299eb60c7f60f00b43af45bc4f5576a`  
**Estado:** auditoría y ajuste documental completados; test estático preparado; CI pendiente.

## 1. Fuente normativa

`Instrucciones.md` es la única normativa vigente. Su política básica (secciones 2–5) establece:
- Roles, privilegios, permisos y visibilidad se organizan en frontend.
- Los servidores no gestionan sesiones, autentican usuarios ni validan roles/permisos por solicitud.
- No introducir tokens, claims, middleware, firmas complejas, KDF costosa ni rondas de autenticación redundantes.
- El servicio de contraseña usa un hash sencillo, no expone texto claro y documenta limitaciones.
- Se permiten validaciones técnicas mínimas de payload, estructura e integridad.

## 2. Documentos reconciliados

- `plan_de_trabajo_gos.md`: Fase 3, GOS-RV-040/045 y bloqueadores DATA-97 actualizados; las tareas de sesión firmada, tokens, KDF y RBAC servidor quedan supersedidas.
- `arquitectura_servicios_GOS.md`: responsabilidades GOS-Auth/GOS-Admin y reglas de comunicación alineadas a política simple.
- `matriz_trazabilidad_revalidacion_GOS_2026-11-30.md`: se elimina el mecanismo firmado como requisito pendiente y se aclara frontend-only.
- `matriz_propiedad_tablas_servicios_GOS_F33_2026-12-01.md`: ownership de roles/permisos/credenciales alineado; sin sesión/claims/salt obligatorio.
- `auditoria_revalidacion_integral_2026-11-30.md`: addendum que supersede recomendaciones históricas de autenticación en punto de entrada.
- `auditoria_reconciliacion_normativa_H101_H102_GOS_DATA132_2026-12-02.md`: desambiguación de hallazgos.

## 3. Desambiguación de identificadores

Se detectó colisión:
- **H-102-SEC / DATA-97:** comprobaciones de rol heredadas en handlers de servidor. No añadir RBAC; retirar/reconciliar el legado en migración aprobada.
- **H-102 / GOS-RV-080:** consulta resumida de vehículos. Continúa como tarea funcional independiente; no se cierra ni altera por esta conciliación.

H-101 / DATA-97 sigue siendo el bloqueo de propiedad de datos por Users externo y escrituras GOS.

## 4. Prueba estática

`tests/gos/data135-normative-security-plan-docs.test.js` comprueba que:
1. La política vigente se refleja en el plan y la arquitectura.
2. Las matrices distinguen H-102-SEC de H-102/GOS-RV-080.
3. La propiedad de usuarios y credenciales no se confunde con autenticación/roles de servidor.

No se ejecutan Apps Script, Google Sheets/Drive ni Beta.

## 5. Límites

Solo documentación y test estático. No se modifican handlers, frontend, configuración, datos ni mocks compartidos. Gate 0/F-33 y BETA-GOS-001..009 permanecen bloqueados.


## 6. Revisión R2 de CI
- CI inicial 46877212343: 216/218 PASS; dos asserts usaban formulaciones diferentes de los addenda.
- Los documentos ya expresaban las decisiones correctas; se ajustaron los patrones del test a "Esos diseños no son tareas vigentes" y "legado de roles en servidor".
- No se altera la política, la documentación ni el código productivo. R2 requiere CI SUCCESS y Code Review.


## 7. Revisión R3 de CI
- CI R2 46877595774: 217/218 PASS; un patrón esperaba "no autorizan por rol/sector" y el addendum expresa "Ningún servicio valida sesión, identidad, rol o sector del solicitante por petición".
- Se ajusta solo el patrón a la frase exacta del documento. R3 requiere CI SUCCESS y revisión final.


## 8. Revisión R4 — residuos históricos en documentos
Se detectaron secciones históricas adicionales en arquitectura_servicios_GOS.md que todavía proponían emisor de contexto firmado, verificación local de claims, autorización de puntos de entrada y hash+salt. También plan_de_trabajo_gos.md conservaba hash+salt/bloqueo temporal y sesión simple, y la matriz de trazabilidad etiquetaba hash+salt como requisito no cumplido. Estas secciones fueron sustituidas por la política vigente de Instrucciones.md. DATA-135 ahora incluye asserts negativos para evitar que reaparezcan.


## 9. Revisión R5 — precisión de aserción
El patrón negativo anterior también coincidía con la frase que documenta la supersesión histórica de hash+salt. Se acotó para buscar la regla activa completa de GOS-Auth. No cambia la política ni el expediente.


## 10. Revisión R6 — estado de GOS-RV-040/045
Se encontró una referencia residual en la matriz de trazabilidad que mantenía ambos requisitos como pendientes. Se separan: GOS-RV-040 queda resuelto por política simple; GOS-RV-045 continúa pendiente por migración de usuarios, bloqueada por F-33/H-101.


## 11. Revisión R7 — sintaxis del test
CI R6 46878550902 (215/216) indicó SyntaxError por slash escapada doble en una regex literal. Se sustituyó por una comprobación string includes para el fragmento exacto de la matriz. No cambia los documentos ni la política.


## 12. Revisión R8 — documentos de arquitectura y migración
Se actualizó arquitectura_estructura_GOS.md y el estado final de plan_migracion_usuarios_GOS_AUTH_ADMIN: GOS-RV-040 queda resuelto por política simple y GOS-RV-045 sigue pendiente por migración de Usuarios GOS. La migración reversible no se ejecuta ni se exportan cuentas.


## 13. Cierre final
CI 46879018880 SUCCESS: 218/218 PASS, 0 FAIL, 0 skipped. Code Review y comparación aprobados. Sin cambios productivos ni mocks compartidos. La documentación queda alineada a Instrucciones.md; H-101 y GOS-RV-045 permanecen pendientes. Pages run 46879016518 seguía en progreso al momento del cierre.


## 14. Revisión R9 — referencias residuales del plan
Se actualizaron las referencias a "controles de acceso en límites sensibles" y "ownership/RBAC" en el plan. La política de frontend-only se mantiene, mientras Gate 0/F-33 sigue exigiendo ownership, SchemaRegistry, FSM, proyecciones y migración reversible, sin RBAC de servidor.


## 15. Revisión R10 — seguridad básica y Drive GOS
La sección histórica de repriorización todavía exigía salt por usuario/bloqueo temporal y una sección de autonomía mantenía prohibición general de Drive. Se actualizó a la política simple de Instrucciones.md y a la aclaración vigente: Drive oficial GOS sí se utiliza para evidencias y respaldos; CATALOG/GPSpedia nunca recibe escrituras. El test verifica ambos sentidos.


## 16. Cierre R10
CI 46879865308 SUCCESS: 218/218 PASS; GitHub Pages 46879863473 SUCCESS. Code Review y comparación aprobados. GOS-RV-040 queda resuelto a nivel de política; GOS-RV-045/H-101 siguen pendientes. La tarea GOS-UI-SEC-01 se conserva para la última etapa.
