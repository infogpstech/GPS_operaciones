# Formulario de decisiones GOS-DATA-167 — F-33 / Gate 0

**Fecha:** 2026-12-03  
**Repositorio:** infogpstech/GPS_operaciones  
**Rama de trabajo:** v1_work  
**Estado:** D01-D22 y D24 aprobadas opción A. D23 SUPERSEDIDA/REVOCADA por instrucción del usuario del 2026-12-03.

## Instrucciones para responder
- Marca una sola opción por decisión (A, B o C), salvo las condiciones de seguridad de D23 que son controles acumulativos.
- Puedes responder parcialmente usando IDs: `D01=A, D02=C, D12=A`. Las decisiones sin respuesta quedan pendientes.
- A representa la propuesta del paquete DATA-167. B y C son alternativas para deliberación; no son decisiones ya aprobadas ni necesariamente el estado actual.
- La recomendación no se considera seleccionada automáticamente. El silencio no significa aprobación.
- Añade observaciones o solicita una alternativa si ninguna opción refleja tu decisión.
- Aprobar ownership no autoriza por sí solo migración, acceso a Users real, despliegues ni cambios de producción.

## D01 — Usuarios, Roles, Permisos, Sectores y Usuarios_Sectores
- [ ] A. GOS-Admin (RECOMENDADA): Admin posee perfiles/roles/permisos/sectores; Auth solo credenciales. Consecuencia: separación clara de administración y autenticación.
- [ ] B. GOS-Auth. Consecuencia: centraliza identidad, pero mezcla credenciales y administración; exige rediseñar contratos y matriz.
- [ ] C. Aplazar. Consecuencia: ownership y esquema de identidad siguen bloqueados.

## D02 — Credenciales
- [ ] A. GOS-Auth (RECOMENDADA). Consecuencia: Auth es propietario exclusivo de credenciales; Admin no almacena contraseñas.
- [ ] B. GOS-Admin. Consecuencia: centraliza identidad, pero cambia la separación Auth/Admin y obliga a revisar el diseño.
- [ ] C. Aplazar. Consecuencia: esquema y migración de credenciales bloqueados.

## D03 — Configuración global
- [ ] A. GOS-Admin (RECOMENDADA). Consecuencia: un propietario para parámetros compartidos.
- [ ] B. Configuración distribuida por servicio. Consecuencia: mayor independencia, pero exige separar parámetros compartidos y definir su sincronización.
- [ ] C. Aplazar. Consecuencia: contrato global sin cerrar.

## D04 — Configuración específica OI/OT
- [ ] A. GOS-Orders (RECOMENDADA). Consecuencia: contadores y parámetros de órdenes quedan con su dominio.
- [ ] B. GOS-Admin. Consecuencia: centraliza configuración, pero crea dependencia de Orders respecto de Admin.
- [ ] C. Aplazar. Consecuencia: OTConfig sin propietario aprobado.

## D05 — Notificaciones, Auditoría y Logs centrales
- [ ] A. GOS-Admin (RECOMENDADA). Consecuencia: no se crean servicios adicionales; centraliza registros centrales.
- [ ] B. Distribuir en servicios productores. Consecuencia: cada owner conserva sus eventos, pero se requiere consulta/consolidación interservicio.
- [ ] C. Aplazar. Consecuencia: propiedad de estos recursos pendiente.

## D06 — Reservas, Turnos e Indisponibilidad
- [ ] A. GOS-Scheduler (RECOMENDADA). Consecuencia: planificación y disponibilidad en un solo dominio.
- [ ] B. GOS-Dispatch. Consecuencia: concentra despacho y planificación, ampliando responsabilidades y acoplamiento.
- [ ] C. Aplazar. Consecuencia: contrato de planificación bloqueado.

## D07 — Técnicos, Ubicaciones y Viajes
- [ ] A. GOS-Dispatch (RECOMENDADA). Consecuencia: concentra información operativa del despacho.
- [ ] B. GOS-Admin. Consecuencia: mezcla administración de usuarios y operaciones de campo.
- [ ] C. Aplazar. Consecuencia: propiedad de recursos operativos pendiente.

