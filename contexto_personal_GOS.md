

## GOS-DATA-27 — validación completada (2026-12-01)
- CI 46726691165: 66/66 PASS. Tests 52/53 confirman que updateOTConfig puede duplicar una clave y deleteTechnicianSignature no encuentra el técnico con columnas reordenadas.
- Code Review y comparación contra respaldo 2e9f29b80da4b7f530c27fef0996d2a5bcb54a82 aprobados; sin cambios productivos.
- GitHub Pages 46726688820: SUCCESS. H-124 caracterizada; seguir con GOS-DATA-28 getOTConfig y contrato completo de Firmas_Tecnicos.


## GOS-DATA-28 — getOTConfig y firmas (2026-12-01)
- H-125: getOTConfig devuelve defaults con columnas reordenadas; saveTechnicianSignature puede escribir nombre/firma en columnas equivocadas; getTechnicianSignature puede ocultar una firma existente.
- Tres pruebas runtime mock añadidas; junto con H-124 cubren los seis handlers OT/firmas afectados por índices físicos.
- Sin cambios productivos; correctivo requiere mapeo por encabezados y migración reversible.


## GOS-DATA-28 — validación completada (2026-12-01)
- CI 46727128523: 69/69 PASS. Tests 54-56 confirman getOTConfig devuelve defaults, saveTechnicianSignature escribe campos invertidos y getTechnicianSignature no encuentra una firma con columnas reordenadas.
- Code Review y comparación contra respaldo 759f8c79f4065c72c574b7293843052325acf7f4 aprobados; sin cambios productivos.
- GitHub Pages 46727125443: SUCCESS. H-125 caracterizada; continuar con GOS-DATA-29 revisión de otros handlers de Configuracion.


## GOS-DATA-28 — cierre y continuidad (2026-12-01)
- H-125 validado como caracterización test-only; CI GOS static audit 46727128523 SUCCESS y GitHub Pages build/deploy 46727125443 SUCCESS.
- Revisión manual aprobada: tres tests nuevos cubren getOTConfig, saveTechnicianSignature y getTechnicianSignature con columnas reordenadas. Sin cambios productivos.
- Respaldo de test previo: 759f8c79f4065c72c574b7293843052325acf7f4.
- HEAD de sesión: 60202cc4fe798927c0a5dc0fc059fe3ae688365d; main no modificada.
- Próxima tarea: GOS-DATA-29, caracterización de dependencia externa Users y accesos posicionales en CRUD/credenciales/Usuarios_Sectores; respetar GOS-RV-045, F-33 y Gate 0.



## GOS-DATA-29 — H-126 (2026-12-01)
- Investigación específica: Users se obtiene desde Spreadsheet externo; handlers de usuario y contraseña usan índices fijos; deleteUser usa índices fijos para Usuarios_Sectores pese a que los helpers de sector usan encabezados.
- Cuatro pruebas mock añadidas para getUserRole, verifyPassword, updateUser y deleteUser ante encabezados reordenados.
- No se modificó producción ni datos reales. Backup runtime test previo: f7b0b9ca4dc8b6bd113db143377fe323a7c9248c.
- Estado: CI/Review pendientes.



## GOS-DATA-29 — ampliación H-126
- Quinta prueba mock demuestra colisión de ID en createUser por usar data.length. Sin cambios productivos ni datos reales.
- Respaldo previo runtime test: 9d8b162f9b7cf95d4f6ecaad3087d534c1e75582. CI/Review pendientes.



## GOS-DATA-29 — cobertura complementaria
- Se añadieron tests de getUsersList y changePassword con columnas Users reordenadas; total siete casos nuevos para H-126.
- Sin cambios productivos ni acceso a datos reales. Backup runtime test: 12e410082f6909cd7f1b9a705def6b137a9d5495.



## GOS-DATA-29 — ajuste tras CI
- El test getUsersList esperaba [] pero el handler devuelve un objeto con ID y username intercambiados. Corregida la expectativa para caracterizar el comportamiento real.
- CI anterior: 75/76; respaldo runtime test previo: 784037f39f0847fbd7eb005d578a81b7fc127215. Sin cambios productivos.



## GOS-DATA-29 — normalización de comparación
- Segundo CI detectó diferencia de prototipos VM/Node en deepEqual, no de contenido. Test normalizado a JSON y renombrado para reflejar campos mal etiquetados.
- Respaldo runtime test previo: d54534ce7e55a7aa5dcf8304111195ca2aa1a317. Sin cambios productivos.



## GOS-DATA-29 — cierre H-126 (2026-12-01)
- CI final 46728975816: 76/76 PASS; GitHub Pages 46728972961 SUCCESS. Code Review aprobado.
- Siete pruebas nuevas caracterizan handlers Users/credenciales y Usuarios_Sectores. Sin cambios productivos ni datos reales.
- H-126 validado localmente, no corregido. Próxima tarea: GOS-DATA-30 sobre índices físicos en Historial_Estados y Reporte_Horas_Extras.



## GOS-DATA-30 — H-127
- Dos pruebas mock añadidas: Historial_Estados reordenada impide asociar eventos; Reporte_Horas_Extras reordenada permite duplicar el periodo y desplaza campos.
- El handler consulta y escribe durante la misma acción. Sin cambios productivos. Respaldo runtime test: 935acabdd7791fcafbe81b8fc543e73be2e41e2a.



## GOS-DATA-30 — cierre H-127 (2026-12-01)
- CI 46729634298: 78/78 PASS; Pages 46729630085 SUCCESS. Code Review aprobado.
- Dos pruebas mock caracterizan Historial_Estados y Reporte_Horas_Extras con encabezados reordenados. Sin cambios productivos ni datos reales.
- Próxima tarea GOS-DATA-31: checkAndUpdateJobDelays, lectura posicional del historial y efectos secundarios.



## GOS-DATA-31 — H-128
- checkAndUpdateJobDelays se invoca desde handleGetOrders; se añadieron dos pruebas con FixedDate para demostrar falso retraso por historial reordenado y comportamiento canónico.
- Sin cambios productivos ni acceso a datos reales. Respaldo runtime test: 4e7c86fc113bba4229ac291810bca7c573e09f72.



## GOS-DATA-31 — cierre H-128 (2026-12-01)
- CI 46730193697: 80/80 PASS; Pages 46730190331 SUCCESS. Code Review aprobado.
- Dos pruebas mock con FixedDate demuestran falso retraso por historial reordenado y comportamiento correcto con esquema canónico.
- Próxima tarea GOS-DATA-32: inventario de efectos secundarios en handlers de consulta y separación query/command.



## GOS-DATA-32 — auditoría de consultas con efectos secundarios
- Matriz creada en auditoria_efectos_secundarios_consultas_GOS_DATA32_2026-12-01.md.
- 13 consumidores getOrders, uno getOvertimeReport, uno getOrCreateOrderFolder; getAgendaConfig sin consumidor directo en main.js.
- Tres pruebas mock nuevas cubren expiración/idempotencia, persistencia mensual/idempotencia y reutilización de carpeta con auditoría repetida.
- Respaldo test previo: 0a5c425ccfec325b38ab2910100a572727955632. Sin cambios productivos. CI/Review pendientes.
- Siguiente: GOS-DATA-33 diseño query/command.



## GOS-DATA-32 — ajuste de test tras CI
- CI 46731605698 falló solo por la expectativa de 3 filas en Auditoria; la hoja no tiene encabezado, por lo que dos peticiones generan dos filas. Assert corregido 3→2.
- Build Pages SUCCESS. Nueva CI/Review pendientes.



## GOS-DATA-32 — cierre
- CI 46731898477: 83/83 PASS; Pages build/deploy 46731894793 SUCCESS.
- Code Review y comparación contra respaldo aprobados. Tres pruebas mock nuevas para efectos secundarios de consultas; dos existentes para getAgendaConfig.
- Commits: 58c8074da589c9a1801f028a1ec5fe1e8e340177 y 04d2ea4ea8dd67ed24fda0e2aaae6602f33c501b.
- H-129/GOS-DATA-32 caracterizada, no corregida. Siguiente: GOS-DATA-33 diseño de contratos query/command.


## GOS-DATA-33 — diseño QUERY/COMMAND (2026-12-01)
- Expediente creado: `diseno_contratos_query_command_GOS_DATA33_2026-12-01.md`.
- Se definieron contratos canónicos propuestos para `listOrders`, `expireDrafts`, `evaluateJobDelays`, `readAgendaConfig`, `initializeSystem`, `calculateOvertimeReport`, `persistOvertimeReport` y `ensureOrderFolder`.
- Se mantiene compatibilidad legacy hasta verificar clientes externos. Ninguna acción se renombró ni retiró.
- Hallazgo H-130: `checkAndExpireDrafts` también se ejecuta desde `handleLockSlot`; no perder ese flujo al separar mantenimiento de `getOrders`.
- Hallazgo H-131: `findOrCreateSheet` crea pestañas ausentes, por lo que los lectores futuros deben usar acceso read-only y fallar explícitamente si falta esquema.
- Se identificó dependencia indirecta de `getSystemConfig`/bootstrap en `getOrCreateOrderFolder`, seeds demostrativas y falta de evidencia sobre triggers instalables reales.
- Se diseñaron claves idempotentes, tratamiento de fallos parciales, locks solo en comandos, propiedad única por servicio y transición por adaptadores.
- Sin cambios de código, pruebas, mocks, datos reales ni despliegues. Gate 0/F-33 sigue bloqueando implementación.
- Siguiente: continuar el cierre de Gate 0/F-33 y verificar triggers/clientes externos antes de migrar.


## GOS-DATA-34 — fronteras de persistencia y servicios (2026-12-01)
- GOS_CORE en services/gos/gos-core.js es el backend GOS actual que concentra accesos directos a Sheets/Drive; el resto del frontend inspeccionado usa routeAction.
- H-132: Database.getTableValues/getColHeaders invocan findOrCreateSheet y pueden crear hojas en lectura.
- H-133: GOS aún consulta Users externo de GPSpedia y lockSlot intenta leer Usuarios local sin encabezados; falta fuente única GOS.
- H-134: handleGetOrCreateOrderFolder permite override de RootFolderId desde Configuracion; la norma exige raíz estructural no redirigible.
- H-135: api-config conserva servicios AUTH/WRITE/USERS/FEEDBACK; main.js llama AUTH/login una vez, CATALOG/getCatalogData una vez y GOS_CORE 60 veces.
- CATALOG y Legacy no se incorporan al SchemaRegistry GOS. Su código de persistencia pertenece a servicios externos/heredados.
- Las tareas históricas de autenticación de servidor, sesión firmada, RBAC en backend y KDF costoso están supersedidas por la política normativa vigente. No añadir esas capas.
- Correctivos: GOS-DATA-35 read-only; GOS-DATA-36 Users/Credenciales; GOS-DATA-37 destino Drive; GOS-DATA-38 route AUTH/servicios legacy; GOS-DATA-39 etiqueta de prueba.
- No se modificó código ni se ejecutó Google runtime/Beta.


## GOS-DATA-35 — caracterización pendiente
- H-132: Database.getTableValues y getColHeaders usan findOrCreateSheet, creando hojas ausentes durante lectura.
- Tarea: dos pruebas mock, sin cambios productivos ni mocks compartidos.
- Backup runtime test: 4669674615aaf0bd5d8722bae6fd470eede7b496.
- Diseño futuro: lector read-only que devuelva RESOURCE_NOT_FOUND y nunca cree hojas; implementación bloqueada por F-33.


## GOS-DATA-35 — pruebas añadidas
- Dos tests runtime mock caracterizan creación de pestañas ausentes desde Database.getTableValues y Database.getColHeaders.
- Backup previo: 4669674615aaf0bd5d8722bae6fd470eede7b496.
- CI y Code Review pendientes; sin cambios productivos ni en mocks compartidos.


## GOS-DATA-35 — corrección de prueba
- CI inicial 46739189754: 83/85 PASS; ambos tests fallaron porque Database es const léxica del VM, no propiedad env.context.
- Corrección test-only: usar vm.runInContext para invocar Database en su contexto original.
- Backup antes de la corrección: b59ff346aaf00afc0ab5d58df8073f0288de351f. Esperar CI nueva y revisión.


## GOS-DATA-35 — cierre validado
- Dos pruebas mock confirman que Database.getTableValues y getColHeaders crean hojas inexistentes al leer.
- CI final 46739438126: 85/85 PASS; Pages 46739435199 build/deploy SUCCESS.
- El primer CI (83/85) falló porque Database es binding léxico VM; corregido usando vm.runInContext.
- Code Review y comparación manual aprobados. Sin cambios productivos ni mocks compartidos.
- H-132 caracterizado; lector read-only sigue pendiente F-33.
- Siguiente: GOS-DATA-36, Usuarios/Credenciales y migración reversible.


## GOS-DATA-36 — reconciliación normativa de Usuarios/Credenciales (2026-12-01)
- Plan de migración previo exigía KDF, salt, sesión firmada y RBAC backend; estas decisiones se marcaron supersedidas por Instrucciones.md vigente.
- GOS-Auth se limita a hash sencillo SHA-256/login/cambio; GOS-Admin posee perfiles, roles, permisos, sectores y relaciones; frontend organiza visibilidad.
- No crear sesión firmada, middleware ni autorización de roles en handlers.
- Migración Users externo, IDs estables y relación Usuarios_Sectores siguen pendientes; no se ejecutaron operaciones reales.


## GOS-DATA-37 — destino Drive
- H-134 ampliado: CONFIG.ROOT_FOLDER_ID admite override de Script Properties y se usa para respaldos; handleGetOrCreateOrderFolder prioriza RootFolderId de Configuracion.
- La raíz oficial debe ser estructural y no redirigible por parámetros operativos/overrides desconocidos; CATALOG nunca es fallback.
- Dos pruebas mock planificadas; backup runtime test e71d37ae5c718e08efa8c854137c990e5c5e8d56. No cambiar código hasta confirmar destino oficial.


## GOS-DATA-37 — pruebas añadidas
- Dos pruebas mock verifican que BackupStorageDestination y getOrCreateOrderFolder aceptan overrides de destino Drive.
- Backup previo runtime test: e71d37ae5c718e08efa8c854137c990e5c5e8d56.
- CI y Code Review pendientes; sin cambios de producción ni mocks compartidos.


## GOS-DATA-37 — cierre
- Dos pruebas mock confirman que BackupStorageDestination y getOrCreateOrderFolder aceptan overrides de destino Drive.
- CI 46741474298: 87/87 PASS; Pages 46741471844 build/deploy SUCCESS.
- Code Review aprobado. Backup previo runtime test e71d37ae5c718e08efa8c854137c990e5c5e8d56.
- H-134 caracterizado, no corregido. Falta confirmar la raíz oficial antes de modificar producción; no hubo acceso a Drive real.
- Siguiente: GOS-DATA-38, contrato de migración AUTH/login a GOS-Auth y retirada legacy controlada.


## GOS-DATA-38 — rutas GOS y Legacy
- main.js usa 60 acciones GOS_CORE, una AUTH/login y una CATALOG/getCatalogData.
- Legacy/gpspedia usa un api-config separado y sigue consumiendo AUTH, CATALOG, WRITE, USERS, FEEDBACK, UTILITIES y LEGACY.
- No eliminar servicios heredados globalmente ni modificar la PWA Legacy en tareas GOS.
- GOS debe migrar login a GOS_AUTH y CRUD/perfil a GOS_ADMIN; CATALOG sigue read-only. No se crearon endpoints ni se cambiaron rutas.


## GOS-DATA-39 — etiquetas de static audit
- Dos tests clasifican como riesgo la ausencia de contexto/sesión en routeAction y doPost, aunque la política vigente prohíbe añadir esos mecanismos.
- Se renombrarán como pruebas de conformidad, sin cambiar aserciones ni producción.
- Backup previo static-audit.test.js: 1e1cb93802d8346a02695bb1b2ec92aab721ee94.


## GOS-DATA-39 — cambio test-only aplicado
- Dos pruebas que verifican ausencia de sesión/middleware ahora se llaman baseline policy conformance.
- Aserciones intactas. Backup previo: 1e1cb93802d8346a02695bb1b2ec92aab721ee94. CI pendiente.


## GOS-DATA-39 — cierre
- Dos títulos de tests de conformidad cambiados de baseline risk marker a baseline policy conformance.
- CI 46742695563: 87/87 PASS. Pages 46742692573: build SUCCESS; deploy estaba en curso.
- Code Review aprobado; backup previo 1e1cb93802d8346a02695bb1b2ec92aab721ee94.
- Sin cambios funcionales ni de seguridad del servidor.


## GOS-DATA-40 — revalidación Gate 0/F-33
- Se actualizaron matriz_pruebas_F33_Gate0 y expediente de revalidación con DATA-34..39.
- KDF/salt obligatorio, sesión firmada, RBAC backend y localStorage como sesión quedan supersedidos.
- Gate 0 sigue bloqueado por esquema, IDs/FKs, seeds, read-only, usuarios, raíz Drive, BackupManager, locks, triggers, deployments y pruebas runtime aisladas.
- Siguiente: GOS-DATA-41, inventario canónico de tablas/columnas/IDs/relaciones por handler.


## GOS-DATA-41 — inventario consolidado
- Registro provisional de 28 tablas con encabezados actuales, ID, owner y handlers clave.
- Cuatro entidades candidatas: Credenciales, Archivos, Reservas y EventosRecepcion.
- 16 tablas declaran ID, pero Log_Rendimiento usa OI ID y Ordenes_Archivo hereda ID; otras 12 carecen de ID propio o headers verificables.
- Tipos/FKs/unique/nullability pendientes; Gate 0/F-33 no liberado.


## GOS-DATA-61 — auditoría inicial (2026-12-01)
- Recuperación de continuidad verificada en HEAD 3cba1aaed0d0bbddd9a31d7b488672f12aca372f; main permanece intacta.
- DATA-61 caracteriza si un fallo de escritura en Auditoria se oculta después de persistir recepción. Se inspeccionaron handler, logger, actualización OI, doPost y harness Apps Script.
- Decisión: test-only con inyección localizada en hoja Auditoria; sin cambios productivos, mocks compartidos, recursos reales ni Beta por Gate 0/F-33.
- Próximo paso: añadir prueba de doPost, ejecutar CI, revisar diff y Code Review; después continuar automáticamente con siguiente tarea pendiente.


## GOS-DATA-61 — caracterización implementada (2026-12-01)
- Prueba runtime ejecuta doPost y fuerza appendRow de Auditoria a fallar después de persistir recepción.
- Verifica que API devuelve success aunque el evento de auditoría no se guarda; recepción y estado OI sí quedan persistidos; el error aparece en console.error y LockService se libera.
- Test-only, sin cambios de producción ni servicios reales. CI pendiente.


## GOS-DATA-61 — cierre validado (2026-12-01)
- CI 46766921745: 142/142 PASS; test 54 DATA-61 PASS. Code Review y diff aprobados.
- Confirmado: error de escritura Auditoria no revierte recepción/estado OI y no cambia respuesta success; error queda en diagnóstico. Test-only, no deployment real.

## GOS-DATA-62 — siguiente auditoría
- Revisar el manejo de error en Historial_Estados al actualizar estado de recepción; el catch interno puede ocultar la pérdida del evento histórico.
- Caracterizar en doPost aislado; no tocar producción ni mocks compartidos.


## GOS-DATA-62 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data62-reception-history-failure-runtime.test.js. Ejecuta doPost real en VM aislada y falla solo appendRow de Historial_Estados.
- Verifica respuesta success, recepción persistida, OI actualizada, historial sin fila, Auditoria final registrada, diagnóstico y liberación del lock.
- No modifica producción ni mocks compartidos. CI pendiente.


## GOS-DATA-62 — cierre validado (2026-12-01)
- CI 46767220990: 143/143 PASS; test 55 DATA-62 PASS. Code Review aprobado.
- Confirmado en harness: el fallo de historial no impide respuesta success ni persistencia de recepción/estado OI; el evento Auditoria final se registra. No deployment real.

## GOS-DATA-63 — siguiente auditoría
- Caracterizar fallo en actualización de Ordenes_Trabajo durante recepción; el catch actual oculta el error y el handler devuelve success.
- Test aislado; no tocar producción ni mocks compartidos.


## GOS-DATA-63 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data63-reception-ot-update-failure-runtime.test.js. Ejecuta doPost real y provoca fallo localizado en setValue de Ordenes_Trabajo.
- Comprueba respuesta success, recepción y OI persistidas, OT sin cambios, historial y Auditoria registrados, diagnóstico y liberación del lock.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-63 — corrección de prueba tras CI
- CI 46767475100 falló 143/144 por mock incompleto: el override de getRange no conservaba getValues y provocaba fallo en getHeaderMap antes del setValue OT.
- Corregido el test para preservar FakeRange y sustituir solo setValue. No se modifica producción ni se reducen assertions.


## GOS-DATA-64 — auditoría pendiente de prueba
- Riesgo de escritura parcial: OT puede conservar Fotos nuevo y campos Danos/CalidadCheck/Estado antiguos si falla una escritura posterior dentro del bloque de recepción.
- Próxima caracterización tras cerrar DATA-63; test-only.


## GOS-DATA-63 — cierre validado (2026-12-01)
- CI final 46767705443: 144/144 PASS; DATA-63 test 56 PASS. Code Review aprobado.
- Mock corregido para preservar getValues al inyectar fallo setValue; la prueba confirma que el catch OT oculta el error y el API devuelve success con OT sin cambios pese a recepción/OI guardadas.
- No hay corrección productiva ni validación de deployment real.


## GOS-DATA-64 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data64-reception-partial-ot-write-runtime.test.js. Permite la escritura Fotos y provoca fallo únicamente en la segunda escritura OT (Danos).
- Comprueba Fotos nueva y Danos/CalidadCheck/Estado antiguos, recepción y OI persistidas, historial/Auditoria presentes, diagnóstico y lock liberado.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-64 — cierre validado (2026-12-01)
- CI 46768005095: 145/145 PASS; DATA-64 test 57 PASS. Code Review aprobado.
- Confirmada escritura parcial de OT: Fotos se actualiza y el fallo posterior deja campos restantes antiguos; recepción/OI y registros continúan. Sin cambios productivos.

## GOS-DATA-65 — siguiente auditoría
- Caracterizar reenvío de payload idéntico: el handler genera un REC nuevo por llamada y no aplica deduplicación. Mantener dictamen neutral porque varias recepciones por OI son posibles.


## GOS-DATA-65 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data65-identical-reception-retry-runtime.test.js. Envía dos veces el mismo payload a doPost de forma secuencial.
- Verifica dos respuestas success, IDs REC distintos, dos filas de recepción para la misma OI, dos eventos de historial y auditoría y dos ciclos de LockService.
- Dictamen neutral: no hay idempotencia/deduplicación en contrato; múltiples recepciones pueden ser válidas. CI pendiente.


## GOS-DATA-65 — cierre validado (2026-12-01)
- CI 46768301919: 146/146 PASS; test 58 DATA-65 PASS. Code Review aprobado.
- Se caracterizó ausencia de deduplicación para solicitudes idénticas; dictamen neutral por posibilidad de múltiples recepciones legítimas.

## GOS-DATA-66 — siguiente auditoría
- Caracterizar creación OT parcial si falla actualización posterior de Estado OI; no cambiar producción ni mocks compartidos.


## GOS-DATA-66 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data66-create-ot-oi-update-failure-runtime.test.js. Ejecuta doPost createOT con OI/VIN sintéticos y falla únicamente setValue de Estado OI después de appendRow OT.
- Comprueba API error, OT persistida, contador incrementado, OI sin cambio, ausencia de Historial_Estados y liberación del lock.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-66 — cierre validado (2026-12-01)
- CI 46768586975: 147/147 PASS; test 59 DATA-66 PASS. Code Review aprobado.
- Confirmado: fallo al cambiar Estado OI después de insertar OT produce respuesta error, pero OT/contador permanecen. No deployment real.

## GOS-DATA-67 — siguiente auditoría
- Caracterizar reintento tras fallo parcial: rama de OT existente puede responder success sin reparar OI y consumir contador adicional.


## GOS-DATA-67 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data67-create-ot-retry-after-partial-failure-runtime.test.js. Primer createOT falla al actualizar OI tras persistir OT; segundo envío idéntico se ejecuta sin fallo inyectado.
- Comprueba primera respuesta error, segunda success con OT existente, una sola OT, contador incrementado a 1002, OI aún Pendiente, sin historial y dos ciclos de lock.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-67 — cierre validado (2026-12-01)
- CI 46768824172: 148/148 PASS; DATA-67 test 60 PASS. Code Review aprobado.
- Confirmado: reintento createOT puede devolver success con OI sin actualizar y contador avanzado; no deployment real.

## GOS-DATA-68 — siguiente auditoría
- Caracterizar consumo del contador OT si falla appendRow en Ordenes_Trabajo antes de insertar la OT.


## GOS-DATA-68 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data68-create-ot-append-failure-runtime.test.js. Inyecta fallo solo en appendRow de Ordenes_Trabajo después de reservar el ID automático.
- Comprueba respuesta error, hoja OT sin fila de datos, contador incrementado, OI sin cambio, historial ausente y lock liberado.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-68 — cierre validado (2026-12-01)
- CI 46769046668: 149/149 PASS; DATA-68 test 61 PASS. Code Review aprobado.
- Confirmado consumo de contador OT al fallar appendRow; OT no creada y OI no cambia. No deployment real.

## GOS-DATA-69 — siguiente auditoría
- Caracterizar escrituras parciales en handleSaveOTDetails cuando falla una de varias actualizaciones de campos.


## GOS-DATA-69 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data69-save-ot-details-partial-write-runtime.test.js. Permite escribir Fotos y falla solo al escribir Danos.
- Comprueba respuesta error, Fotos nuevo, Danos/Observaciones antiguos y liberación del lock.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-69 — cierre validado (2026-12-01)
- CI 46769255210: 150/150 PASS; DATA-69 test 62 PASS. Code Review aprobado.
- Confirmada escritura parcial de saveOTDetails al fallar la segunda columna; sin cambios productivos.

## GOS-DATA-70 — siguiente auditoría
- Caracterizar claves desconocidas en updates: se omiten y la API puede responder success sin persistirlas.


## GOS-DATA-70 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data70-save-ot-details-unknown-fields-runtime.test.js. Comprueba payload mixto (campo válido + clave mal escrita) y payload solo con clave desconocida.
- Verifica que ambas llamadas responden success; el campo válido se actualiza, la clave desconocida se ignora y la segunda llamada no cambia datos.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-70 — cierre validado (2026-12-01)
- CI 46769484448: 151/151 PASS; DATA-70 test 63 PASS. Code Review aprobado.
- Confirmado: saveOTDetails ignora claves desconocidas y devuelve success incluso sin modificar celdas. Sin cambios productivos.

## GOS-DATA-71 — siguiente auditoría
- Caracterizar tipos estructurales inválidos en updates (array, cadena, null) y respuestas dispares.


## GOS-DATA-71 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data71-save-ot-details-invalid-updates-type-runtime.test.js. Envía updates como array vacío, cadena y null.
- Comprueba success sin cambios para array/cadena, error para null, fila OT intacta y tres ciclos de lock.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-71 — cierre validado (2026-12-01)
- CI 46769714731: 152/152 PASS; DATA-71 test 64 PASS. Code Review aprobado.
- Confirmado comportamiento inconsistente para updates array/string/null. Sin cambios productivos.

## GOS-DATA-72 — siguiente auditoría
- Caracterizar el flujo de recepción: frontend captura error al guardar firmas OT y continúa guardando recepción, que no vuelve a persistir las firmas.


## GOS-DATA-72 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data72-reception-signature-failure-followed-by-success-runtime.test.js. Simula saveOTDetails de firmas fallido y la posterior acción saveVehicleReception que el frontend ejecuta tras capturar el error.
- Comprueba error de firma, recepción success, firmas OT vacías, campos de recepción OT actualizados, OI/historial/Auditoria persistidos y locks liberados.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-72 — cierre validado (2026-12-01)
- CI 46770013144: 153/153 PASS; DATA-72 test 65 PASS. Code Review aprobado.
- Confirmado que fallo de firma previo no impide recepción success y las firmas quedan ausentes. Sin cambios productivos.

## GOS-DATA-73 — siguiente auditoría
- Caracterizar que saveOTDetails permite cambiar ID y OI_ID aunque el frontend actual solo envíe campos de firma.


## GOS-DATA-73 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data73-save-ot-details-identity-mutation-runtime.test.js. Envía ID y OI_ID en updates de saveOTDetails.
- Comprueba respuesta success y modificación de ID primario y referencia OI en la fila OT; lock liberado.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-73 — cierre validado (2026-12-01)
- CI 46770242127: 154/154 PASS; DATA-73 test 66 PASS. Code Review aprobado.
- Confirmado que saveOTDetails permite cambiar ID/OI_ID; sin cambios productivos.

## GOS-DATA-74 — siguiente auditoría
- Caracterizar cambio directo de Estado OT sin historial ni sincronización de OI por saveOTDetails.


## GOS-DATA-74 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data74-save-ot-details-state-bypass-runtime.test.js. Envía Estado=Finalizada por saveOTDetails.
- Comprueba API success, OT Finalizada, OI aún Pendiente, Historial_Estados ausente y lock liberado.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-74 — cierre validado (2026-12-01)
- CI 46770472698: 155/155 PASS; DATA-74 test 67 PASS. Code Review aprobado.
- Confirmado cambio directo de Estado OT sin sincronización OI ni historial; FSM no aprobada.

## GOS-DATA-75 — siguiente auditoría
- Validar runtime del selector OR de getOTDetails; helper sintético DATA-49 aún no ejecutaba handler real.


## GOS-DATA-75 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data75-get-ot-details-selector-or-runtime.test.js. Ejecuta doPost getOTDetails con selectores otId/oiId contradictorios y con OI_ID compartido por dos OT.
- Comprueba que responde success con la primera OT que coincide con cualquiera de los selectores, sin detectar contradicción/ambigüedad; locks liberados.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-75 — cierre validado (2026-12-01)
- CI 46770779396: 156/156 PASS; DATA-75 test 68 PASS. Code Review aprobado.
- Confirmado selector OR y primera coincidencia en getOTDetails real; sin cambios productivos.

## GOS-DATA-76 — siguiente auditoría
- Caracterizar creación de hoja vacía por la acción getOTDetails cuando Ordenes_Trabajo no existe.


## GOS-DATA-76 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data76-get-ot-details-missing-sheet-runtime.test.js. Ejecuta getOTDetails con Ordenes_Trabajo ausente.
- Comprueba respuesta error, hoja creada vacía sin encabezados/filas y lock liberado.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-76 — cierre validado (2026-12-01)
- CI 46771032949: 157/157 PASS; DATA-76 test 69 PASS. Code Review aprobado.
- Confirmada creación de hoja vacía por getOTDetails en lectura fallida; sin cambios productivos.

## GOS-DATA-77 — siguiente auditoría
- Caracterizar creación de Firmas_Tecnicos, Tecnicos y Historial_Viajes_Especiales desde acciones de consulta.


## GOS-DATA-77 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data77-read-actions-create-sheets-runtime.test.js. Ejecuta getSavedSignatures y getSpecialTravelHistory con Spreadsheet vacío.
- Comprueba Firmas_Tecnicos con encabezados, Tecnicos vacía sin encabezados, Historial_Viajes_Especiales con encabezados, respuestas success y locks liberados.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-77 — cierre validado (2026-12-01)
- CI 46771297813: 158/158 PASS; DATA-77 test 70 PASS. Code Review aprobado.
- Confirmada creación de hojas desde consultas de firmas y viajes; sin cambios productivos.

## GOS-DATA-78 — siguiente auditoría
- Caracterizar creación de hojas por getTechnicians, getSavedLocations, getUnavailability y getTechnicianSignature.


## GOS-DATA-78 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data78-remaining-read-actions-create-sheets-runtime.test.js. Ejecuta getTechnicians, getSavedLocations, getUnavailability y getTechnicianSignature en entornos vacíos separados.
- Comprueba Tecnicos/UbicacionesGuardadas vacías sin headers; Indisponibilidad/Firmas_Tecnicos con headers; respuestas y locks.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-78 — cierre validado (2026-12-01)
- CI 46771555849: 159/159 PASS; DATA-78 test 71 PASS. Code Review aprobado.
- Confirmadas hojas creadas por getTechnicians/getSavedLocations/getUnavailability/getTechnicianSignature. Sin cambios productivos.

## GOS-DATA-79 — siguiente auditoría
- Caracterizar efectos de esquema de getClientPortalData y getVehicleHistory en Spreadsheet vacío.


## GOS-DATA-79 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data79-portal-history-read-create-sheets-runtime.test.js. Ejecuta getClientPortalData y getVehicleHistory con Spreadsheet vacío.
- Comprueba portal error + Ordenes vacía creada; historial VIN success + Ordenes y RecepcionVehiculos vacías creadas; locks liberados.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-79 — cierre validado (2026-12-01)
- CI 46771797094: 160/160 PASS; DATA-79 test 72 PASS. Code Review aprobado.
- Confirmados efectos de esquema en consultas de portal e historial VIN; sin cambios productivos.

## GOS-DATA-80 — siguiente auditoría
- Caracterizar cinco consultas restantes: clientes, sector, técnicos por división, métricas y configuración OT.


## GOS-DATA-80 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data80-read-handlers-create-sheets-defaults-runtime.test.js. Cubre getClients, getUserSector, getDivisionTechniciansCount, getTechnicianMetrics y getOTConfig.
- Verifica hojas/esquemas, listas vacías, fallback de sector, count=4, métricas vacías, defaults OT y locks.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-80 — cierre validado (2026-12-01)
- CI 46772072715: 161/161 PASS; DATA-80 test 73 PASS. Code Review aprobado.
- Cinco consultas de lectura caracterizadas; sin cambios productivos.

## GOS-DATA-81 — siguiente paso
- Consolidar los resultados DATA-61 a DATA-80 en matriz F-33 y dejar explícitos los límites de evidencia y decisiones pendientes.


## GOS-DATA-81 — consolidación F-33
- Matriz F-33 actualizada con evidencia runtime DATA-61 a DATA-80; 20 tests nuevos y CI acumulado 161/161 PASS.
- Gate 0 sigue bloqueado: contratos/SchemaRegistry, RBAC/ownership, FSM, proyecciones, idempotencia/cardinalidad y migración reversible requieren decisiones aprobadas.
- Siguiente: DATA-82, preparar decisiones de contrato antes de implementación productiva.