## D08 — Órdenes, OI, OT, Historial de Estados y Clientes
- [ ] A. GOS-Orders (RECOMENDADA). Consecuencia: ciclo de vida de órdenes y su historial bajo un mismo propietario.
- [ ] B. Separar Clientes o Historial en otro servicio. Consecuencia: más contratos y reglas de integridad entre dominios.
- [ ] C. Aplazar. Consecuencia: relaciones del esquema bloqueadas.

## D09 — Recepción de Vehículos y Metadatos de Firmas
- [ ] A. GOS-Reception (RECOMENDADA). Consecuencia: recepción y metadata quedan separadas de órdenes.
- [ ] B. GOS-Orders. Consecuencia: reduce llamadas en algunos flujos, pero mezcla recepción y gestión de órdenes.
- [ ] C. Aplazar. Consecuencia: contrato de recepción pendiente.

## D10 — Archivos, Fotos, PDF, Firmas y Backup storage
- [ ] A. GOS-Files (RECOMENDADA). Consecuencia: Reception conserva metadata y Files los binarios.
- [ ] B. Cada servicio almacena sus archivos. Consecuencia: autonomía, pero exige estándar compartido de referencias, permisos y backup.
- [ ] C. Aplazar. Consecuencia: contrato de almacenamiento sin cerrar.

## D11 — Estadísticas, Rendimiento y Reportes de Horas Extras
- [ ] A. GOS-Reports (RECOMENDADA). Consecuencia: un propietario de recursos analíticos.
- [ ] B. Cada servicio administra sus reportes. Consecuencia: independencia, pero exige consolidar datos y métricas.
- [ ] C. Aplazar. Consecuencia: propiedad analítica pendiente.

## D12 — Inicialización de bases de datos
- [ ] A. Cada servicio inicializa solo sus tablas (RECOMENDADA). Consecuencia: respeta ownership y evita escrituras cruzadas.
- [ ] B. Inicializador central multi-owner. Consecuencia: arranque más simple, pero mantiene acceso cruzado.
- [ ] C. Aplazar. Consecuencia: diseño de bootstrap bloqueado.

## D13 — Recepción y actualización de órdenes
- [ ] A. Reception envía comandos a Orders (RECOMENDADA). Consecuencia: Reception no escribe directamente tablas de Orders.
- [ ] B. Reception escribe tablas de Orders. Consecuencia: menos llamadas, pero rompe aislamiento de propiedad.
- [ ] C. Aplazar. Consecuencia: integración de recepción pendiente.

## D14 — Historial de estados
- [ ] A. Orders conserva historial (RECOMENDADA). Consecuencia: estado e historial bajo el mismo owner.
- [ ] B. Reception conserva también los cambios. Consecuencia: posible duplicación/fuentes divergentes.
- [ ] C. Aplazar. Consecuencia: integridad del historial sin resolver.

## D15 — Almacenamiento de firmas
- [ ] A. Reception gestiona metadata; Files almacena binarios (RECOMENDADA). Consecuencia: separación de metadatos y archivo físico.
- [ ] B. Reception almacena también binarios. Consecuencia: simplifica el flujo, pero mezcla almacenamiento y recepción.
- [ ] C. Aplazar. Consecuencia: contrato de firmas pendiente.

## D16 — Backup y restauración
- [ ] A. Cada owner exporta; Files coordina almacenamiento (RECOMENDADA). Consecuencia: cada servicio controla sus datos y el backup verifica componentes recibidos.
- [ ] B. Un servicio central lee todas las tablas. Consecuencia: coordinación sencilla, pero acceso cruzado y dependencia entre owners.
- [ ] C. Aplazar. Consecuencia: backup/restore no aprobados.

## D17 — Configuración Drive
- [ ] A. Configuración local en GOS-Files (RECOMENDADA). Consecuencia: Files no consulta configuración global en cada operación.
- [ ] B. Configuración central en GOS-Admin. Consecuencia: centralización, pero dependencia de Admin.
- [ ] C. Aplazar. Consecuencia: configuración Files pendiente.

## D18 — Composición de historial y portal
- [ ] A. Orders solicita proyecciones a Reception/Files (RECOMENDADA). Consecuencia: vista unificada sin apropiarse de sus tablas.
- [ ] B. Orders copia los datos. Consecuencia: lecturas simples, pero duplicación y sincronización.
- [ ] C. Aplazar. Consecuencia: vistas compuestas pendientes.