## GOS-DATA-81/82 — consolidación y decisiones
- Matriz F-33 incorpora DATA-61 a DATA-80, 20 pruebas y CI 161/161 PASS.
- Paquete DATA-82 recoge 15 decisiones contractuales OT/recepción y dependencias; todas propuestas/no aprobadas.
- Instrucciones vigentes: roles y visibilidad en frontend; no añadir RBAC/middleware/sesiones firmadas al backend.
- Gate 0/F-33 bloqueado; siguiente DATA-83 SchemaRegistry preliminar 28 tablas, solo documentación.


## GOS-DATA-82/83 — decisiones y SchemaRegistry
- DATA-82 documenta 15 decisiones contractuales preliminares; ninguna aprobada.
- DATA-83 crea borrador SchemaRegistry con 28 tablas actuales y 4 entidades candidatas. Tipos, constraints, retención y esquema live siguen pendientes.
- No se modificó producción ni se accedió a datos externos; roles/visibilidad en frontend según normativa.


## GOS-DATA-83 — SchemaRegistry revisado
- 28 tablas actuales y 4 entidades candidatas; reconciliados nombres y recurso auxiliar local Usuarios fuera del catálogo.
- No es contrato aprobado ni esquema live. Tipos, constraints, retención y relaciones siguen pendientes.

## GOS-DATA-84 — siguiente
- Caracterizar lockSlot creando hoja Usuarios y aplicando sector fallback cuando no existe relación de usuario.


## GOS-DATA-84 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data84-lockslot-users-sheet-sector-fallback-runtime.test.js. Ejecuta lockSlot con Ordenes ya inicializada y hoja Usuarios ausente.
- Comprueba creación de Usuarios vacía sin encabezados, lock creado con sector por defecto San Pedro Sula, username/ID/LOCK_TS y liberación del lock.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-84 — cierre validado
- CI 46773788524: 162/162 PASS; test 74 PASS. Confirmada creación de Usuarios y fallback de sector en lockSlot.

## GOS-DATA-85 — siguiente
- Caracterizar lockSlot/unlockSlot con hoja Ordenes ausente/sin headers; no cambiar producción.


## GOS-DATA-85 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data85-slot-commands-without-orders-schema-runtime.test.js. Ejecuta lockSlot y unlockSlot con Spreadsheet vacío.
- Comprueba lockSlot success con Ordenes que contiene una fila vacía sin columnas y hoja Usuarios creada; unlockSlot success con Ordenes vacía sin filas. Locks liberados.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-85 — cierre validado
- CI 46774055228: 163/163 PASS; DATA-85 test 75 PASS. Comandos slot responden success sin esquema Ordenes; lockSlot crea fila vacía.

## GOS-DATA-86 — siguiente
- Caracterizar si unlockSlot elimina locks de otros usuarios/sectores para misma fecha/hora.


## GOS-DATA-86 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data86-unlockslot-cross-sector-runtime.test.js. Prepara dos locks del mismo horario en sectores/usuarios distintos y una OI real.
- Comprueba unlockSlot success y eliminación de ambos locks sin filtrar por usuario/sector; OI real permanece y lock liberado.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-86 — cierre validado
- CI 46774297053: 164/164 PASS; test 76 PASS. unlockSlot elimina locks de distintos sectores/usuarios por fecha/hora.

## GOS-DATA-87 — siguiente
- Caracterizar expiración de 5 minutos y rechazo de reserva duplicada activa para mismo sector/horario.


## GOS-DATA-87 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data87-lock-expiry-and-active-collision-runtime.test.js. Ejecuta lockSlot con lock expirado (LOCK_TS -10 min) y con lock vigente.
- Comprueba que el expirado se elimina y se crea lock nuevo; el vigente del mismo sector/horario bloquea segundo lock. Historial auxiliar, respuestas y locks verificados.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-87 — cierre validado
- CI 46774579488: 165/165 PASS; DATA-87 test 77 PASS. Expiración y colisión mismo sector caracterizadas.

## GOS-DATA-88 — siguiente
- Caracterizar lockSlot permitiendo mismo horario en sectores distintos con usuario-sector válido.


## GOS-DATA-88 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data88-lockslot-cross-sector-runtime.test.js. Prepara lock vigente Sector A y usuario-b asignado a Sector B; solicita mismo horario.
- Comprueba success y dos locks simultáneos en sectores distintos, con IDs/sectores correctos y lock liberado.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-88 — cierre validado
- CI 46774822162: 166/166 PASS; DATA-88 test 78 PASS. Reservas cross-sector permitidas.

## GOS-DATA-89 — siguiente
- Caracterizar side effects de getOrders: expiración de Borrador y append de Historial_Estados durante lectura.


## GOS-DATA-89 — prueba runtime añadida (2026-12-01)
- Test: tests/gos/data89-get-orders-expires-drafts-runtime.test.js. Inserta OI Borrador con fecha/hora 2 horas antes de Date.now y ejecuta getOrders.
- Comprueba respuesta success con Estado Expirada, mutación de Ordenes, transición Borrador→Expirada en Historial_Estados y lock liberado.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-89 — cierre validado
- CI 46775154045: 167/167 PASS; test 79 PASS. getOrders expira borradores y registra historial.

## GOS-DATA-90 — siguiente
- Caracterizar cambios de estado y notificaciones por retraso generados durante getOrders.





## GOS-DATA-90 — prueba runtime añadida (2026-12-02)
- Test: tests/gos/data90-get-orders-delay-notification-runtime.test.js. Inserta OI Instalando con tipo Instalación nueva y hora 3 horas antes; ejecuta getOrders.
- Comprueba Estado Trabajo retrasado, Historial_Estados, Notificaciones tipo Retraso/destinatario y lock liberado.
- Sin cambios productivos ni mocks compartidos. CI pendiente.


## GOS-DATA-90 — deduplicación del test (2026-12-02)
- Se detectaron dos archivos que caracterizaban el mismo escenario por una carrera de commits concurrentes.
- Se conserva el test canónico tests/gos/data90-get-orders-delay-notification-runtime.test.js y se elimina tests/gos/data90-getOrders-delay-notification-runtime.test.js para evitar ejecutar dos veces la misma prueba.
- El resultado CI previo incluía ambos tests idénticos; se ejecutará nuevamente la suite tras la deduplicación.


## GOS-DATA-90 — cierre validado
- CI 46775531654: 167/167 PASS; DATA-90 test 80 PASS. getOrders marca retraso y crea historial/notificación durante consulta.

## GOS-DATA-91 — siguiente
- Caracterizar caché mensual de getOvertimeReport: segundo técnico calculado en respuesta pero no persistido si el mes ya existe.


## GOS-DATA-91 — prueba runtime añadida (2026-12-02)
- Test: tests/gos/data91-overtime-report-month-cache-runtime.test.js. Primera consulta calcula/persiste Técnico A; luego se añade Técnico B al mismo mes y se consulta de nuevo.
- Comprueba segunda respuesta incluye A+B, pero Reporte_Horas_Extras conserva solo A porque la existencia se verifica por mes completo; dos locks liberados.
- Users se simula solo en harness. Sin cambios productivos ni mocks compartidos. CI pendiente.


## Corrección de resultado DATA-90 tras deduplicación (2026-12-02)
El cierre inicial registró el CI previo a la deduplicación (167/167). El resultado definitivo del commit 516ff22326cc75f4bbfbdfd0376f886b3d141be9 es CI 46775662196 SUCCESS: 168/168 PASS, 0 FAIL, 0 skipped; DATA-90 test 80 PASS. Pages 46775661190 SUCCESS. Se conserva un único test canónico.


## GOS-DATA-91 — cierre validado
- DATA-91 cerrada como caracterización test-only. CI 46776074771: 169/169 PASS; test 81 PASS; Pages 46776072587 SUCCESS; Code Review aprobado.
- Se confirmó caché mensual incompleta: la respuesta incluye nuevo técnico pero el reporte persistido no lo agrega. Users sintético en harness.

## GOS-DATA-92 — siguiente
- Caracterizar el filtro sectorial de getOvertimeReport para rol Jefe frente a Administrador, con dos técnicos en sectores diferentes.
- Auditoría inicial registrada; test runtime pendiente. No cambiar la política de roles.


## GOS-DATA-92 — prueba runtime añadida
- Test: tests/gos/data92-overtime-report-sector-filter-runtime.test.js. Comprueba que un jefe asignado a Sector A solo recibe horas extras del Técnico A, no del Técnico B/Sector B.
- Users sintético en harness; sin cambios productivos/mocks. CI pendiente.


## GOS-DATA-92 — cierre validado
- DATA-92 cerrada como caracterización test-only. CI 46776412769: 170/170 PASS; test 82 PASS; Pages 46776409846 SUCCESS; Code Review aprobado.
- Jefe sintético de Sector A solo ve horas extras de su sector. Sin cambios productivos/mocks.

## GOS-DATA-93 — siguiente
- Verificar acceso global de Administrador/Desarrollador y denegación de un usuario Técnico no autorizado en getOvertimeReport.
- Auditoría inicial registrada; test runtime pendiente. Users solo sintético; no cambiar política de roles.


## GOS-DATA-93 — prueba runtime añadida
- Test: tests/gos/data93-overtime-report-admin-global-and-role-denial-runtime.test.js. Verifica Admin global y denegación de Técnico sin leer/crear hojas GOS.
- Dos Users sintéticos en harness; locks liberados. Sin cambios productivos/mocks. CI pendiente.


## GOS-DATA-93 — cierre validado
- DATA-93 cerrada como caracterización test-only. CI 46776748811: 172/172 PASS; casos 83/84 PASS; Pages 46776747688 SUCCESS; Code Review aprobado.
- Administrador sintético obtiene todos los sectores; Técnico no autorizado recibe error antes de leer/crear hojas GOS. Sin cambios productivos/mocks.

## GOS-DATA-94 — siguiente
- Verificar que getOvertimeReport absorbe fallo de persistencia y devuelve success con datos calculados. Inyectar error solo en FakeSheet del test.
- Auditoría inicial registrada; test runtime pendiente.


## GOS-DATA-94 — prueba runtime añadida
- Test: tests/gos/data94-overtime-report-save-failure-success-runtime.test.js. Simula error appendRow en una FakeSheet local; confirma que getOvertimeReport responde success aunque no persista el reporte.
- Verifica log y lock. Sin cambios productivos/mocks. CI pendiente.


## GOS-DATA-94 — cierre validado (2026-12-02)
- Test: tests/gos/data94-overtime-report-save-failure-success-runtime.test.js; test 85 PASS.
- CI 46777049585 SUCCESS: 173/173 PASS, 0 FAIL, 0 skipped. Pages 46777048525 SUCCESS.
- Code Review aprobado; appendRow falla solo en FakeSheet local; handler registra error y devuelve success con reportList sin persistencia. Sin cambios productivos/mocks.


## GOS-DATA-95 — consolidación DATA-84 a DATA-94
- Matriz F-33 actualizada con DATA-84..94, CI 162/162 a 173/173 y síntesis de hallazgos de locks, getOrders y getOvertimeReport.
- Total DATA-61..80 + DATA-84..94: 32 casos nuevos de caracterización; suite global 173/173 PASS.
- Siguiente: paquete de decisiones de contrato para lock/agenda, consultas mutadoras y reporte de horas extras; no implementar sin aprobación. Gate 0/F-33 sigue bloqueado.


## GOS-DATA-96 — siguiente
- Addendum de contrato D96-01..D96-12 ya preparado para fuente de sector, lock ownership/scope, TTL, esquema, query/command y persistencia/errores de horas extras.
- Todas las propuestas requieren aprobación; no implementar aún. Próximo: registrar auditoría/changelog y presentar decisiones abiertas al usuario.


## GOS-DATA-97 — siguiente
- Auditoría global estática completada: solo gos-core accede directamente a almacenamiento entre módulos activos GOS; 27 tablas locales + Users externo conforman 28 recursos. Usuarios local sigue auxiliar/no aprobada.
- No se encontraron hojas dinámicas adicionales; Database usa lista fija en BackupManager y logToSheet solo Auditoria/Logs. CATALOG/Legacy quedan fuera de GOS activo; H-99/H-100 de deployment CATALOG siguen abiertos.
- Test estático de inventario pendiente; no modificar código productivo.


## Hallazgo normativo crítico DATA-97 — dependencia externa Users y autorización de servidor
- La revisión adicional de `getGpsPediaUsersSheet` y sus call sites corrige la conclusión preliminar: GOS no solo lee Users externo. `handleCreateUser` usa appendRow; `handleUpdateUser` usa setValue; `handleDeleteUser` usa deleteRow; `handleChangePassword` usa setValue. `handleGetUsersList` y `handleVerifyPassword` también leen Users. `getUserRole` consulta privilegios.
- main.js contiene consumidores activos de getUsersList/createUser/updateUser/deleteUser/verifyPassword/changePassword y getOvertimeReport.
- Esto contradice README.MD (independencia GOS y no escritura en USERS heredado) e Instrucciones.md (el servidor no autentica ni valida roles/permisos por solicitud). H-101 EXTERNAL-USERS-WRITE y H-102 SERVER-ROLE-CHECKS quedan como bloqueadores normativos.
- No se modificó código. Las pruebas DATA-92/93 caracterizan el comportamiento actual, no lo aprueban ni lo convierten en contrato.

- Mantener H-101/H-102 visibles en Gate 0/F-33. No aceptar como contrato las pruebas actuales de roles ni escribir a Users externo.


## GOS-DATA-97 — test estático añadido
- Test: tests/gos/data97-active-storage-inventory.test.js. Protege el inventario de almacenamiento, los 28 recursos registrados y documenta H-101/H-102.
- CI pendiente; no modificar producción. Users externo sigue siendo una dependencia read/write no conforme; roles de servidor también contradicen la norma.


## GOS-DATA-97 — corrección del test estático (2026-12-01)
- Estado remoto inicial verificado: v1_work e9ecfa05aa8afe3ca42fc907d2390ab8abed9759; main be1d051e85f2eb296171e88a5b08a6b9144b5dec; rama de trabajo 953 commits adelante, 0 detrás.
- La tarea DATA-97 estaba en test estático añadido, CI pendiente. Se detectaron tres regex incompatibles con el texto literal normativo y una búsqueda de handleUpdateUser por prefijo que podía seleccionar handleUpdateUserSector.
- Corregido tests/gos/data97-active-storage-inventory.test.js: regex alineadas a Instrucciones.md/README.MD, selección exacta de handlers y comprobaciones explícitas de getUserRole/handleGetOvertimeReport.
- Commits: checkpoint 87a2cac360a0551254e7252d11eb63798ff488e6; test 35dfe3e270678402b7bff9c812dcc9ef7a431e04; registro de solicitud 644d9ffb4b468a991961162b9b9d2f8c5c367b20; tareas 15e9ff58e3cd29d008a64b9f25cdb9a457cbdd92; auditoría af56a64a47f62c0b87f2f9392d0cdda007aeae69; expediente e3b61b7720d12ac0cc33ed449dfa85680c1a1c91; changelog 51a29d59fc09edacff782433bdde4ddbfa92094b.
- No se modificó producción, mocks compartidos ni datos reales. H-101/H-102 siguen siendo bloqueadores normativos; D96 no aprobado; Gate 0/F-33 y Beta bloqueados.
- Estado de CI: la consulta de combined status al commit de test devolvió statuses vacío; no hay evidencia verificable de npm test completado. Code Review pendiente.
- Siguiente paso: inspeccionar el resultado de GitHub Actions mediante los checks disponibles y validar las aserciones restantes. No cerrar DATA-97 ni avanzar a cambios productivos hasta CI/Code Review; continuar con auditorías test-only compatibles con las restricciones.


## GOS-DATA-97 — selector de create corregido (2026-12-01)
- En revisión adicional se detectó que el corte de handleCreateUser seguía usando el prefijo `function handleUpdateUser`, que coincidía antes con handleUpdateUserSector y dejaba el bloque create vacío.
- Corregido con límites exactos por nombre de función y paréntesis. Commit e76df60f9100066bf3228d79ac557d567dd54b4b; checkpoint ea07c52937baebaa3f587267eb0246f272fa8128.
- El test permanece sin CI/Code Review verificables; combined status no devolvió checks. No afirmar PASS. Sin cambios productivos/mocks, Gate 0/F-33 sigue bloqueado por H-101/H-102 y D96.
- Siguiente paso: verificar pruebas disponibles y revisar diffs; continuar únicamente con tareas test-only seguras hasta resolver las aprobaciones/bloqueos normativos.


## GOS-DATA-97 — evaluación estática equivalente (2026-12-01)
- Revisadas las 18 rutas activas: únicamente gos-core.js contiene APIs directas de almacenamiento; los módulos CATALOG/Legacy están separados y no se hallaron imports activos.
- Inventario reconciliado: 17 inicializadas, 24 nombres literales locales, Auditoria/Logs, 10 tablas BackupManager, 27 tablas GOS y Users externo = 28 entradas; Usuarios local sigue auxiliar.
- Los predicados del tercer test fueron evaluados contra los archivos remotos y resultaron verdaderos. Diff e76df60 modifica solo el test (+3/-1), revisión manual sin observaciones.
- No ejecutar npm test: no se dispone de checkout local completo; combined status vacío y el conector no expone push workflow runs. CI y Code Review independiente pendientes. No afirmar DATA-97 completada.
- Siguiente: obtener evidencia de npm test/Code Review mediante una vía disponible; hasta entonces, mantener trabajo test-only y no tocar handlers, esquema, Users externo, D96 ni Beta.