## D19 — Perfil durante login
- [ ] A. Auth verifica credenciales y solicita proyección mínima a Admin (RECOMENDADA). Consecuencia: Admin conserva propiedad del perfil; hay una consulta interservicio en login que debe probarse.
- [ ] B. Auth mantiene copia local del perfil. Consecuencia: menos consultas, pero duplicación y riesgo de desactualización.
- [ ] C. Aplazar. Consecuencia: contrato de login sin cerrar.

## D20 — Consulta técnica de catálogo
- [ ] A. CATALOG como adaptador externo read-only (RECOMENDADA). Consecuencia: consulta externa sin apropiarse de sus datos.
- [ ] B. Catálogo interno propio. Consecuencia: independencia, pero exige sincronización y mantenimiento.
- [ ] C. Aplazar. Consecuencia: contrato de consulta pendiente.

## D21 — Generación de token QR (F-44)
- [ ] A. Servidor genera token no predecible por orden; cliente no elige token (RECOMENDADA). Consecuencia: corrige fallback predecible y reduce manipulación.
- [ ] B. Aceptar token del cliente. Consecuencia: riesgo de token débil/manipulado; exige controles adicionales y no satisface la propuesta F-44 por sí sola.
- [ ] C. Mantener actual. Consecuencia: H-166-01 permanece abierto; F-44 no puede aprobarse.

## D22 — Alcance portal QR
- [ ] A. Capacidad limitada a una orden y campos autorizados (RECOMENDADA). Consecuencia: no es sesión de usuario ni habilita otras órdenes.
- [ ] B. Token multiorden. Consecuencia: mayor alcance y necesidad de rediseñar autorización/privacidad.
- [ ] C. Aplazar. Consecuencia: BETA-GOS-006 bloqueada.

## D23 — Users externo: decisión supersedida

**Estado: REVOCADA / NO APLICABLE.** La respuesta inicial seleccionó A, pero el usuario aclaró el 2026-12-03 que GOS debe tener su propio servicio de usuarios y que de GPSpedia solo se utilizará CATALOG. No se autoriza inspección, conexión, exportación, copia, importación, sincronización, modificación ni migración de Users externo. GOS creará usuarios propios mediante GOS-Admin (perfiles) y GOS-Auth (credenciales).

## D24 — Alcance general de aprobación
- [ ] A. Aprobar las propuestas A de D01-D22. Consecuencia: habilita actualización documental de matriz/arquitectura/contratos dentro de ese alcance; NO autoriza migración, acceso real, despliegue ni escrituras productivas.
- [ ] B. Aprobar solo las decisiones seleccionadas individualmente. Consecuencia: solo las dependencias de decisiones aprobadas avanzan.
- [ ] C. No aprobar por ahora. Consecuencia: se mantienen propuestas pendientes y se continúa con tareas independientes.

## Observaciones / alternativas del usuario

Escribe aquí cambios, condiciones o alternativas por ID. Una opción no contemplada se registra como REQUIERE ACLARACIÓN hasta evaluar sus consecuencias.

## Registro de respuesta (completar por el agente)
- Fecha de respuesta:
- Decisiones recibidas:
- Decisiones aprobadas y alcance:
- Decisiones rechazadas/aplazadas:
- Aclaraciones pendientes:
- Autorizaciones sensibles separadas:
- Tareas habilitadas:
- Tareas que permanecen bloqueadas:
- Commit de registro:


## Registro de respuesta del usuario — 2026-12-03

**Respuesta recibida:** «a todas selecciono la respuesta que recomiendas».

**Interpretación inequívoca:** el usuario selecciona la opción A en todas las decisiones D01-D24. La selección se registra como aprobación expresa de las propuestas A enumeradas en el formulario, no como autorización ilimitada.

- D01-D11: APROBADAS — ownership propuesto para los ocho servicios según DATA-167.
- D12-D20: APROBADAS — límites interservicio, bootstrap por propietario, comandos Reception→Orders, separación metadata/binarios, backup por exports de owners, configuración local Files y contratos Auth/Admin/Orders/CATALOG.
- D21-D22: APROBADAS — F-44: token QR aleatorio/no predecible generado por servidor y limitado a una orden/campos autorizados. H-166-01 sigue pendiente de corrección y pruebas.
- D23: APROBADA CON ALCANCE LIMITADO — inspección restringida de Users externo exclusivamente read-only para estudiar estructura. No autoriza exportar, copiar, modificar, migrar, escribir ni borrar datos. La ejecución de cualquier acceso real queda condicionada a disponer de entorno y conexión restringidos verificables; no se accedió a datos en este registro.
- D24: APROBADA — propuestas A de D01-D22, habilitando actualización documental y avance de diseño dentro de ese alcance. No libera Gate 0/F-33/Beta ni autoriza despliegues, escrituras productivas, migración ni operaciones destructivas.

**Responsable:** usuario del proyecto, mediante respuesta explícita en esta conversación. **Fecha:** 2026-12-03.

**Siguiente actividad habilitada:** reabrir DATA-169 para resolver con evidencia las cardinalidades, IDs, PK/UK/FK, tipos, nullability, defaults e idempotencia pendientes. La aprobación de ownership no predetermina esas decisiones de esquema; cada decisión que no tenga evidencia suficiente se mantendrá pendiente y se presentará al usuario.


## Addendum de alcance posterior (2026-12-03)
La selección inicial D23=A queda expresamente revocada/supersedida. La única integración externa de GOS será GPSpedia/CATALOG read-only. Usuarios, perfiles y credenciales serán propios de GOS mediante GOS-Admin y GOS-Auth. No acceder a Users externo ni migrar cuentas. D01-D22 y D24 conservan su aprobación en el alcance ya registrado.


## Addendum de alcance — D23 revocada (2026-12-03)
La selección inicial D23=A queda REVOCADA/SUPERSEDIDA por instrucción posterior del usuario. No se autoriza inspección, conexión, consulta, exportación, copia, importación, sincronización, modificación, borrado ni migración de Users GPSpedia. GOS tendrá Usuarios propios en GOS-Admin y Credenciales propias en GOS-Auth, con persistencia GOS. La única integración externa es CATALOG read-only. D01-D22 y D24 conservan su aprobación en el alcance previamente registrado.


## DIRECTIVA VIGENTE — IDENTIDAD PROPIA GOS; USERS GPSpedia EXCLUIDO (2026-12-03)
El usuario aclaró: «el servicio de user externo ya no debe estar, la plataforma debe de tener su propio servicio de users, lo unico que debe de utilizar de gpspedia es el catalogo».
GOS tendrá su propio subsistema con persistencia GOS: GOS-Admin administra Usuarios, perfiles, roles, permisos y sectores; GOS-Auth administra Credenciales y autenticación. No se crea un noveno deployment GOS-Users por inferencia. La única integración externa permitida es GPSpedia/CATALOG read-only; quedan excluidos AUTH, USERS, WRITE, FEEDBACK y la hoja Users.
La selección inicial D23=A para inspección read-only queda REVOCADA/SUPERSEDIDA. Prohibido conectar, inspeccionar, consultar, exportar, copiar, importar, sincronizar, modificar, borrar o migrar Users de GPSpedia. Las cuentas se crearán nativamente en GOS, sin migración.
H-101/GOS-RV-045 sigue abierto como deuda de código: retirar dependencias externas y sustituirlas por contratos GOS-Admin/GOS-Auth, incluyendo consumidores indirectos como lockSlot y reportes. No tocar GPSpedia ni datos reales; probar con fixtures sintéticos. No cerrar hasta demostrar cero dependencias externas.

 
## D25 — Cardinalidad Usuario-Sector (DATA-169)

**Estado: PENDIENTE DE DECISIÓN.** D01-D24 no resolvieron esta cardinalidad. La auditoría DATA-169 encontró que el perfil frontend consume un solo campo Sector y los handlers devuelven la primera relación activa; también encontró duplicados posibles, por lo que el comportamiento actual no constituye una constraint válida.

- [ ] **A. Un solo sector activo por usuario (RECOMENDADA).** Consecuencia: coincide con el perfil actual y simplifica reservas/reportes. Se permite conservar relaciones históricas inactivas; cada usuario puede tener como máximo una relación Activa.
- [ ] **B. Varios sectores activos por usuario.** Consecuencia: requiere sector principal/contexto activo y adaptar perfil, reservas, filtros, reportes y consumidores que hoy esperan un único Sector.
- [ ] **C. Aplazar.** Consecuencia: no se aprueba cardinalidad ni constraints; DATA-169 queda parcialmente pendiente.

**Recomendación:** A, basada en el contrato actual de UI y handlers. No se aplica sin respuesta expresa del usuario.