## GOS-DATA-97 — Code Review manual y limitación de CI (2026-12-01)
- Code Review manual del diff e76df60 aprobado sin observaciones; solo cambia el test (+3/-1), no producción.
- Se intentó git clone de v1_work para ejecutar npm test, pero el entorno no resuelve github.com por DNS/network. Combined status de GitHub vacío; no se puede confirmar la ejecución push del workflow desde el conector.
- DATA-97 permanece abierta hasta CI verificable. Siguiente: conseguir ejecución npm test y registrar resultados. No modificar handlers/esquema, no aprobar D96 ni ejecutar Beta.


## GOS-DATA-98 — identidad e idempotencia de eventos (2026-12-02)
- Verificación de Actions recuperó run 46790513852 del commit e76df60: SUCCESS, 176/176 PASS, 0 FAIL, 0 skipped; job static-audit y paso npm test completados.
- Nueva actividad DATA-98 derivada de F33-SCH-12. Evidencia: handleLogPerformance usa orderId como Log_Rendimiento.ID y appendRow sin dedupe; handleUpdateOrderStatus agrega Historial_Estados sin ID/operationId en cada solicitud.
- Preparado tests/gos/data98-event-idempotency-runtime.test.js con dos escenarios runtime sintéticos: duplicado de Log_Rendimiento para la misma OI y repetición de transición idéntica en Historial_Estados.
- Cambios estrictamente test-only; handlers, esquema, mocks compartidos y recursos reales intactos. Solución funcional bloqueada por F-33/D96.
- Siguiente: obtener CI de DATA-98 y continuar auditorías/test-only independientes en paralelo; no esperar resultados para avanzar donde no exista dependencia.


## GOS-DATA-99 — concurrencia de GitHub Actions (2026-12-02)
- Hallazgo: concurrency.group solo usaba github.ref y cancel-in-progress true, cancelando la ejecución anterior de v1_work con cada push.
- Ajuste aplicado: añadir github.sha al grupo para mantener un run por commit; se conservan los mismos pasos/permisos/filtros y cancelación de ejecuciones duplicadas del mismo SHA.
- DATA-98 run 46795091842 estaba en progreso al iniciar este ajuste; verificar que no sea cancelado por el nuevo push.
- Siguiente: revisar coexistencia y CI del workflow actualizado; continuar DATA-100 (fallo parcial de BackupManager) sin esperar los resultados.


## GOS-DATA-100 — BackupManager respaldo parcial (2026-12-02)
- Evidencia: BackupManager usa try/catch por tabla; ante error getDataRange registra warning y sigue. Si save de archivo funciona, devuelve success con datos incompletos.
- Test nuevo: tests/gos/data100-backup-partial-read-failure-success-runtime.test.js. Ordenes FakeSheet falla lectura; esperado: status success, archivo parcial con nueve tablas, Ordenes ausente, warning y fuente intacta.
- Solo test/documentación; sin cambios en BackupManager/mocks compartidos/Drive real. Relacionado F33-BKP-01/02; corrección productiva bloqueada por F-33.
- Siguiente: obtener CI DATA-100 mientras se continúa con más pruebas independientes; verificar que las ejecuciones por commit ya no se cancelen entre sí.


## GOS-DATA-101 — fallo del destino de respaldo (2026-12-02)
- BackupStorageDestination.save falla de forma explícita si DriveApp.getFolderById no puede acceder al destino; BackupManager devuelve error y registra Logs. No hay fallback alternativo en el código inspeccionado.
- Test nuevo: tests/gos/data101-backup-destination-failure-runtime.test.js; inyecta error en el mock y verifica destino único, ausencia de carpeta alternativa y logs.
- Test-only; F33-BKP-03/F33-DRV-03/05; CI pendiente. No se tocó Drive real ni configuración.
- Siguiente: verificar DATA-100/101 en Actions y continuar con la siguiente prueba de recuperación/backup mientras las ejecuciones independientes avanzan.


## DATA-100/101 — ajuste del harness (2026-12-02)
- DATA-100 run 46795410731 y DATA-101 run 46795566021 fallaron porque BackupManager es const léxica del VM y no se expone como propiedad global.
- Corregidos ambos casos para usar doPost action generateBackup y parsear ContentService. La modificación reproduce el punto de entrada real, sin tocar código productivo ni mocks compartidos.
- Siguiente: revisar CI de corrección y continuar con más caracterizaciones independientes.


## GOS-DATA-102 — reintento de archivado (2026-12-02)
- handleArchiveOldOrders copia filas a Ordenes_Archivo y luego elimina origen. Si deleteRow falla tras appendRow, el reintento copia la misma OI otra vez y genera duplicado.
- Test nuevo: tests/gos/data102-archive-retry-duplicates-runtime.test.js; fallo inyectado una vez, verifica fuente intacta tras fallo y duplicación en reintento.
- Test-only; sin cambios productivos/mocks compartidos. F33-SCH-14/F33-REC-01/02; solución funcional bloqueada por F-33.
- Siguiente: obtener CI de DATA-102 y continuar con más caracterizaciones independientes mientras los runs siguen su curso.


## GOS-DATA-103 — Clientes sin ID (2026-12-02)
- handleCreateClient usa ocho campos sin ID estable; dos llamadas con mismo payload añaden filas de negocio idénticas. RTN no puede asumirse clave única.
- Test nuevo: tests/gos/data103-client-create-without-stable-id-runtime.test.js; dos altas sintéticas y comprobación de ausencia de ID.
- Test-only; F33-SCH-11/F33-REL-03; PK/UK/FK/migración bloqueadas por contrato F-33.
- Siguiente: verificar CI DATA-103 y seguir con la siguiente tabla/evento sin ID identificado por inventario.


## GOS-DATA-104 — notificaciones sin ID de evento (2026-12-02)
- handleSendNotification usa cinco campos sin ID/operationId; llamadas repetidas con payload idéntico generan filas equivalentes.
- Test nuevo: tests/gos/data104-notification-retry-duplicates-runtime.test.js; dos llamadas sintéticas y comprobación de filas duplicadas.
- Test-only; F33-SCH-11/12; política de deduplicación/owner bloqueados por F-33. No se tocó producción ni mocks compartidos.
- Siguiente: revisar CI DATA-103/104 y continuar con otra caracterización de entidad sin ID.


## GOS-DATA-105 — firmas de técnicos por nombre (2026-12-02)
- Firmas_Tecnicos solo tiene Tecnico/Firma. save/get/delete buscan por nombre en minúsculas; dos identidades con el mismo nombre normalizado colisionan y se sobrescriben.
- Test nuevo: tests/gos/data105-technician-signature-name-collision-runtime.test.js; verifica colisión sintética sin asumir homónimos reales.
- Test-only; F33-SCH-11/F33-REL-03; ID técnico/FK/migración pendientes de contrato F-33.
- Siguiente: verificar CI DATA-104/105 y continuar con la siguiente prueba de esquema/relación.


## DATA-104 — ajuste de conteo del test (2026-12-02)
- Run 46796364402 falló porque el test esperaba getLastRow=2 para dos registros; FakeSheet cuenta encabezado + registros, total 3.
- Corregido el valor esperado a 3; las comprobaciones de ambas notificaciones duplicadas se mantienen. Sin cambios productivos/mocks compartidos.


## GOS-DATA-106 — clave de agregación Estadisticas (2026-12-02)
- handleUpdateStatistics busca por Marca/Modelo/Técnico/Tipo Trabajo, omitiendo Zona y Servicio aunque ambos campos están en la hoja. Diferentes dimensiones se agregan y conservan los valores del primer registro.
- Test nuevo: tests/gos/data106-statistics-key-omits-zone-service-runtime.test.js; dos mediciones 60/90 min, misma clave cuatro campos y Zona/Servicio diferentes.
- Solo test/documentación; no se cambia el motor. Contrato de granularidad pendiente.
- Siguiente: verificar DATA-104/105/106 en Actions y continuar con el siguiente hallazgo de datos.


## GOS-DATA-107 — eventos Auditoria/Logs (2026-12-02)
- initializeSystem declara seis columnas en Auditoria/Logs sin ID. logToSheet añade filas con actor fijo SISTEMA.
- Test nuevo: tests/gos/data107-audit-log-event-id-runtime.test.js; inicializa mocks y verifica headers, actor y contenido.
- Test-only; no añadir auth/RBAC servidor. Contrato de ID, actor, owner, privacidad y retención pendiente F-33.
- Siguiente: comprobar CI DATA-107 y seguir con más caracterizaciones de eventos.


## GOS-DATA-108 — contador duplicado en Configuracion (2026-12-02)
- getNextId detiene búsqueda en primera coincidencia Counter_<prefix>; no detecta duplicados ni colisión destino.
- Test nuevo: tests/gos/data108-duplicate-config-counter-key-runtime.test.js; dos claves iguales con valores distintos, verifica incremento de la primera.
- Test-only; F33-SCH-02/03/11; contrato ID/UK/reparación bloqueado por F-33.
- Siguiente: comprobar CI DATA-107/108 y continuar con otras pruebas de integridad.


## GOS-DATA-109 — duplicados Usuario-Sector (2026-12-02)
- Usuarios_Sectores no tiene ID; handleUpdateUserSector actualiza primera coincidencia normalizada y handleGetUserSector devuelve primer mapeo activo.
- Test nuevo: tests/gos/data109-user-sector-duplicate-mapping-runtime.test.js; dos mapeos sintéticos A/B, update C, verifica solo primer registro y lookup C.
- Test-only; cardinalidad/owner pendientes de contrato F-33/D96; no se tocaron usuarios reales ni producción.
- Siguiente: verificar DATA-108/109 y continuar con otras tablas candidatas.


## GOS-DATA-110 — seeds de usuario-sector (2026-12-02)
- initializeSystem agrega tres mapeos fijos de demostración en Usuarios_Sectores al iniciar vacío; segunda ejecución no duplica. F33-SEED-02 indica que no deben sembrarse relaciones de usuarios de demostración.
- Test nuevo: tests/gos/data110-bootstrap-seeds-demo-user-sector-runtime.test.js; verifica tres filas y repetición idempotente.
- Test-only; no se modificó producción. Retirada de seeds depende de contrato F-33/identidad.
- Siguiente: comprobar CI DATA-110 y continuar con otras tareas de bootstrap sin esperar.


## GOS-DATA-111 — catálogo parcial sin reparación (2026-12-02)
- initializeSystem solo carga Estados si getLastRow <=1; con EST001 ya presente devuelve success y deja EST002..EST011 ausentes.
- Test nuevo: tests/gos/data111-partial-catalog-seeds-not-repaired-runtime.test.js; crea hoja parcial y verifica no reparación.
- Test-only; F33-SEED-03/04; reparación por claves aprobadas bloqueada por contrato F-33.
- Siguiente: comprobar DATA-110/111 y continuar con otras pruebas de bootstrap.


## GOS-DATA-112 — reintento de carpeta de orden (2026-12-02)
- handleGetOrCreateOrderFolder crea subcarpetas solo al crear folder nuevo. Si falla PDF, retry encuentra folder y devuelve success sin reparar PDF/Documentación/Evidencias.
- Test nuevo: tests/gos/data112-drive-order-folder-partial-retry-runtime.test.js; fallo inyectado en FakeFolder, verifica estructura parcial y falso éxito en retry.
- Test-only; F33-DRV-04/F33-REC-01/02; no Drive real ni cambios productivos.
- Siguiente: revisar CI DATA-110/111/112 y continuar con pruebas de bootstrap/Drive.


## GOS-DATA-113 — raíz Drive divergente (2026-12-02)
- handleGetOrCreateOrderFolder lee Sistema.RootFolderId operativo; BackupStorageDestination usa CONFIG.ROOT_FOLDER_ID. Un override puede separar carpeta de orden y respaldo.
- Test nuevo: tests/gos/data113-drive-root-override-divergence-runtime.test.js; mockea DRIVE_ALT/DRIVE_TEST y comprueba destinos diferentes.
- Test-only; F33-DRV-06; no se movieron archivos ni se modificó configuración/Drive real.
- Siguiente: verificar CI DATA-112/113 y continuar auditoría de Drive/Bootstrap.


## GOS-DATA-114 — bootstrap y ScriptLock (2026-12-02)
- doPost adquiere ScriptLock; getSystemConfig puede llamar initializeSystem en Configuracion vacía; initializeSystem no pide lock adicional. Flujo actual usa uno.
- Test nuevo: tests/gos/data114-bootstrap-inside-doPost-single-lock-runtime.test.js; verifica bootstrap, timeout 10000 y una adquisición/liberación.
- Test-only; F33-LOCK-03; no se modificó dispatcher/lock. Concurrencia entre deployments sigue pendiente.
- Siguiente: verificar DATA-112/113/114 y seguir con pruebas de integridad.


## GOS-DATA-115 — fallback de sector para usuario desconocido (2026-12-02)
- handleGetUserSector devuelve success/San Pedro Sula cuando no encuentra username en Usuarios_Sectores ni Tecnicos. F33-SCH-13/AUTH-02 esperan error, no default silencioso.
- Test nuevo: tests/gos/data115-unknown-user-default-sector-runtime.test.js; username sintético y hojas sin filas.
- Test-only; no se modificó handler ni se añadió RBAC servidor. Contrato identidad/sector bloqueado por F-33.
- Siguiente: verificar DATA-112/113/114/115 y continuar con más casos de integridad.


## Consolidación de continuidad GOS — DATA-97..115 (2026-12-02)
- CI verificado en GitHub Actions para todos los commits de DATA-97..115. Conteos acumulativos PASS: 176, 178, 178, 180, 181, 182, 184, 185, 186, 187, 188, 189, 190, 191, 192, 193 y 194; todos 0 fail/0 skipped.
- DATA-100/101 corregidas al invocar generateBackup por doPost; DATA-104 corregida para incluir encabezado en getLastRow. Las ejecuciones corregidas pasaron.
- DATA-98..115 preparan pruebas de integridad, identidad, eventos, backups, archivo, Drive, bootstrap y lock; todas test-only. No se alteró código productivo ni mocks compartidos.
- DATA-99 actualizó concurrency.group con github.sha para no cancelar pruebas de commits diferentes.
- HEAD antes de checkpoint: e6fa7fcadd2665c5cfc8eaab9ea242bcb412ae0f. main permanece intacta y v1_work 998 commits adelante, 0 detrás.
- Gate 0/F-33 sigue bloqueado por H-101/H-102, D96 y contratos de ownership/IDs/relaciones. No ejecutar Beta ni despliegues.
- Siguiente: continuar siguiente subrequisito F-33 con investigación específica y pruebas; implementar producción solo cuando dependencias/contratos se aprueben. No detener el desarrollo por espera de CI.


## GOS-DATA-116 — horas extras y orden de columnas (2026-12-02)
- handleGetOvertimeReport usa row[0]/[1]/[2]/[4] para Historial_Estados. Al reordenar columnas, el mismo evento no se interpreta y el reporte queda vacío.
- Test nuevo: tests/gos/data116-overtime-report-history-header-reorder-runtime.test.js; canónico produce 1 hora extra, reordenado produce lista vacía.
- Test-only; F33-COMP-03 y DATA-96; no se cambió handler ni se aprobaron decisiones de contrato.
- Siguiente: verificar CI DATA-116 y seguir con compatibilidad de otros consumidores posicionales.


## GOS-DATA-117 — Firmas_Tecnicos y orden de columnas (2026-12-02)
- handleSaveTechnicianSignature usa data[i][0]/columna 2; al invertir Firma/Tecnico, no reconoce la fila y agrega otra bajo encabezados invertidos.
- Test nuevo: tests/gos/data117-technician-signature-header-reorder-runtime.test.js; verifica append incorrecto.
- Test-only; F33-COMP-05/F33-REL-03; corrección requiere headerMap e ID técnico aprobado.
- Siguiente: verificar CI DATA-116/117 y continuar con consumidores posicionales restantes.


## GOS-DATA-118 — compatibilidad de reasignación (2026-12-02)
- handleGetTechnicians usa headers normalizados y handleUpdateOrderTechnician getHeaderMap; se espera que toleren reordenamiento.
- Test nuevo: tests/gos/data118-technician-reassignment-header-reorder-runtime.test.js; valida lectura y escritura correcta en columnas reordenadas.
- Test-only; F33-COMP-04; no se cambió código productivo.
- Siguiente: verificar DATA-117/118 y continuar con otros consumidores posicionales.


## GOS-DATA-119 — vínculo OI–OT por encabezado (2026-12-02)
- Auditado handleCreateOT: la deduplicación usa otData[i][1] en vez del índice del encabezado OI_ID.
- Prueba nueva tests/gos/data119-create-ot-oi-id-header-reorder-runtime.test.js; escenario canónico recupera OT y reordenado caracteriza append duplicado.
- Solo test/documentación; F33-COMP-02/F33-REL-01. Sin cambios productivos ni mocks compartidos.
- Siguiente: validar CI/Code Review y continuar consumidores posicionales.


## GOS-DATA-119 — cierre de validación (2026-12-02)
- CI 46869232042: 198/198 PASS; revisión manual y comparación aprobadas.
- F33-COMP-02 queda caracterizado en mocks, sin corrección de producción.