## Resolución D25 — sector base y asignación temporal (2026-12-03)

**RESUELTA POR INSTRUCCIÓN DEL USUARIO**

El usuario indicó que el sistema debe permitir asignar temporalmente un técnico de una división a otra para cubrir una baja de personal.

Se descartan las alternativas anteriores A/B/C. Se aprueba el siguiente modelo:
1. Cada usuario conserva un único sector base permanente.
2. GOS-Admin permite asignar temporalmente al técnico a otro sector con fecha de inicio, fecha de finalización y motivo operativo.
3. Mientras la asignación temporal esté vigente, el sector efectivo es el sector destino temporal.
4. Al vencer o cerrar anticipadamente la asignación, el sector efectivo vuelve al sector base automáticamente, sin alterar el registro permanente.
5. Se conserva historial y se permiten asignaciones futuras. No se permiten períodos superpuestos para el mismo usuario ni más de una asignación temporal efectiva simultánea.
6. Se puede cerrar anticipadamente, registrando fecha/hora y motivo.
7. Si falta sector base o existe conflicto, se informa; no se aplica fallback silencioso.
8. La UI conserva el campo Sector como proyección del sector efectivo y presenta también el sector base y el período temporal.

**Owner:** GOS-Admin. **Estado:** decisión funcional aprobada; diseño técnico y pruebas siguen pendientes. No autoriza despliegue ni cambios en datos reales.


---

## D26 — Identidad canónica para técnicos y asignaciones temporales D25 (2026-12-07)

**Estado: APROBADA — opción A, con precisión expresa del usuario.**

**Respuesta del usuario:** todos los técnicos deben tener una cuenta de usuario GOS y esa cuenta debe tener el rol `Tecnico`.

**Contrato aprobado:**
1. Relación obligatoria 1:1 entre el perfil `Tecnicos` y la cuenta GOS: cada técnico tiene exactamente una cuenta y cada cuenta con rol `Tecnico` corresponde a un único perfil técnico.
2. `TecnicoID` es la identidad canónica del técnico en los procesos operativos.
3. `UsuarioID` es obligatorio y único en `Tecnicos`; referencia la cuenta GOS correspondiente mediante FK.
4. Toda cuenta vinculada a un técnico debe tener asignado el rol `Tecnico`. El rol se gestiona mediante el modelo nativo de roles/permisos GOS, no mediante comparaciones de nombre dispersas en el código.
5. Las asignaciones temporales D25 pertenecen al técnico operativo y deben referenciar `TecnicoID` como FK. No deben utilizar `UsuarioID` como identidad de la asignación.
6. Alta, modificación y baja lógica de la cuenta y el perfil técnico deben mantener la relación obligatoria consistente; no se permite dejar técnicos operativos sin cuenta GOS ni cuentas con rol `Tecnico` sin perfil técnico.

**Precisión que prevalece sobre el texto original de la opción A:** aunque la opción A contemplaba que las asignaciones temporales pudieran relacionarse por `UsuarioID`, el usuario especificó expresamente que deben utilizar `TecnicoID`. Esta precisión forma parte de la aprobación.

**Consecuencias y validaciones requeridas antes de materializar el esquema:**
- Definir PK, FK, UNIQUE, NOT NULL, tipos, estados y reglas de baja lógica en DATA-169/SchemaRegistry.
- Definir el flujo transaccional/idempotente de alta de cuenta GOS y perfil técnico, con compensación o recuperación ante fallo parcial entre owners GOS-Admin y GOS-Auth.
- Validar que el rol `Tecnico` exista como catálogo configurable GOS y que la asignación sea por RoleID; no hardcodear nombres/IDs en consumidores.
- Migrar referencias operativas textuales hacia `TecnicoID` con mapeo verificable y sin inferencias por nombre.
- Revisar que ningún técnico existente quede huérfano y que no haya cuentas con rol `Tecnico` sin perfil asociado.
- Mantener D25: sector base y asignaciones temporales pertenecen al técnico identificado por `TecnicoID`.

**Alcance:** D26 queda resuelta como decisión de negocio. Esto no aprueba automáticamente el SchemaRegistry, DATA-170/171, Gate 0, F-33, despliegues ni Beta. DATA-169 debe incorporar los contratos y pasar revisión antes de liberar sus dependencias.