## GOS-DATA-120 — Users externo (2026-12-02)
- Auditoría de getUserRole/handleGetUsersList: usan índices fijos A:G y no resuelven campos por encabezado.
- Test nuevo tests/gos/data120-users-header-reorder-runtime.test.js con hoja Users sintética, solo lectura.
- F33-COMP-01/H-101; no escribir en GPSpedia ni cambiar producción.
- Siguiente: revisar CI/Code Review y continuar consumidores posicionales.


## GOS-DATA-120 — cierre (2026-12-02)
- CI 46869608357: 199/199 PASS; revisión manual y comparación aprobadas.
- F33-COMP-01 parcialmente caracterizado; no se migró Users ni se escribió en GPSpedia.

## GOS-DATA-121 — firmas técnicas (2026-12-02)
- handleGetTechnicianSignature, handleGetSavedSignatures y handleDeleteTechnicianSignature usan posiciones A/B.
- Test nuevo tests/gos/data121-technician-signature-read-delete-header-runtime.test.js compara esquema canónico y reordenado.
- F33-COMP-05/F33-REL-03; complementa DATA-117; sin cambios productivos ni firmas reales.
- Siguiente: validar CI/Code Review y continuar.


## GOS-DATA-121 — cierre (2026-12-02)
- CI 46869883353: 200/200 PASS; Code Review y comparación aprobados.
- Lectura/listado/eliminación de firmas caracterizados junto a DATA-117, sin corregir producción.

## GOS-DATA-122 — Configuracion Clave/Valor (2026-12-02)
- handleGetOTConfig y handleUpdateOTConfig acceden a columnas B/C por posición.
- Test nuevo tests/gos/data122-ot-config-header-reorder-runtime.test.js reproduce defaults y append ante Valor/Clave reordenados.
- F33-COMP-05; sin cambios productivos ni mocks compartidos.
- Siguiente: validar CI/Code Review y continuar.


## GOS-DATA-122 — cierre (2026-12-02)
- CI 46870107569: 201/201 PASS; Code Review y comparación aprobados.
- Acceso posicional de configuración OT caracterizado, sin corrección de producción.

## GOS-DATA-123 — CRUD Users (2026-12-02)
- handleUpdateUser escribe B:G por posición; reordenar encabezados puede sobrescribir privilegios/nombre/password.
- Test nuevo tests/gos/data123-update-user-header-reorder-runtime.test.js con Users sintética; helpers de identidad/sector aislados.
- F33-COMP-01/H-101; no escribir en GPSpedia ni cambiar producción.
- Siguiente: validar CI/Code Review y continuar.


## GOS-DATA-123 — cierre (2026-12-02)
- CI 46870414828: 202/202 PASS; Code Review y comparación aprobados.
- Escritura posicional de updateUser caracterizada; sin cambios productivos.

## GOS-DATA-124 — Users delete/verify (2026-12-02)
- handleDeleteUser y handleVerifyPassword usan username/password en columnas B/C.
- Test nuevo tests/gos/data124-users-delete-verify-header-reorder-runtime.test.js con Users sintética; helpers locales aislados.
- F33-COMP-01/H-101; no escribir en GPSpedia ni cambiar producción.
- Siguiente: validar CI/Code Review y continuar.


## GOS-DATA-124 — cierre (2026-12-02)
- CI 46870653442: 203/203 PASS; Code Review y comparación aprobados.
- Delete/verify Users caracterizados en mocks; sin cambios productivos.

## GOS-DATA-125 — creación de Users (2026-12-02)
- handleCreateUser comprueba duplicados en row[1] y agrega filas con orden A:H fijo.
- Test nuevo tests/gos/data125-create-user-header-reorder-runtime.test.js: canónico rechaza duplicado; reordenado lo agrega y desplaza campos.
- F33-COMP-01/H-101; solo Users sintética, no GPSpedia real.
- Siguiente: validar CI/Code Review y continuar.


## GOS-DATA-125-R1 — corrección de prueba (2026-12-02)
- Code Review detectó assert tautológico en DATA-125; corregido con assert.ok(hash) y assert.notEqual(hash, 'secret').
- Se reinicia el ciclo de auditoría y verificación; solo test, sin producción.
- Siguiente: validar CI y revisar diff completo.


## GOS-DATA-125-R1 — revisión pendiente (2026-12-02)
- Corregida aserción tautológica; commit d216bd4100ecd993c750902220f8b4afc4da07b5. CI R1 pendiente.

## GOS-DATA-126 — changePassword (2026-12-02)
- handleChangePassword usa B/C para username/password y escribe C por posición.
- Test nuevo tests/gos/data126-change-password-header-reorder-runtime.test.js; solo Users sintética.
- F33-COMP-01/H-101; sin cambios productivos.
- Siguiente: validar CI y Code Review.


## GOS-DATA-125-R1 — cierre (2026-12-02)
- CI 46871073191: 204/204 PASS; Code Review aprobó hash assertion corregida.

## GOS-DATA-126 — cierre (2026-12-02)
- CI 46871283251: 205/205 PASS; cambio de contraseña caracterizado, sin producción.

## GOS-DATA-127 — reasignación automática (2026-12-02)
- handleReassignNextJob usa techData[k][1]/[5] para Nombre/Sector.
- Test nuevo tests/gos/data127-reassign-next-job-technician-header-runtime.test.js compara esquema canónico y reordenado.
- F33-COMP-04; complementa DATA-118, sin cambios productivos.
- Siguiente: validar CI/Code Review y continuar.


## GOS-DATA-127 — cierre (2026-12-02)
- CI 46871596395: 206/206 PASS; Code Review y comparación aprobados.
- handleReassignNextJob caracterizado; no se corrigió producción.

## GOS-DATA-128 — almuerzo/reprogramación (2026-12-02)
- handleLunchAndRescheduling también usa techData[k][1]/[5].
- Test nuevo tests/gos/data128-lunch-rescheduling-technician-header-runtime.test.js; prueba reasignación canónica y fallback reordenado.
- F33-COMP-04; sin cambios productivos ni mocks compartidos.
- Siguiente: validar CI y continuar.


## GOS-DATA-128 — cierre (2026-12-02)
- CI 46871905791: 207/207 PASS; Code Review y comparación aprobados.
- handleLunchAndRescheduling caracterizado junto a handleReassignNextJob, sin producción.

## GOS-DATA-129 — retrasos e historial (2026-12-02)
- checkAndUpdateJobDelays usa histData[j][2]/[4]/[0]/[1] en vez de encabezados.
- Test nuevo tests/gos/data129-job-delay-history-header-reorder-runtime.test.js; compara evento canónico y reordenado.
- F33-COMP-03; sin cambios productivos.
- Siguiente: validar CI/Code Review y continuar.


## GOS-DATA-129 — cierre (2026-12-02)
- CI 46872185842: 208/208 PASS; Code Review y comparación aprobados.
- checkAndUpdateJobDelays caracterizado ante Historial_Estados reordenado.

## GOS-DATA-130 — reporte mensual (2026-12-02)
- handleGetOvertimeReport comprueba Mes en rData[j][0] para deduplicar Reporte_Horas_Extras.
- Test nuevo tests/gos/data130-overtime-report-month-header-reorder-runtime.test.js verifica append duplicado al mover Mes de A.
- F33-COMP-06; sin cambios productivos ni mocks compartidos.
- Siguiente: validar CI/Code Review y continuar.


## GOS-DATA-130 — cierre (2026-12-02)
- CI 46872430161: 209/209 PASS; Code Review y comparación aprobados.
- Dedupe de Reporte_Horas_Extras caracterizado.

## GOS-DATA-131 — createOT/Configuracion (2026-12-02)
- handleCreateOT lee Clave/Valor en B/C; reordenamiento puede generar OT-1001 en vez de usar base 2400 y agregar clave duplicada.
- Test nuevo tests/gos/data131-create-ot-config-header-reorder-runtime.test.js.
- F33-COMP-05; solo FakeSpreadsheet, sin cambios productivos.
- Siguiente: validar CI/Code Review y continuar.


## GOS — cierre de continuidad 2026-12-02
- DATA-119..131 se añadieron como pruebas de caracterización test-only, sin modificar servicios productivos ni mocks compartidos.
- Último test DATA-131: CI 46872650126, 210/210 PASS; Code Review y comparación aprobados.
- v1_work HEAD al cierre: 22ed4cae29e212946fe73edc2f45ff8de670f6b0; main: be1d051e85f2eb296171e88a5b08a6b9144b5dec, sin cambios. GitHub informa ambas ramas con protected=false; H-90 pendiente.
- Pages workflow automático completó SUCCESS; no se ejecutaron despliegues Apps Script ni pruebas Beta.
- Gate 0/F-33 continúa bloqueado; H-101 y decisiones de esquema/ownership siguen pendientes.
- Próximo: completar lectura documental integral obligatoria (plan, checkpoint, tareas, auditoría, historial de instrucciones, arquitectura y changelog) antes de cambios funcionales; después continuar auditoría/test-first.


## GOS-DATA-132 — reconciliación H-101/H-102 (2026-12-02)
- H-101 confirmado: gos-core abre Users externo de GPSpedia y realiza CRUD/cambio de contraseña; migración requiere F-33 y plan reversible.
- H-102: no añadir tokens/RBAC servidor porque Instrucciones.md lo prohíbe; getUserRole actual es legado no conforme y se retirará dentro de migración aprobada.
- Prueba estática DATA-132 nueva; DATA-97 cambia solo título.
- Base v1_work 428acb8f72b0d9fff91b3146954adfd9e8cc194b; main be1d051e85f2eb296171e88a5b08a6b9144b5dec, intacta.
- Lectura documental parcial según protocolo; completar los documentos base íntegros antes de implementación funcional.
- Siguiente: CI/Code Review DATA-132 y seguir revalidación de consumidores.


## GOS-DATA-132-R1 — corrección de CI
- Run 46874925464: 212/213; falla textual del assert sobre requestorUsername, no comportamiento ni producción.
- Aserción alineada al texto exacto de DATA-36; solo test.
- CI/Code Review R1 pendientes.


## GOS-DATA-132 — cierre (2026-12-02)
- CI 46875181620: 213/213 PASS; Code Review y comparación aprobados.
- H-101 sigue bloqueador; H-102 no autoriza más controles de servidor. getUserRole heredado se debe retirar al migrar Usuarios/Credenciales GOS.
- DATA-132 test-only/documental; no cambios productivos ni mocks compartidos.
- Siguiente: continuar revalidación test-first de consumidores restantes y completar lectura documental integral.


## GOS-DATA-133 — desactivación de relación Usuario-Sector (2026-12-02)
- handleDeleteUser usa índices físicos A/C para localizar username y marcar Usuarios_Sectores.Inactivo; el layout reordenado deja relación activa tras borrar Users.
- Test runtime mock DATA-133 preparado; no modifica producción.
- DATA-109 cubre update/lookup, DATA-124 Users CRUD; esta prueba cubre la escritura secundaria de delete.
- CI pendiente; continuar.


## GOS-DATA-133 — cierre (2026-12-02)
- CI 46875878668: 214/214 PASS; Code Review y comparación aprobados.
- handleDeleteUser deja Usuarios_Sectores Activo si Usuario no está en columna A; test-only, sin producción.
- F33-COMP-01 continúa parcial; H-101 bloquea migración.
- Siguiente: continuar revalidación de consumidores y documentación pendiente.


## GOS-DATA-134 — Usuarios_Sectores lookup/update (2026-12-02)
- Test positivo preparado para handleGetUserSector/handleUpdateUserSector con headers canónicos y reordenados; ambos usan getHeaderMap.
- Complementa DATA-109 duplicados y DATA-133 delete posicional.
- Solo FakeSpreadsheet GOS; CI pendiente.


## GOS-DATA-134 — cierre (2026-12-02)
- CI 46876324658: 215/215 PASS; Code Review y comparación aprobados.
- handleGetUserSector/handleUpdateUserSector pasan con encabezados canónicos/reordenados; deleteUser sigue con DATA-133.
- Solo test/documentación, sin producción ni mocks compartidos.
- Siguiente: completar revalidación de consumidores F33 y protocolo documental.


## GOS-DATA-135 — política simple y colisión H-102 (2026-12-02)
- Plan, arquitectura y matrices alineados a Instrucciones.md: no sesiones/tokens/KDF costosa/RBAC servidor; frontend organiza roles/permisos; hash sencillo.
- H-102-SEC es el hallazgo de roles heredados; H-102/GOS-RV-080 es consulta vehicular.
- H-101 Users externo sigue bloqueador.
- Test estático DATA-135 pendiente de CI; no cambios productivos.


## GOS-DATA-135-R1 — corrección documental
- Eliminados restos de autorización de gateway/sesión de baja latencia en arquitectura/plan.
- Riesgo de llamada directa queda documentado como limitación del modelo; no se agregan controles backend.
- Test DATA-135 ampliado; CI pendiente.


## GOS-DATA-135-R2 — corrección de test
- CI 46877212343: 216/218 por dos aserciones textuales no coincidentes.
- Ajustadas a las frases reales de plan/matriz; solo test. CI pendiente.


## GOS-DATA-135-R3 — corrección test
- CI R2: 217/218; una aserción textual no coincidía con la formulación del addendum.
- Alineado el patrón; solo test, CI pendiente.


## GOS-DATA-135-R4 — limpieza de textos obsoletos
- Reemplazadas las últimas secciones de arquitectura/plan/matriz que aún exigían contexto firmado, claims, hash+salt o autorización backend.
- DATA-135 agrega asserts negativos; CI pendiente.


## GOS-DATA-135-R5 — precisión de test
- Ajustado assert negativo para diferenciar una regla activa obsoleta de una mención histórica en el addendum.
- Solo test; CI pendiente.


## GOS-DATA-135-R6 — referencia de tareas
- GOS-RV-040: política simple resuelta; GOS-RV-045: migración de usuarios pendiente.
- Corregida matriz de trazabilidad y añadida aserción de regresión.


## GOS-DATA-135-R7 — corrección de sintaxis
- Test DATA-135 tenía regex literal con slash mal escapada; reemplazada por includes.
- Solo test; CI pendiente.


## GOS-DATA-135-R8 — dependencias migración
- GOS-RV-040 se declara resuelto a nivel de política simple; GOS-RV-045 sigue bloqueado por migración de usuarios.
- Arquitectura estructural y plan de migración alineados; test actualizado.


## GOS-DATA-135 — cierre (2026-12-02)
- CI 46879018880: 218/218 PASS; Code Review aprobado.
- Plan/arquitectura/matrices reconciliados con política simple. GOS-RV-040 resuelto; RV-045/H-101 pendiente.
- H-102-SEC distinto de H-102/GOS-RV-080.
- Siguiente: completar lectura integral de checkpoint, tareas, auditoría, changelog y plan; continuar F-33 test-first.


## GOS-DATA-135-R9 — ajuste del plan F-33
- Plan de trabajo ya no exige controles de acceso en puntos sensibles ni RBAC backend; frontend organiza roles/visibilidad.
- F-33 mantiene ownership, SchemaRegistry, FSM y migración reversible.
- CI pendiente.


## GOS-DATA-135-R10 — política histórica
- Plan corregido: hash sencillo, sin salt/KDF/bloqueo avanzado; roles en frontend.
- Drive oficial GOS permitido para evidencias/backups; CATALOG read-only.
- Test DATA-135 ampliado; CI pendiente.


## GOS-DATA-135 — cierre definitivo (2026-12-02)
- CI 46879865308: 218/218 PASS; Pages SUCCESS.
- Política de seguridad simple y Drive oficial GOS reconciliados en documentos.
- GOS-RV-040 resuelto; GOS-RV-045/H-101 pendientes; UI-SEC-01 reservada última etapa.
- Siguiente: DATA-136 rotación de viajes especiales; continuar lectura integral de tareas/auditoría/changelog.


## GOS-DATA-136 — rotación de viajes especiales (2026-12-02)
- Test positivo preparado para handleGetSpecialTravelHistory con Tecnicos e Historial_Viajes_Especiales reordenados.
- Verifica lastAssigned, nextEligible y counts iguales al layout canónico.
- DATA-77 cubre hojas ausentes; DATA-118 lista/reasigna técnicos. CI pendiente.


## Continuidad 2026-12-02 — DATA-136
- GOS-DATA-136 validada localmente: CI 46880635894 SUCCESS; Code Review y diff aprobados.
- Prueba test-only compara rotación de viajes especiales con encabezados canónicos/reordenados. No hay cambio productivo ni prueba Beta.
- Próximo: completar protocolo documental integral de Instrucciones.md y documentos base; continuar auditoría de consumidores F33-COMP-04 sin liberar Gate 0/F-33.


## GOS-DATA-137 — continuidad (2026-12-02)
- Nueva auditoría H-137-01: handleAutoAssignTechnical usa appendRow posicional al registrar un viaje especial en Historial_Viajes_Especiales, pese a lecturas por encabezado.
- Siguiente: prueba mock runtime canónica/reordenada, sin tocar producción ni mocks compartidos; DATA-136 ya está cerrada.


## GOS-DATA-137 — prueba preparada
- Añadida prueba runtime test-only para handleAutoAssignTechnical: la fila de historial se alinea en esquema canónico y se desplaza en esquema reordenado por appendRow fijo.
- CI pendiente; no se modificó producción ni mocks compartidos.


## GOS-DATA-137 — cierre
- CI 46895805571 SUCCESS; Code Review y comparación aprobados.
- La prueba confirma que handleAutoAssignTechnical escribe Historial_Viajes_Especiales por posición y desplaza datos con headers reordenados. Es una caracterización, no una corrección productiva.
- Próximo: continuar F33-COMP-05 y revisar consumidores restantes de Configuracion; no liberar Gate 0/F-33.


## GOS-DATA-138 — continuidad (2026-12-02)
- H-138-01: getNextId crea Counter_<prefix> mediante appendRow posicional aunque lee Configuracion por encabezados; headers reordenados pueden desalinear la nueva fila.
- Siguiente: test mock canónico/reordenado para contador faltante; no cambiar producción ni mocks compartidos.


## GOS-DATA-138 — prueba preparada
- Test canónico/reordenado de getNextId. El caso reordenado confirma que Counter_TST queda invisible y las llamadas sucesivas repiten el mismo ID mientras agregan filas desplazadas.
- CI pendiente; no hay cambios productivos ni mocks compartidos.


## GOS-DATA-138-R1
- CI inicial 46896474957 falló 220/221 por una expectativa incorrecta en el test: segunda fila también tiene Clave física=1.
- Test corregido; CI R1 pendiente. El hallazgo de producción permanece caracterizado y no se modificó código productivo.


## GOS-DATA-138 — cierre
- CI R1 46896775372 SUCCESS, 221/221 PASS; Code Review y comparación aprobados.
- Confirmado que getNextId duplica contador y repite ID cuando crea Counter_<prefix> con Configuracion reordenada. Solo caracterización local; correctivo productivo pendiente de F-33.
- Próximo: continuar F33-COMP-05 y lectura documental integral.


## GOS-DATA-139 — continuidad (2026-12-02)
- H-139-01: handleGetSystemConfig siembra Configuracion con appendRow posicional cuando la hoja solo tiene encabezados; headers reordenados pueden volver ilegibles los defaults.
- Siguiente: prueba mock canónica/reordenada con initializeSystem sustituido localmente; sin cambios productivos.


## GOS-DATA-139 — prueba preparada
- Test-only de handleGetSystemConfig: canónico devuelve seeds Sistema/Agenda; reordenado deja defaults ilegibles y la respuesta vacía. initializeSystem está aislado con stub local.
- CI pendiente; sin cambios productivos ni mocks compartidos.


## GOS-DATA-139-R1
- CI inicial falló por comparar un objeto VM con un literal Node mediante deepStrictEqual; ambos estaban vacíos, pero tenían prototipos distintos.
- Corregida la aserción con Object.keys(...).length; CI R1 pendiente. Sin cambios productivos.


## GOS-DATA-139 — cierre
- CI R1 46897608615 SUCCESS, 222/222 PASS; Code Review y comparación aprobados.
- Confirmado que handleGetSystemConfig siembra defaults posicionalmente y devuelve configuración vacía con headers reordenados. Solo caracterización local; correctivo productivo pendiente de F-33.
- Próximo: continuar F33-COMP-05 y protocolo documental integral.


## GOS-DATA-140 — continuidad
- H-140-01: handleAutoAssignTechnical crea LastTechnicianIndex mediante appendRow posicional y luego actualiza por header-map; con Configuracion reordenada deja la fila inválida.
- Siguiente: test mock canónico/reordenado para asignación local; no tocar producción ni mocks compartidos.


## GOS-DATA-140 — prueba preparada
- Test de asignación local con LastTechnicianIndex ausente. El técnico asignado es Beto en ambos layouts, pero Configuracion reordenada deja el contador malformado.
- CI pendiente; sin producción ni mocks compartidos.


## GOS-DATA-140 — cierre
- CI 46898207540 SUCCESS, 223/223 PASS; Code Review y comparación aprobados.
- Confirmado que handleAutoAssignTechnical deja LastTechnicianIndex malformado con Configuracion reordenada, aunque la orden local se asigna a Beto. Solo caracterización local; correctivo pendiente de F-33.
- Próximo: continuar F33-COMP-05 y protocolo documental integral.


## GOS-DATA-141 — prueba preparada
- Se caracterizan consumidores reales de getNextId: createOrder/OI, saveVehicleReception/REC y saveSavedLocation/LOC.
- Con Configuracion canónica los IDs avanzan; con headers reordenados se repite el ID por fila de contador desalineada.
- HVE queda relacionado con DATA-137; BackupManager conserva Configuracion como matriz cruda y no se encontró restaurador en gos-core.js.
- Test-only; CI pendiente, sin producción ni mocks compartidos.
- Próximo: CI, Code Review, ampliar revisión de HVE y BackupManager y continuar F33-COMP-05.


## GOS-DATA-141 — cierre
- CI 46909717947 SUCCESS: 226/226 PASS; revisión manual y comparación aprobadas.
- OI, REC y LOC repiten IDs con Configuracion reordenada; prueba test-only, sin cambios productivos/mocks.
- Próximo: probar HVE como consumidor de getNextId y auditar BackupManager/recuperación; Gate 0/F-33/Beta continúan bloqueados.


## GOS-DATA-142 — prueba preparada
- Prueba de asignación especial con Configuracion canónica/reordenada: dos viajes, rotación Ana→Beto, IDs HVE secuenciales frente a repetidos.
- Complementa DATA-137 (orden de columnas del historial) y DATA-138 (helper getNextId aislado).
- Test-only; CI pendiente, sin producción ni mocks compartidos.
- Próximo: CI y auditoría BackupManager/recuperación.


## GOS-DATA-142 — R1
- CI inicial falló solo por esperar 3 filas; dos asignaciones especiales crean dos contadores HVE desplazados, por eso son 4 filas incluyendo encabezado y LastTechnicianIndex.
- Ajustada la expectativa 3→4; se mantienen asserts de IDs repetidos y rotación. CI R1 pendiente.


## GOS-DATA-143 — prueba preparada
- BackupManager preserva Configuracion como matriz cruda; la prueba compara layouts canónico/reordenado y confirma que doPost no expone restoreBackup.
- H-143-01: hay snapshot, no ciclo de recuperación certificado. RestoreManager queda pendiente de F-33.
- Test-only; CI pendiente, sin producción ni recursos reales.


## GOS-DATA-142 — R2
- CI R1 falló por leer el índice equivocado: Configuracion reordenada conserva LastTechnicianIndex en fila 1 y agrega Counter_HVE en filas 2 y 3.
- Ajustadas aserciones a las posiciones correctas; CI R2 pendiente.


## GOS-DATA-142 — cierre
- CI R2 46911014602 SUCCESS, 228/228 PASS. Asignación especial conserva rotación Ana→Beto; contador HVE se repite con Configuracion reordenada.
- DATA-142 caracterizada, no corregida en producción. Revisión manual aprobada.

## GOS-DATA-143 — cierre
- CI R2 46911014602 SUCCESS, 228/228 PASS. BackupManager conserva Configuracion como matriz cruda; doPost no tiene restoreBackup.
- Snapshot no equivale a recuperación. RestoreManager queda pendiente de contrato F-33.
- Próximo: revisar consumidores indirectos de handleGetSystemConfig y cerrar inventario Configuracion.


## GOS-DATA-144 — prueba preparada
- Se comparan handleGetAgendaConfig y handleGetOrCreateOrderFolder con Configuracion canónica/reordenada y filas semánticamente alineadas.
- Esperado: turnos/cantidad de técnicos equivalentes y uso de RootFolderId alterno en FakeDrive.
- Test-only; CI pendiente, sin producción ni Drive real.


## GOS-DATA-145 — consolidación
- Inventario estático de Configuracion consolidado con pruebas DATA-122/131/138-144.
- F33-COMP-05 queda caracterizado, no corregido ni liberado. DATA-144 CI pendiente.
- Próximo: cerrar DATA-144 y continuar F-33 por dependencias.


## GOS-DATA-144 — cierre
- CI 46911571866 SUCCESS, 229/229 PASS; Code Review y comparación aprobados.
- Agenda y carpeta Drive consumen correctamente valores semánticos de Configuracion reordenada en el harness.
- DATA-144 caracterizada como compatible para filas alineadas; no corrige bootstrap posicional DATA-139 ni valida Drive real.
- F33-COMP-05 queda inventariado en todos los consumidores detectados, no corregido productivamente.


## GOS-DATA-146 — prueba preparada
- DATA-130 cubre Mes fuera de A; DATA-146 comprueba persistencia con Técnico/Horas Extras intercambiados y Fecha Generación desplazada.
- handleGetOvertimeReport calcula 2 horas para la OI sintética, pero appendRow fijo desplaza los campos en layouts reordenados.
- Test-only; CI pendiente, sin producción ni mocks compartidos.


## GOS-DATA-146 — cierre
- CI 46912342875 SUCCESS, 230/230 PASS; Code Review y comparación aprobados.
- Confirmado que appendRow desplaza los campos de Reporte_Horas_Extras con columnas reordenadas; el cálculo de horas sigue correcto.
- F33-COMP-06 sigue abierto por DATA-130/Historial_Estados y sus demás consumidores.


## GOS-DATA-147 — prueba preparada
- handleUpdateOrderStatus actualiza Ordenes por encabezado, pero appendRow de Historial_Estados usa orden físico fijo.
- Test canónico/reordenado verifica que el estado OI cambia, mientras el evento queda malformado en el layout reordenado.
- CI pendiente; test-only.


## GOS-DATA-148 — prueba preparada
- checkAndExpireDrafts cambia la orden a Expirada por encabezado, pero appendRow del evento usa orden físico fijo.
- Test canónico/reordenado; CI pendiente, sin cambios productivos/mocks.


## GOS-DATA-149 — prueba preparada
- Complementa DATA-129: checkAndUpdateJobDelays lee historial por posición y, al marcar retraso, también escribe por appendRow fijo.
- Orden queda Trabajo retrasado; evento se desplaza con headers reordenados. CI pendiente.


## GOS-DATA-150 — prueba preparada
- handleLunchAndRescheduling cambia el horario de la orden, pero appendRow del evento Historial_Estados usa posiciones fijas.
- Test usa un único técnico para aislar la rama de reajuste; horario cambia a 13:00–13:30 y el evento se desplaza con headers reordenados.
- CI pendiente, test-only.


## GOS-DATA-147/148/149 — cierres
- DATA-147 CI 46912801966 SUCCESS, 231/231; updateOrderStatus escribe Historial_Estados por posición.
- DATA-148 CI 46913027838 SUCCESS, 232/232; expiración escribe evento por posición.
- DATA-149 CI 46913310685 SUCCESS, 233/233; retraso escribe evento por posición y reordena campos.
- Revisión manual aprobada; solo caracterización local. Próximo DATA-150 y demás escritores de historial.


## GOS-DATA-151 — prueba preparada
- handleReassignNextJob reasigna la orden siguiente a Beto, pero appendRow del evento usa orden físico fijo.
- CI pendiente; test-only, sin producción/mocks compartidos.


## GOS-DATA-152 — prueba preparada
- Rama de handleLunchAndRescheduling con técnico alterno: la orden se reasigna a Beto, pero el evento se escribe por posición física.
- Complementa DATA-150 (sin alterno); CI pendiente, test-only.


## GOS-DATA-151/152 — cierres
- DATA-151 CI 46914717236 SUCCESS, 235/235; reassignNextJob reasigna y desplaza evento con headers reordenados.
- DATA-152 CI 46914919532 SUCCESS, 236/236; rama de almuerzo con técnico alterno reasigna y desplaza evento.
- Code Review y comparación aprobados; solo caracterización local, sin cambios productivos.


## Continuidad DATA-153/154 — 2026-12-02
- DATA-153 consolidó F33-COMP-03: lectores DATA-116/129 y escritores DATA-147..152 de Historial_Estados. Los tests locales confirman problemas posicionales; no hay corrección productiva.
- DATA-154 revisa F33-SCH-12. Hallazgos: falta ID propio e idempotencia; relación OI/OT sin decidir; ownership GOS-Orders no reconciliado con productores de otros dominios; actor/origen y timestamp/secuencia incompletos; fallos parciales y retención sin política.
- Expediente: auditoria_contrato_eventos_historial_estados_F33_SCH12_GOS_DATA154_2026-12-02.md.
- DATA-154 queda PARCIAL / BLOQUEADA POR CONTRATO. No implementar ni migrar esquema, no tocar datos reales, GPSpedia/CATALOG ni deployments.
- Próximo: resolver ownership/identidad de eventos y continuar F33-COMP-01/H-101, sin exportar cuentas ni modificar Users externo.
- Rama exclusiva v1_work; main protegida e intacta. Gate 0/F-33/Beta siguen bloqueados.


### Precisión DATA-154 — ownership de Historial_Estados (2026-12-02)
- La matriz de propiedad ya asigna GOS-Orders como único escritor de Historial_Estados. No volver a describir el propietario como decisión ausente.
- Pendiente real: mapear los productores legacy de despacho/agenda a comandos del propietario y materializar los límites entre los ocho deployments; la arquitectura propuesta no prueba que estén desplegados.


## DATA-155 — F33-COMP-01 Users (2026-12-02)
- DATA-120/123/124/125-R1/126 cubren en FakeSpreadsheet los consumidores directos de Users externo: lectura/listado, actualización, eliminación/verificación, creación y cambio de contraseña.
- DATA-93/94 cubren el uso indirecto de getUserRole en horas extras. CI históricos: 199/199, 202/202, 203/203, 204/204 y 205/205 PASS.
- F33-COMP-01 queda caracterizado a nivel de consumidores directos, pero globalmente PARCIAL/BLOQUEADO por H-101: Users externo sigue como fuente y recibe escrituras heredadas. No exportar ni migrar datos reales.
- Próximo: definir y validar el contrato de migración Usuarios/Credenciales GOS con la política simple vigente; revisar consumers frontend/API y pruebas sintéticas reversibles.


## DATA-156 — frontend/API de identidad (2026-12-02)
- Login actual: AUTH/login. CRUD de usuarios, cambio/verificación de contraseña y consulta de sector: GOS_CORE. No se evidencia ServiceRouter de ocho servicios en api-config.
- main.js depende de Nombre_Usuario, Nombre_Completo, Privilegios, Sector e ID; la migración debe preservar temporalmente la forma de result.user y las proyecciones administrativas.
- verifyPassword se usa para aplicar una firma guardada. changePassword requiere currentPassword en UI, pero el handler heredado permite omitirlo.
- getUserSector asigna San Pedro Sula como fallback; no convertir ese fallback en sector real cuando falte relación.
- La UI organiza visibilidad con Privilegios/Sector; no agregar tokens/sesiones/RBAC servidor. GOS-RV-045/H-101 permanece bloqueado.


## DATA-157/158 — migración sintética de identidad (2026-12-02)
- DATA-157 documentó que DATA-43/48 no cubrían separación completa Usuarios/Credenciales, clasificación de hash legacy, perfiles duplicados ni rollback integral de identidad.
- DATA-158 creó tests/gos/data158-user-credentials-migration-simulation.test.js. R1 local Node 22: 7/7 PASS. CI GitHub sin runs; suite completo no ejecutado por DNS al clonar.
- El test usa IDs inyectados, datos sintéticos, no copia plaintext/formatos desconocidos, marca ResetRequerido, aísla duplicados, no inventa sector y conserva rollback. No representa esquema aprobado ni migración real.
- Próximo: completar pruebas de migración/rollback con el contrato F-33 aprobado y obtener CI; no exportar ni tocar Users real hasta autorización.


### DATA-158-R2 — estados de dominio (2026-12-02)
- Los enums sintéticos se alinearon con DATA-36: perfil y relación Activo, credencial Activa, y ResetRequerido para hash no reconocido/ausente/ambiguo.
- R2: 7/7 PASS local Node 22. GitHub Actions sin runs; suite completo pendiente.


### DATA-158-R3 — casos límite (2026-12-02)
- Prueba ampliada: credencial faltante, sector sin ID estable y múltiples sectores activos sin seleccionar uno para el perfil legacy. Node 22 local: 10/10 PASS; CI/suite global pendientes.


## DATA-159 / DATA-158-R4 — procedencia de credenciales (2026-12-02)
- hashPassword legacy genera SHA-256 de 64 hex, pero verifyPassword también acepta texto plano; Users no tiene HashVersion/procedencia. No clasificar un valor solo por longitud/regex.
- DATA-158-R4 requiere clasificación explícita de manifiesto sintético; 64-hex sin evidencia pasa a ResetRequerido. 10/10 PASS local Node 22; CI y suite global pendientes.
- Ninguna etiqueta de clasificación existe en Users real. No exportar ni migrar credenciales hasta autorización y evidencia restringida.


## Continuidad — cierre DATA-158-R4 y siguiente tarea (2026-12-02)
- Rama de trabajo verificada: v1_work. HEAD observado antes del registro: 7ec200786660d19def00ed7483109f1283b8c634. main: 203f3c36b7ca41bdbab8b9001a2e2905a8ef7a40; no modificar main.
- DATA-158-R4: GitHub Actions run 46933206181, ejecución 199, commit 1791e0e1d5bf82988181ada96f89f9ca24143407, SUCCESS; Node 22, 246/246 PASS, 0 FAIL, 0 skipped. Los 10 casos DATA-158 aparecen como PASS.
- Code Review del diff R4 aprobado. La clasificación SHA-256 es evidencia de manifiesto sintético, no dato existente en Users real. Sin migración ni cambios productivos.
- Próxima tarea: DATA-160, reconciliar F33-COMP-01/H-101, propiedad GOS-Admin/GOS-Auth, consumidores de identidad y plan reversible. No exportar/modificar Users externo; Gate 0/F-33/Beta permanecen bloqueados.


## GOS-DATA-160 — contrato de identidad (2026-12-02)
- Users externo aún recibe escrituras desde GOS_CORE; login sigue en AUTH y CRUD/verificación/cambio de contraseña en GOS_CORE.
- Usuarios_Sectores usa username/sector textual; handleLockSlot consulta además Usuarios local y aplica fallback. GOS-Admin/GOS-Auth son ownership propuesto, no deployments verificados.
- DATA-158 solo prueba perfil mínimo, no listado administrativo. DATA-159 impide clasificar cuentas por 64-hex; se requiere procedencia por cuenta.
- handleChangePassword permite omitir currentPassword; baja física en Users y relación sectorial por username.
- DATA-160 completada. Próximo DATA-161: pruebas sintéticas de perfil/listado, sector ausente y cambio de contraseña sin contraseña actual. No exportar ni modificar Users real.


## GOS-DATA-161 — pruebas sintéticas (2026-12-02)
- Nuevo test tests/gos/data161-identity-ui-projection-and-legacy-contract.test.js.
- Cubre proyección de listado administrativo sin credenciales, compatibilidad del perfil mínimo y dos riesgos legacy: sector predeterminado y cambio de contraseña sin currentPassword.
- Los riesgos se caracterizan, no se aprueban. Test-only; sin handlers/frontend/mocks compartidos ni datos reales.
- Pendiente: CI GitHub Actions y Code Review. Siguiente DATA-162: auditoría de rutas y consumidores para el futuro cutover.


## Cierre DATA-161 y siguiente etapa (2026-12-02)
- Commit de prueba 592140fbe9fad56def638e0f67625fc5cc1da568: GitHub Actions run 46974872779 SUCCESS, 250/250 PASS; cuatro pruebas DATA-161 PASS.
- Code Review aprobado; solo test y documentación. Baseline markers confirman que el handler acepta cambio sin currentPassword y getUserSector devuelve sector predeterminado; no son comportamientos aprobados.
- GitHub Pages build/deploy automático run 46974870712 SUCCESS; no se desplegó Apps Script.
- Próximo DATA-162: auditar rutas API y consumidores legacy AUTH/USERS/WRITE/FEEDBACK/GOS_CORE, sin cambios de endpoints ni servicios reales. H-101/F-33 siguen bloqueados.


## GOS-DATA-162 — mapa de rutas (2026-12-02)
- main.js: 62 llamadas routeAction, 40 pares únicos; 38 GOS_CORE + AUTH/login + CATALOG/getCatalogData. Portal también usa GOS_CORE/getClientPortalData.
- Dispatcher GOS_CORE: 50 acciones; todas las llamadas estáticas de main.js tienen case; 12 no tienen llamada estática visible y no se consideran obsoletas sin revisar triggers/consumidores externos.
- API_ENDPOINTS declara AUTH/CATALOG/WRITE/USERS/FEEDBACK/GOS_CORE; GOS activo usa AUTH/CATALOG/GOS_CORE. AUTH comparte endpoint configurado con GPSpedia Legacy; deployment no verificado.
- GOS_CORE sigue alojando CRUD y credenciales. No hay ServiceRouter GOS-Admin/GOS-Auth.
- DATA-162 completada. Próximo DATA-163: test estático de rutas GOS y cobertura del dispatcher. Sin cambios de endpoint ni servicios reales.


## GOS-DATA-163 — pruebas de rutas preparadas (2026-12-02)
- Nuevo test tests/gos/data163-gos-api-route-contract.test.js.
- Comprueba que main.js/portal no llamen USERS/WRITE/FEEDBACK, que cada acción GOS_CORE esté declarada en doPost y que portal use getClientPortalData.
- No fija URLs ni cambia router. CI y Code Review pendientes. Siguiente DATA-164: diseño lógico de ServiceRouter GOS-Admin/GOS-Auth, sin implementación hasta F-33.


## Cierre DATA-163 y siguiente etapa (2026-12-02)
- Commit test ef14525bf0ec207822031347af90fd890fe6dad1: CI run 46976104290 SUCCESS, 253/253 PASS; tres pruebas DATA-163 PASS.
- Code Review aprobado. El test protege rutas activas sin modificar endpoints/producción/mocks.
- GitHub Pages build/deploy automático run 46976102274 SUCCESS; no hubo despliegue Apps Script.
- Próximo DATA-164: diseño lógico de ServiceRouter GOS-Admin/GOS-Auth, sin implementación ni cutover hasta F-33 y autorización.


## GOS-DATA-164 — diseño ServiceRouter (2026-12-02)
- Diseño en diseno_logico_ServiceRouter_GOS_DATA164_2026-12-02.md; se evoluciona el único router actual Utilidades/api-config.js, sin crear otro paralelo.
- Operaciones lógicas para GOS-Auth/Admin/Orders/Scheduler/Dispatch/Reception/Files/Reports; CATALOG separado read-only.
- Request/response v1, errores estables, requestId técnico, timeouts y reintentos idempotentes definidos como propuesta.
- Pendientes de ownership: Config/OTConfig/bootstrap, Notificaciones, OT/Reception/Files y perfil en respuesta login.
- Sin cambios de código/URLs/endpoints/deployments. Próximo DATA-165: reconciliar ownership y acciones con matriz F-33/SchemaRegistry.


## GOS-DATA-165 — ownership y acciones (2026-12-02)
- Auditoría auditoria_huecos_ownership_acciones_F33_GOS_DATA165_2026-12-02.md, ocho huecos H-165-01..08.
- Propuesta: GOS-Admin posee Config global/Notificaciones/Auditoria/Logs; GOS-Orders posee OTConfig/OT; bootstrap dividido por deployment; backup requiere exports de cada owner y almacenamiento Files; Reception no escribe OT/Ordenes; metadata de firma Reception y binario Files; RootFolderId local a Files.
- F-44: token QR es capacidad por orden, distinto de sesión/token de usuario; conservarlo solo en Orders para portal limitado.
- No se modificó código/schema. Próximo DATA-166: pruebas sintéticas de límites de propiedad.


## GOS-DATA-166 — pruebas preparadas (2026-12-02)
- Nuevo test tests/gos/data166-f33-cross-owner-and-portal-token-baseline.test.js; caracteriza límites de propiedad y F-44.
- H-166-01: UI usa fallback predecible tok_<orderId> si falta token; handleCreateOrder genera UUID por defecto pero permite token enviado en payload. El portal verifica token contra la orden.
- Token QR es por orden, no sesión de usuario. Los casos cross-owner son baseline risks, no aprobación.
- Sin cambios productivos/mocks compartidos. CI/Review pendientes.


## Cierre DATA-166 (2026-12-02)
- Commit f574e4393ad2c0d8ad401f2f4c8c7ccc9cfb5d0f: CI run 46977801876 SUCCESS, 260/260 PASS; siete pruebas DATA-166 PASS.
- Code Review aprobado; solo tests y docs.
- H-166-01: UI usa fallback predecible tok_<orderId> cuando falta token. F-44 requiere acceso QR no predecible y limitado a una orden; corrección pendiente, no aplicada.
- GitHub Pages run 46977796254 queued al cerrar; no Apps Script deployment.
- Próximo DATA-167: consolidar decisiones F-33 y preparar aprobación explícita para implementar.


## GOS-DATA-167 — aprobación F-33 pendiente (2026-12-02)
- Paquete paquete_decisiones_aprobacion_F33_GOS_DATA167_2026-12-02.md consolida decisiones de ownership, ServiceRouter, bootstrap, backup, Reception/Orders/Files, GOS-Auth/Admin, migración Users y F-44.
- pruebas_beta.md alineado: BETA-001 no exige sesión/actor/RBAC backend; BETA-006 token QR por orden; BETA-009 contratos/ownership sin middleware.
- H-166-01 fallback tok_<orderId> sigue abierto. CI 260/260 no es Beta.
- Próximo: aprobación explícita de detalles F-33; no cambiar producción/endpoints/schema hasta entonces.


## Ajuste Beta DATA-167 (2026-12-02)
- Se actualizaron las filas principales BETA-GOS-001/006/009 para que no contradigan la política simple ni F-44.
- BETA-006 no exige caducidad/revocación global ni sesión; solo token no predecible por orden, anti-enumeración/manipulación y privacidad.
- No se ejecutaron pruebas Beta.


## GOS-DATA-168 — SchemaRegistry (2026-12-02)
- Auditoría auditoria_readiness_schema_F33_GOS_DATA168_2026-12-02.md; inventario 28 recursos (27 locales + Users externo), Usuarios local auxiliar y cuatro entidades candidatas.
- Gaps: tipos/nullability/defaults, PK/UK/FK/cardinalidad, event IDs/idempotencia, sensibilidad/retención, bootstrap multi-owner y rollback.
- OI↔OT, Reception↔OI/OT, Usuario↔Sector, Role↔Permission, Tecnico↔Sector y Clientes requieren claves estables.
- SchemaRegistry sigue borrador no aprobado. No se leyeron hojas reales.
- Próximo DATA-169: decisiones de cardinalidad/IDs/constraints tras aprobación del paquete DATA-167.


## Continuidad de sesión — DATA-169 / revisión de Gate 0 (2026-12-03)
- Rama verificada: v1_work, HEAD observado: 0da86ea34bafb324a71ba2aebf79f1ebe5a46c54. Rama protegida main: 203f3c36b7ca41bdbab8b9001a2e2905a8ef7a40.
- Comparación actual: v1_work tiene 1196 commits exclusivos respecto de main y está 2 commits detrás; merge base be1d051e85f2eb296171e88a5b08a6b9144b5dec. La divergencia de historial continúa; no hacer merge, force-push ni PR sin reconciliación.
- Leídos Instrucciones.md, README.MD, checkpoint.md, tareas_pendientes.txt, pruebas_beta.md y expedientes DATA-167/168/154. README.md en minúsculas no existe; el documento canónico presente es README.MD.
- DATA-168 confirma SchemaRegistry BORRADOR NO APROBADO. DATA-169 (cardinalidad, IDs y constraints) depende de aprobación explícita del paquete DATA-167, que no consta en los registros consultados.
- Bloqueos: cardinalidad OI↔OT y Reception↔OI/OT; Usuario↔Sector; Role↔Permission; Tecnico↔Sector; claves de Clientes y eventos; tipos/nullability/defaults; idempotencia; sensibilidad/retención; bootstrap por propietario; H-101 sobre Users externo.
- Decisión de continuidad: no inventar decisiones ni modificar esquema, handlers, endpoints, datos reales o deployments sin la aprobación exigida. Mantener DATA-169 bloqueada y no marcar Gate 0/F-33/Beta como aprobados. Siguiente acción habilitante: recibir aprobación explícita de ownership/límites de las secciones 3 y 4 del paquete DATA-167; la migración de Users requiere autorización separada.
- Sin cambios de código, sin acceso a Sheets/Drive, sin exportación de Users, sin pruebas Beta y sin despliegue Apps Script en esta sesión.


## DATA-169 — procedimiento de decisiones (2026-12-03)
- El usuario solicitó un formulario tipo check con opciones y consecuencias y que el agente no quede bloqueado por decisiones pendientes.
- Se incorporó un procedimiento normativo en Instrucciones.md: opciones con consecuencias, recomendación basada en evidencia, aplazamiento, respuestas parciales, registro explícito, separación de autorizaciones sensibles y continuidad de tareas independientes.
- Formulario persistente formulario_aprobacion_GOS_DATA167.md: D01-D11 ownership; D12-D20 límites; D21-D22 F-44; D23 Users autorización separada; D24 alcance general.
- Las respuestas todavía no se han recibido. No inferir aprobación ni marcar Gate 0/F-33/Beta liberados. DATA-169 sigue bloqueada para cardinalidad/IDs hasta aprobación de ownership.
- No se tocó código, SchemaRegistry, datos reales, Users externo ni deployments.


## DATA-167 — aprobación del usuario (2026-12-03)
- Usuario seleccionó opción A para D01-D24. Ownership D01-D11 y límites D12-D20 aprobados para diseño/documentación; F-44 D21-D22 aprobado dentro del alcance definido.
- D23 autoriza exclusivamente inspección restringida read-only de Users externo. No autoriza exportar/copiar/modificar/migrar/escribir/borrar. No se accedió a datos reales.
- D24 aprueba propuestas A de D01-D22 para documentación/diseño, no despliegues, migración ni escrituras productivas. Gate 0/F-33/Beta no se cierran automáticamente.
- DATA-169 habilitada: investigar cardinalidades, IDs y constraints con evidencia propia; la aprobación de ownership no resuelve por sí sola esas decisiones.


## Directiva de identidad del usuario — 2026-12-03
- Users externo no debe existir como dependencia: GOS tendrá usuarios propios; de GPSpedia solo se utilizará CATALOG.
- D23=A de inspección read-only queda revocada/supersedida. Prohibido inspeccionar, conectar, exportar, copiar, importar, sincronizar, modificar o migrar Users de GPSpedia.
- GOS-Admin administra Usuarios/perfiles/roles/permisos/sectores; GOS-Auth administra Credenciales y operaciones básicas de contraseña. Persistencia GOS. No añadir noveno deployment GOS-Users sin decisión explícita.
- GPSpedia/CATALOG read-only es la única integración externa. H-101/GOS-RV-045 sigue abierto hasta retirar consumidores legacy y probar con datos sintéticos.

 
 
## GOS-DATA-169 — auditoría de identidad nativa (2026-12-03)
- Continuidad en v1_work; rama main protegida e intacta. Divergencia actual registrada: 1222 ahead / 2 behind.
- Confirmado por inspección estática que GOS-CORE todavía usa Users externo en listado/CRUD/rol/verificación/cambio de contraseña; main.js todavía usa AUTH/login y api-config declara servicios legacy prohibidos.
- Se identificó uso indirecto de getUserRole en reportes, hoja Usuarios auxiliar en lockSlot, Usuarios_Sectores sin ID/duplicados, seeds demo y fallbacks de sector.
- Identidad nativa propuesta: Usuarios/GOS-Admin, Credenciales/GOS-Auth, Usuarios_Sectores/GOS-Admin; mantener perfil UI compatible y no exponer hash.
- DATA-169 continúa parcialmente pendiente por D25 (un sector activo vs múltiples); recomendación un sector activo, con historial inactivo.
- No hubo cambios funcionales, acceso a datos reales, consultas externas ni despliegues. H-101/GOS-RV-045 sigue abierto.


## Continuidad GOS — 2026-12-07
- Rama activa: v1_work. HEAD previo verificado 8802f89e6e27b2ed2aad7d08d05c9b3c7da8a2b3; main 203f3c36b7ca41bdbab8b9001a2e2905a8ef7a40, intacta.
- Divergencia actual: 1256 commits ahead / 2 behind; merge base be1d051e85f2eb296171e88a5b08a6b9144b5dec. No reconciliar mediante merge/rebase/force-push sin decisión y análisis específico.
- Continuación: DATA-169-R2/R3/R5. Se implementó la corrección de capacidad ficticia: capacidad 0 para catálogo vacío, sector sin técnicos y todos indisponibles; main.js respeta el cero.
- Archivos de código: services/gos/gos-core.js y main.js. Nuevo test tests/gos/data169-dynamic-technician-capacity.test.js (5 casos). Backups previos: 449a04adc4856778168fab3ad1b6830be3473185 y 2594c9dd6f18b24df6ed4a5875d09172835d4060.
- No se accedió a Users GPSpedia, Sheets/Drive reales ni deployments. CATALOG read-only sigue siendo la única integración externa permitida.
- Próximo: revisar CI y diff; terminar inventario R3; preparar D26 sobre cardinalidad Técnico↔Usuario/FK de asignaciones temporales; avanzar R4/R5 sin desbloquear DATA-170 antes del cierre revisado de DATA-169.
- BETA-GOS-001..009 siguen pendientes. No se ejecutó Beta ni despliegue.


## Seguimiento de ejecución — 2026-12-07
- Commit documental/funcional base: 0b42b64a3b12209e1859fa476b1ceb5c71bd7533.
- Pages build/deployment 47902722593 SUCCESS; no hay ejecución registrada del workflow de pruebas GOS. No afirmar PASS de Node.
- Se eliminó también el fallback de sector a San Pedro Sula en la consulta de capacidad de main.js; un perfil sin sector no consume cupos de otra división.
- Se añadieron seis escenarios sintéticos para capacidad real y ausencia de fallback.
- Próximo: verificar pruebas por una vía disponible, continuar inventario R3 y esperar D26 solo para la FK Técnico/Usuario; no bloquear otras tareas independientes.


## Continuidad GOS — 2026-12-07 (R3/R4)
- HEAD actual registrado: 632c7c94ba19b7901c7eb0e1f1076e3ff0923bc9; main sigue 203f3c36b7ca41bdbab8b9001a2e2905a8ef7a40.
- Se revisaron rutas activas y Legacy seleccionadas. Persisten hardcodes en main.js, seeds/fallbacks en gos-core.js y rutas legacy en api-config.js. CATALOG externo y Legacy no deben modificarse.
- R3 no está cerrado: quedan 147 archivos JS/HTML en el árbol y no se hizo barrido exhaustivo.
- R4 diseño de panel administrador creado; mantiene consola de desarrollador separada. No conectado a endpoints inexistentes.
- Pages run 47903205807 SUCCESS; pruebas Node no verificadas porque no apareció ejecución de gos-static-audit.
- Próximo: resolver D26, completar R3, luego DATA-170/171 y pruebas R5. Sin acceso a Users externo, datos reales ni despliegues.


## Seguimiento R3 — 2026-12-07
- Se amplió el inventario a 36 archivos de implementación/HTML seleccionados; no se completó escaneo de los 147 archivos.
- Los roles de Legacy y el servicio CATALOG externo no se trasladan al modelo de catálogos GOS ni se modifican.
- R3 sigue parcial. D26 continúa pendiente. No cerrar DATA-169 ni iniciar DATA-170.


## Code Review GOS-DATA-169 — 2026-12-07
- CI run 47904133356: 260/265 PASS; cinco fallos de pruebas, no de cálculo productivo.
- Cuatro aserciones deepStrictEqual cruzan VM/Node; una prueba DATA-80 conserva expectativa histórica de capacidad 4.
- Próxima acción: respaldar y corregir únicamente los dos archivos de pruebas; luego reejecutar CI. No modificar lógica productiva por estas causas.


## Pruebas R5 — corrección tras CI
- Se corrigieron cuatro aserciones VM/Node y la expectativa obsoleta de DATA-80 (capacidad vacía 4→0).
- Backups completos guardados como Git blobs y documentados en checkpoint.
- No se tocó producción; reejecución CI pendiente.


## Capacidad dinámica — 2026-12-07
- Se dejó comentario explícito en los dos consumidores maxTechCount=0 para documentar el contrato fail-closed; no cambia comportamiento.
- Backup previo main.js: 59d165ddfbf5bd5b1496b3ece912473d80c8f8a5.


## Cierre de capacidad dinámica — 2026-12-07
- GOS static audit run 47905086466: 266/266 PASS.
- Code Review manual aprobado para la corrección de capacidad.
- Capacidad 0 para catálogos vacíos, sectores sin técnicos y turnos sin técnicos disponibles; no hay fallback a cuatro técnicos ni a sector por defecto en la consulta de capacidad.
- Verificación con mocks/CI; no equivale a Beta ni a validación en Sheets reales.
- Pendiente continuar DATA-169-R2/R3/R4/R5 y H-101.


## R3 inventario — 2026-12-07
- Se revisaron todos los 36 archivos JS/HTML fuera de tests/. Los 111 archivos de tests se clasifican como fixtures/caracterizaciones, no catálogos productivos.
- Hallazgos de código activo: main.js y gos-core.js mantienen roles/sectores/fallbacks/seeds por nombre. CATALOG/Legacy se mantienen aislados.
- Inventario de fuentes R3 completado; implementación de catálogos dinámicos pendiente de DATA-170/F-33 y D26.


## D26 aprobada — 2026-12-07
- Todos los técnicos deben tener cuenta GOS y rol Tecnico.
- Relación obligatoria 1:1; UsuarioID obligatorio y único en Tecnicos.
- TecnicoID es la identidad operativa. Asignaciones temporales D25 utilizan TecnicoID como FK.
- La decisión está aprobada; aún faltan contrato de esquema, flujo Admin/Auth, migración y pruebas de integridad.


## Continuidad DATA-169-R2 — 2026-12-07
- D26 aprobada: todo técnico tiene cuenta GOS con rol Tecnico, relación 1:1 obligatoria; UsuarioID obligatorio y único en Tecnicos.
- Asignaciones temporales D25 referencian TecnicoID.
- Modelo lógico actualizado; aún no se cierra R2 ni se modifica SchemaRegistry/runtime. Próximo: contrastar contratos Admin/Auth, regla inversa, roles, alta coordinada e integridad de IDs.


## Evidencia técnica R2/R4 — 2026-12-07
- Runtime aún está en transición: Users externo en handlers legacy; Tecnicos sin UsuarioID/SectorBaseID; asignaciones/órdenes usan nombres; no existe D25 temporal en código.
- El panel Admin actualizado exige cuenta obligatoria, rol Tecnico y TecnicoID para asignaciones.
- No cambiar runtime hasta contratos Admin/Auth, Gate 0 y F-33. Próximo: especificar alta coordinada idempotente y reglas de integridad.


## Directiva normativa D26/D25 — 2026-12-07
- Cada técnico requiere cuenta GOS y rol Tecnico; UsuarioID obligatorio/único en perfil Tecnicos.
- Asignaciones temporales usan TecnicoID; el anti-solape se valida por técnico.
- Instrucciones.md fue actualizado. DATA-169-R2 sigue abierto para contratos y flujo de alta coordinada.


## Modelo de esquema D26 — 2026-12-07
- SchemaRegistry preliminar actualizado como propuesta, no aprobado: UsuarioID obligatorio/único en Tecnicos, asignaciones D25 por TecnicoID, Credenciales separadas en GOS-Auth.
- Pendiente cerrar el flujo de alta coordinada e integridad inversa, roles adicionales y migración de IDs históricos.


## DATA-169 — preflight de migración de referencias a TecnicoID (2026-12-07)
- Auditoría del alcance: el mapeador previo resolvía nombres únicos y enviaba nombres ambiguos/ausentes a cuarentena, pero no detectaba referencias fuente duplicadas ni identificadores de referencia vacíos antes de generar un plan.
- Implementación limitada al harness sintético: `buildTechnicianMigrationPreview` genera una vista previa determinista, marca `DRY_RUN`, informa cero escrituras, preserva los registros fuente y pone en cuarentena IDs de referencia duplicados o ausentes.
- Admite nombres de campos configurables para adaptar la previsualización a diferentes tablas sin modificar la fuente original.
- No realiza migración, escritura, acceso a Apps Script, hojas reales ni GPSpedia. No modifica runtime productivo.
- Backup previo del archivo de pruebas: blob `40de2c3532f66ce4f75f152c44ed2ecf263b86ee`.
- Pruebas nuevas: IDs duplicados, ID ausente, campos personalizados y no mutación de datos. CI pendiente.
- DATA-169-R2 continúa abierto por cardinalidad de roles y conciliación de contratos/ownership; DATA-170, Gate 0, F-33 y Beta siguen bloqueados.


## Revisión de preflight DATA-169 — conservación de duplicados (2026-12-07)
- Code Review local detectó que la primera versión agrupaba referencias con ID duplicado en una sola fila de cuarentena, omitiendo la representación explícita de las filas adicionales.
- Corrección: cada fila fuente duplicada se conserva individualmente en cuarentena con motivo `DUPLICATE_REFERENCE_ID`; se actualiza la prueba para verificar ambas filas y sus campos.
- Backup previo del test: blob `c2ff6283f58e3ac11c350b02ed1b57d007f75786`. Commit de implementación revisado: `70a6ccaa25fa142ff5cbd94555a41578dc3002cd`.
- Se reinicia el ciclo de revisión para esta corrección; CI posterior pendiente.


## DATA-169-R2 — evidencia de cardinalidad de roles y decisión D27 pendiente (2026-12-07)
Auditoría focalizada de consumidores existentes:
- `main.js`: el objeto RBAC lee un único valor escalar `AppState.user.Privilegios` y compara cadenas (líneas 14–25); los formularios mantienen una lista fija de roles (alrededor de línea 5006). Otros bloques repiten comparaciones escalares.
- `services/gos/gos-core.js`: el contrato legacy de usuarios recibe un campo escalar `privilegios`, lo devuelve desde una columna y lo actualiza en una sola celda; no representa una relación Usuario_Roles.
- El inicializador contiene catálogos Roles y Permisos, pero Permisos referencia el rol mediante texto en el esquema legacy. Esto no constituye un contrato RoleID/Usuario_Roles aprobado.
- La arquitectura de ocho servicios asigna perfiles/roles/permisos a GOS-Admin y deja la organización de visibilidad al frontend; no autoriza RBAC backend.
- Evidencia insuficiente para concluir que el producto deba prohibir roles adicionales: el runtime actual es legado y no define necesidades futuras de composición. No fijar cardinalidad por inferencia.
Estado: PENDIENTE DE DECISIÓN D27. DATA-169-R2 no puede cerrar su cardinalidad de asignación de roles hasta respuesta del usuario. Las demás tareas independientes continúan habilitadas.


## D27 aprobada — rol único por cuenta y rendimiento (2026-12-07)
- Un RoleID escalar por cuenta; nulo solo durante PROVISIONING y obligatorio al activar. No Usuario_Roles ni colecciones.
- Backend entrega RoleID y no realiza RBAC/revalidación de rol por llamada. Frontend organiza la UI con permisos configurables.
- Prioridad de rendimiento: evitar consultas repetidas, roundtrips y lecturas innecesarias; obtener RoleID junto al perfil y reutilizarlo en el estado frontend.
- D27 resuelve la cardinalidad de roles. R2 conserva pendientes de contratos Admin/Auth, constraints, idempotencia/recuperación, integridad y migración.


## D27 — corrección de CI del contrato de rol único (2026-12-07)
- Primer CI del harness D27: run `47933109193` FAILURE, 303/305 PASS.
- Code Review identificó error de precedencia en la condición de integridad: `!roleId === tecnicoRoleId` no equivale a `roleId !== tecnicoRoleId`; provocó que dos pruebas no detectaran roles distintos/arreglos.
- Corrección aplicada en commit `5aaf6edee98d9a8f20e689cab266663d9ffd54c7`: comparación escalar estricta `roleId !== tecnicoRoleId`.
- La primera versión y el fallo quedan registrados; no se marca aprobado hasta CI posterior.


## D27 — segunda corrección del contrato y CI pendiente (2026-12-07)
- Run `47933304918`: 304/305 PASS; quedó una sola falla de aserción por typo en el nombre del error esperado, no por lógica del contrato.
- Se corrigió la expectativa de prueba para coincidir exactamente con `TECHNICIAN_ACCOUNT_MISSING_TECHNICO_ROLE`.
- Commit correctivo: `c42d68d160898507c72c77ad69d0afe8a2d3581c`.
- El próximo GOS static audit debe confirmar el resultado final; no se marca D27 como CI aprobado hasta entonces.


## D27 — CI aprobado y revisión del contrato (2026-12-07)
- Run `47933429434` sobre `c42d68d160898507c72c77ad69d0afe8a2d3581c`: SUCCESS; `npm test` 305/305 PASS, 0 FAIL.
- Code Review del cambio de contrato: aprobado después de corregir la precedencia de comparación escalar y el texto de una aserción. Diff final de la última corrección limitado a la expectativa del error; la corrección lógica está en commit `5aaf6edee98d9a8f20e689cab266663d9ffd54c7`.
- Commits: `75b9148836158e77cfb52dd0bf54a11def5955fd` (contrato escalar/pruebas), `5aaf6edee98d9a8f20e689cab266663d9ffd54c7` (comparación estricta), `c42d68d160898507c72c77ad69d0afe8a2d3581c` (aserción corregida).
- Commit documental anterior: `d904c0c5b777f86e215e9482db78ce2990c6a07a`; HEAD antes de este registro.
- D27 queda aprobada y verificada en harness sintético. No equivale a implementación runtime ni autoriza Gate 0, F-33, Sheets reales o Beta.
- Siguiente bloque DATA-169-R2: terminar conciliación de contratos/ownership Admin-Auth, restricciones e integridad restante; luego cerrar R2 mediante Code Review antes de DATA-170.


## D27 ampliada — unicidad para todas las cuentas y CI verde (2026-12-07)
- Se amplió el harness con `assertSingleRolePerAccount`: toda cuenta activa debe tener un RoleID escalar no vacío; una cuenta PROVISIONING puede permanecer temporalmente sin rol; se rechazan colecciones heredadas.
- Se añadieron tres casos: cuenta activa sin rol, provisión sin rol y presencia de colecciones de roles heredadas.
- Run `47933846806` sobre commit `2a322f46a0c539f4ed4aaa6a385c303ad2919d7a`: SUCCESS; `npm test` 308/308 PASS, 0 FAIL.
- El run previo `47933801484` (307/308) detectó únicamente una expectativa antigua en el test; corregida en `2a322f46a0c539f4ed4aaa6a385c303ad2919d7a`.
- D27 queda aprobada y probada en contrato sintético. No implica runtime productivo ni autorización de Gate 0/F-33.


## DATA-169-R2 — proyección dinámica de permisos UI por RoleID (2026-12-07)
- Se amplió el harness con `resolveFrontendPermissions`: resuelve permisos activos usando RoleID, catálogo Roles y filas de permisos; no compara nombres visibles ni usa roles hardcodeados.
- Se comprueba que RoleID desconocido/inactivo produce una lista vacía, sin fallback, y que GOS-Auth no recibe RoleID ni permisos UI al crear credenciales.
- CI run `47934062577` sobre `5ba5808f664184266012d78a85d13a86687e0fb2`: SUCCESS; `npm test` 311/311 PASS, 0 FAIL.
- El harness sigue siendo contrato sintético, no implementación conectada a runtime. No modificar main.js/gos-core.js ni crear endpoints hasta completar DATA-169, DATA-170, F-33 y Gate 0 según la norma.
- Próximo R2: terminar conciliación final de ownership/contratos Admin-Auth, claves y restricciones conceptuales; revisión cruzada con matriz de propiedad y SchemaRegistry antes de declarar R2 cerrada.


## Continuidad DATA-169-R2 — auditoría focalizada Admin/Auth (2026-12-07)
Auditoría focalizada completada y documentada. D27 no se reabre. H-R2-01: falta validar RoleID contra catálogo activo; H-R2-02: faltan invariantes completas de credenciales; H-R2-03: allowlists/DTO requieren aserciones; H-R2-04: falta rol desactivado durante provisión y recuperación; H-R2-05: constraints lógicas/normalización sin cerrar. Plan en plan_implementacion_DATA169_R2_Admin_Auth_2026-12-07.md. Próxima implementación solo harness sintético; no tocar Users externo, GPSpedia ni runtime mientras Gate 0/F-33 siga bloqueado.



## Continuidad DATA-169-R2 — implementación controlada completada (2026-12-07)
- Se ejecutó auditoría focalizada Admin/Auth, plan por fases e implementación controlada en harness Node sintético.
- H-R2-01..04 resueltos: catálogo RoleID activo/configurable, integridad Admin/Auth, allowlists/DTO sin secretos y recuperación idempotente ante rol desactivado.
- H-R2-05: diseño lógico PK/FK/UK, estados, desactivación y normalización NFC+trim+toLowerCase; colisión canónica probada. Preflight de datos físicos y SchemaRegistry v1 se reservan a DATA-170/F-33.
- H-R2-06: README canónico es README.MD. H-R2-07: Tecnicos perfil pertenece a GOS-Admin según Instrucciones.md D26; matriz, SchemaRegistry, arquitectura y modelo alineados. H-R2-08: D25 usa TecnicoID como sujeto/FK/anti-solape.
- CI final run 47937175409: SUCCESS 324/324 PASS, 0 FAIL, 0 skipped. Code Review interno y comparación con blob backup completados.
- Users externo no se consulta, exporta, importa ni migra; cuentas GOS se crean nativamente. No runtime, endpoints, datos reales, GPSpedia ni deployments.
- DATA-169-R2 queda lista para aprobación del paquete lógico PK/FK/UK. Tecnicos_Ubicacion bajo GOS-Dispatch permanece propuesta pendiente de aprobación. No iniciar DATA-170/Gate 0/F-33/Beta antes de aprobación y gates.


## Continuidad — sesión 2026-12-07
- Proyecto: GPS Operations Suite (GOS), repositorio infogpstech/GPS_operaciones, rama v1_work. main está protegida y no debe modificarse.
- HEAD remoto verificado al iniciar: e69f64bbb9496fad6f319e5035cff1d6d8ec86e6.
- Fuente normativa única: Instrucciones.md. README real: README.MD; no existe README.md.
- Punto recuperado: DATA-169-R2 lista para aprobación del usuario del paquete lógico PK/FK/UK. CI del harness: 47937175409, 324/324 PASS; Code Review y comparación con backups completados.
- D25: asignación temporal por TecnicoID. D26: cuenta GOS obligatoria 1:1 con perfil Técnico y RoleID funcional Tecnico. D27: RoleID único escalar por cuenta.
- H-R2-01..04 resueltos en harness; H-R2-05 modelo lógico/normalización sintética; H-R2-06 README.MD; H-R2-07/H-R2-08 conciliados.
- Decisiones aún pendientes: aprobación del paquete PK/FK/UK y decisión separada sobre Tecnicos_Ubicacion bajo GOS-Dispatch. No asumir aprobación por la solicitud genérica de continuar.
- DATA-170/DATA-171, Gate 0, F-33, despliegues y Beta siguen sujetos a gates. No tocar runtime/endpoints/Apps Script/datos reales/GPSpedia/Users externo. CATALOG read-only es la única integración externa.
- En esta sesión solo se registró continuidad documental; no hubo cambio funcional porque la implementación de runtime está bloqueada por las decisiones/gates normativos pendientes.
- Próximo paso: obtener aprobación explícita del paquete lógico y registrar por separado Tecnicos_Ubicacion; luego continuar DATA-170 conforme a Instrucciones.md.
