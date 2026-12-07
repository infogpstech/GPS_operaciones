# Procedimiento Obligatorio de Desarrollo

> [!IMPORTANT]
> **Prohibido agregar cualquier contenido antes de este bloque.**
>
> Este procedimiento es de **cumplimiento obligatorio** para toda tarea de desarrollo, mantenimiento, corrección, refactorización o documentación del proyecto.
>
> Ninguna etapa podrá omitirse, alterarse, reordenarse o darse por concluida sin completar las verificaciones correspondientes.

---

# Flujo Obligatorio de Trabajo

## 1. Auditoría Inicial

Antes de modificar cualquier archivo, realizar una auditoría técnica completa del alcance de la tarea.

Como parte de esta etapa, se deberá:

* Revisar la auditoría inmediatamente anterior.
* Verificar que **todas las solicitudes registradas previamente en `Instrucciones.txt` y `Auditoria.txt` hayan sido implementadas correctamente**.
* Registrar en `Instrucciones.txt` una nueva entrada con **las implementaciones solicitadas en el prompt**, conservando exactamente la redacción original.
* Registrar en `Auditoria.txt` los nuevos requerimientos, describiendo cómo fueron interpretados y planificados por el desarrollador.
* Auditar nuevamente todos los requerimientos pendientes o previamente registrados antes de iniciar cualquier implementación.
* No solicitar confirmación al usuario sobre el enfoque de trabajo. La tarea deberá completarse en un solo proceso.
* Finalizar el trabajo en un único **commit** siempre que sea posible. Si no lo es, registrar en `Instrucciones.txt` las tareas pendientes.

La auditoría deberá realizarse:

* Archivo por archivo.
* Línea por línea.
* Función por función.
* Bloque por bloque.

Antes de registrar cualquier hallazgo, documentar todas las solicitudes que originan la tarea.

Los registros deberán incluir, cuando corresponda:

* Nuevas implementaciones.
* Correcciones.
* Reportes de errores.
* Cambios funcionales.
* Cambios visuales.
* Cambios arquitectónicos.
* Refactorizaciones.
* Optimizaciones solicitadas.
* Actualización de documentación.

Posteriormente identificar como mínimo:

* Estado actual.
* Dependencias directas e indirectas.
* Relaciones entre módulos.
* Flujo de ejecución.
* Alcance real de la modificación.
* Riesgos potenciales.
* Posibles efectos colaterales.
* Código relacionado que pueda verse afectado.

> [!WARNING]
> Durante esta etapa está **prohibido modificar código**.

---

## 2. Registro de Hallazgos

Documentar todos los hallazgos antes de iniciar cualquier implementación.

Cada registro deberá incluir:

* Descripción objetiva.
* Archivo involucrado.
* Línea o bloque afectado.
* Dependencias identificadas.
* Funciones relacionadas.
* Alcance estimado.
* Riesgos detectados.

No eliminar registros previos.

---

## 3. Conversión de Hallazgos en Tareas

Cada hallazgo deberá convertirse en una tarea técnica.

Cada tarea deberá definir:

* Objetivo.
* Alcance.
* Restricciones.
* Componentes afectados.
* Resultado esperado.

No se implementarán cambios que no hayan sido documentados previamente.

---

## 4. Hallazgos Fuera del Alcance

Si durante la auditoría se detectan problemas ajenos a la solicitud:

* Corregirlos únicamente cuando representen un riesgo mínimo y no modifiquen el alcance.
* En cualquier otro caso, registrarlos como tareas independientes.

No ampliar el alcance original sin autorización.

---

## 5. Respaldo Obligatorio

Antes de editar cualquier archivo, generar un respaldo íntegro.

El respaldo deberá conservar:

* Contenido.
* Estructura.
* Estado original.

Su finalidad será facilitar la comparación y una posible reversión.

---

## 6. Implementación

La implementación deberá limitarse al alcance documentado.

Está prohibido:

* Modificar código no relacionado.
* Reestructurar componentes sin justificación.
* Alterar estilos ajenos.
* Introducir optimizaciones no solicitadas.
* Modificar flujos existentes sin necesidad técnica.

Cada cambio deberá estar respaldado por una tarea previamente documentada.

---

## 7. Comparación con el Respaldo

Al finalizar la implementación, comparar manualmente los archivos modificados con el respaldo.

Verificar:

* Líneas agregadas.
* Líneas eliminadas.
* Líneas modificadas.
* Bloques reemplazados.

Cada diferencia deberá justificarse.

Si se detectan cambios fuera del alcance:

* Revertirlos.
* Repetir la comparación hasta eliminarlos.

Las herramientas automáticas no sustituyen esta revisión.

---

## 8. Verificación Funcional

Comprobar el funcionamiento de:

* La funcionalidad implementada.
* Los flujos relacionados.
* Dependencias directas.
* Dependencias indirectas.
* Compatibilidad con el resto del sistema.

Siempre que sea posible, utilizar entornos de prueba o mecanismos de *mocking* para evitar afectar información real.

---

## 9. Revisión de Integridad

Antes de finalizar la tarea verificar que:

* No existan regresiones.
* No existan efectos colaterales.
* No existan inconsistencias lógicas.
* No se hayan roto dependencias.
* Se conserve la arquitectura del proyecto.

---

## 10. Code Review Obligatorio

Toda modificación deberá pasar por un **Code Review**.

El informe deberá revisarse completamente antes de continuar.

Ninguna observación podrá omitirse.

---

# Tratamiento del Code Review

## Observaciones sin cambios requeridos

Las recomendaciones o sugerencias podrán evaluarse sin reiniciar el procedimiento.

---

## Observaciones que requieren modificaciones

Si el Code Review detecta:

* Errores.
* Riesgos.
* Defectos.
* Regresiones.
* Observaciones bloqueantes.
* Problemas de integración.
* *Merge Assessment* desfavorable.
* *Flaws* que requieran modificaciones.

Se deberá reiniciar el procedimiento completo desde la **Auditoría Inicial**.

No se permiten correcciones parciales.

---

## Solicitudes de Reversión

### Cambios pertenecientes a trabajos anteriores

Si la reversión afecta:

* Commits anteriores.
* Tareas previamente aprobadas.
* Funcionalidades fuera del alcance.

La solicitud deberá documentarse e ignorarse.

### Cambios realizados durante la tarea actual

Si los cambios no forman parte del alcance aprobado:

* Revertirlos.
* Documentar el motivo.
* Repetir el procedimiento de verificación.

---

## Repetición del Ciclo

Después de cualquier corrección derivada del Code Review deberá repetirse:

1. Auditoría.
2. Registro de hallazgos.
3. Conversión en tareas.
4. Respaldo.
5. Implementación.
6. Comparación.
7. Verificación funcional.
8. Revisión de integridad.
9. Code Review.

El proceso concluirá únicamente cuando el Code Review no requiera nuevas modificaciones.

---

## Limpieza del Repositorio

Antes de finalizar el trabajo eliminar todos los archivos temporales generados durante el desarrollo, incluyendo:

* Respaldos.
* Scripts temporales.
* Capturas.
* Archivos de prueba.
* Recursos temporales.
* Evidencias utilizadas únicamente durante el desarrollo.

El repositorio no deberá contener archivos temporales.

---

## Organización del Proyecto

Toda implementación deberá respetar la arquitectura existente.

Los módulos, componentes y funciones deberán mantenerse organizados por responsabilidad, favoreciendo:

* Modularidad.
* Bajo acoplamiento.
* Alta cohesión.
* Reutilización.
* Escalabilidad.
* Mantenibilidad.

---

# Principios Generales

Durante todo el proceso deberán cumplirse las siguientes reglas:

* No asumir el comportamiento del código.
* No asumir dependencias.
* No asumir el impacto de una modificación.
* Verificar antes de modificar.
* Documentar antes de implementar.
* Justificar cada cambio realizado.
* Mantener el menor impacto posible sobre el sistema.
* No confundir los archivos backup .bkp con los archivos oficiales.
---


## Restricción de exposición de identificadores y enlaces de recursos externos

Está prohibido registrar, copiar o exponer en archivos de documentación, reglas, auditorías, tareas, checkpoints, changelogs, planes, README, ejemplos o cualquier documento del repositorio los enlaces directos o identificadores de hojas de cálculo y carpetas de Google Drive. Esta prohibición también aplica a documentos normativos y registros de tareas.

Los enlaces e identificadores deberán residir exclusivamente en los archivos de código, configuración o servicios que los requieran para operar. No se incluirán en documentación, evidencias textuales ni ejemplos. Antes de cerrar una tarea, revisar y sanear cualquier referencia documental existente. No eliminar ni alterar identificadores en código operativo durante este saneamiento.



## Procedimiento obligatorio de decisiones y aprobaciones del usuario

Este procedimiento evita que el agente quede detenido ante decisiones que corresponden al usuario y permite resolverlas de forma explícita, trazable y por partes. Se aplica a decisiones de arquitectura, ownership, alcance, seguridad, privacidad, migración, acceso a datos, operaciones irreversibles y cualquier otro punto que requiera autorización del usuario.

### 1. Identificar y clasificar la decisión
- Durante la auditoría y antes de implementar, identificar cada decisión pendiente, su motivo, evidencia, dependencias y qué actividad bloquea.
- Distinguir entre: (a) decisión técnica que el agente puede resolver con evidencia dentro del alcance autorizado; (b) decisión de producto/negocio que corresponde al usuario; (c) autorización explícita para acceder, exportar, modificar, migrar o eliminar datos o sistemas reales.
- No convertir una preferencia del agente ni una recomendación técnica en una decisión ya aprobada.

### 2. Preparar el formulario de decisión
Para cada decisión del usuario, presentar:
- ID estable y título concreto de la decisión.
- Contexto breve y por qué se necesita resolver ahora.
- Evidencia y restricciones aplicables, con referencia al expediente correspondiente.
- Opciones distinguibles (A/B/C u otras), sin opciones engañosas ni alternativas incompatibles presentadas como equivalentes.
- Consecuencias de cada opción: impacto funcional/arquitectónico, propiedad de datos, seguridad/privacidad, compatibilidad, costo/operación, riesgos, reversibilidad y tareas habilitadas o bloqueadas, según corresponda.
- Recomendación del agente y justificación basada en evidencia. La recomendación no se marca como seleccionada ni se interpreta como aprobación.
- Opción explícita «Aplazar / mantener sin decisión», indicando qué queda bloqueado.
- Indicar si la selección es única o múltiple. Usar selección única para alternativas excluyentes; selección múltiple solo para condiciones que puedan coexistir.
- Permitir observaciones y una alternativa propuesta por el usuario. Si ninguna opción representa la decisión deseada, no forzar una selección: registrar «requiere alternativa» y evaluar sus consecuencias.

### 3. Solicitar y registrar la respuesta
- Agrupar en un solo formulario las decisiones independientes que puedan resolverse juntas. Numerar cada decisión y permitir que el usuario responda solo algunas; las no respondidas quedan pendientes.
- Aceptar respuestas concisas por ID (por ejemplo: D01=A, D02=C) siempre que el alcance sea inequívoco. Si hay ambigüedad material, preguntar únicamente por la aclaración necesaria.
- Registrar la opción elegida, texto/observaciones del usuario, fecha, alcance aprobado, decisiones aplazadas/rechazadas y responsable de la aprobación.
- No inferir consentimiento por silencio, ausencia de objeciones, selección de una recomendación por parte del agente ni aprobación de otra decisión relacionada.
- Una aprobación general solo cubre las decisiones enumeradas expresamente. La aprobación de arquitectura/documentación no autoriza automáticamente acceso a datos reales, exportación, migración, despliegue, borrado ni cambios destructivos.
- Las autorizaciones sensibles (acceso a datos externos, migración, escrituras en producción, operaciones irreversibles) deben separarse y describir entorno, datos, alcance, límites, respaldo, rollback y condiciones previas. Si faltan estos detalles, pedir autorización específica antes de ejecutar.

### 4. Continuar sin bloquear todo el trabajo
- Una decisión pendiente bloquea únicamente las tareas que dependan de ella. El agente debe continuar con auditorías, documentación, pruebas sintéticas, análisis y otras tareas independientes que estén autorizadas.
- No repetir ni reiniciar tareas ya completadas por el mero hecho de que exista una aprobación pendiente.
- Mantener en el registro una matriz de decisión → dependencias → tareas habilitadas/bloqueadas.
- Si una actividad independiente puede avanzar sin prejuzgar la decisión, ejecutarla y documentarla. Si todas las tareas restantes dependen de la decisión, dejar el estado bloqueado con el formulario concreto y el siguiente paso habilitante; no fabricar trabajo ni modificar componentes para sortear el bloqueo.

### 5. Aplicar y verificar la decisión
- Tras recibir la respuesta, contrastarla con las restricciones normativas, dependencias y evidencia. Si contradice una norma obligatoria o introduce un riesgo no explicado, detener solo la parte afectada, explicar el conflicto y presentar alternativas compatibles; no ejecutar la opción inválida.
- Actualizar el expediente de decisiones, matriz de propiedad, arquitectura, SchemaRegistry, tareas, auditoría, changelog, contexto personal y checkpoint que correspondan. Conservar las decisiones previas y su historial; no sobrescribir silenciosamente.
- Convertir cada decisión aprobada en requisitos, tareas y criterios de aceptación antes de implementar.
- Verificar que los cambios se limitan al alcance aprobado y que las pruebas cubren las consecuencias identificadas.
- Si nueva evidencia cambia materialmente las consecuencias, detener la implementación afectada y solicitar una nueva decisión informada.

### 6. Estados obligatorios
Usar estados inequívocos: PENDIENTE DE DECISIÓN, APROBADA (con alcance), RECHAZADA, APLAZADA, REQUIERE ACLARACIÓN, BLOQUEADA POR NORMA y APLICADA/VERIFICADA. No usar «aprobado» para una propuesta no contestada ni cerrar Gate 0/F-33/Beta por aprobar solo una parte.

### 7. Aplicación a GOS-DATA-167 / F-33
- Las decisiones de ownership y límites entre servicios de las secciones 3 y 4 del paquete DATA-167 se presentan por separado y pueden aprobarse parcialmente.
- La arquitectura ya establecida de ocho servicios y el ServiceRouter central no se reabren salvo que el usuario solicite expresamente revisar esa decisión.
- La aprobación de ownership/contratos permite actualizar documentos y avanzar en el diseño condicionado; no libera por sí sola Gate 0, F-33, Beta ni autoriza despliegues.
- GOS debe tener su propio subsistema de usuarios: GOS-Admin administra perfiles/roles/permisos/sectores y GOS-Auth administra credenciales. No depender de AUTH/USERS/WRITE/FEEDBACK ni de la hoja Users de GPSpedia. La única integración externa permitida es CATALOG read-only. Queda prohibido inspeccionar, exportar, copiar, importar, sincronizar, modificar o migrar Users externo. Consultar la aclaración normativa del 2026-12-03.
- Las decisiones de cardinalidad, IDs, PK/UK/FK, tipos, nullability, defaults, idempotencia y retención de DATA-169 deben presentarse con evidencia propia; no se completan automáticamente por aprobar ownership.

# Regla Final

> **Si no se audita, no se modifica.**
>
> **Si no se documenta, no existe.**
>
> **Si no se verifica, no se considera terminado.**

El incumplimiento de cualquiera de estas etapas invalida el proceso de desarrollo.


# Requisitos funcionales adicionales — Benchmark FSM (2026-11-30)

Los requisitos F-34 a F-44 del documento investigacion_referencias_FSM_2026-11-30.md forman parte del alcance técnico aprobado para GOS y deberán incorporarse al plan de desarrollo. Son requisitos pendientes, no implementaciones existentes.

- F-34: consola visual de despacho por estados, calendario, filtros, acciones autorizadas, actualización incremental y aislamiento sectorial.
- F-35: capacidad, turnos, descansos, ausencias, habilidades y asignación explicable; nunca asignar personal no elegible.
- F-36: timeline inmutable de órdenes con actor, fecha del servidor y eventos compensatorios.
- F-37: checklists versionados por servicio/etapa, evidencia y bloqueo de cierre ante requisitos obligatorios faltantes.
- F-38: historial de vehículo, cliente, orden, dispositivo/serial, técnico e incidencias con relaciones estables.
- F-39: medición separada de traslado, espera, ejecución y pausas; recomendaciones no modifican configuración sin aprobación.
- F-40: ubicación contextual, permiso visible, precisión/antigüedad y distancia en metros; geocerca auxiliar, sin seguimiento permanente ni bloqueo por GPS no disponible.
- F-41: alertas internas con prioridad, deduplicación, agrupación y caducidad; canales externos opcionales.
- F-42: trazabilidad de materiales y dispositivos por orden; inventario formal requiere fuente y responsable definidos.
- F-43: ciclo de vida seguro de cámara/QR y OCR asistido, asíncrono, medido y siempre sujeto a confirmación humana.
- F-44: portal QR con acceso no predecible y limitado a una orden, protección contra enumeración/manipulación y privacidad por campos autorizados.

Las incidencias públicas usadas como evidencia son casos individuales y deberán convertirse en escenarios de prueba, no extrapolarse como fallos generales. No se admitirán dependencias críticas de servicios pagos/cuotas gratuitas, seguimiento permanente ni OCR autoritativo. Cada tarea deberá cumplir el procedimiento de auditoría, registro, respaldo, comparación, pruebas, integridad y Code Review establecido en este documento.


## Norma de experiencia del técnico y diario de campo (2026-11-30)
GOS debe ser una herramienta de apoyo y coordinación para técnicos instaladores GPS, no un supervisor digital que genere presión o estrés innecesario. Se evitarán seguimiento permanente, alertas excesivas/repetitivas, cronómetros punitivos, rankings simplistas y formularios que interrumpan el trabajo. Esto no elimina la responsabilidad: se conservarán procedimientos críticos, calidad, seguridad, evidencia razonable y trazabilidad, con excepciones justificadas y registro neutral. Las métricas deben servir para mejorar planificación, capacitación, capacidad y procesos; no para sancionar automáticamente ni comparar técnicos sin contexto. Deben distinguirse demoras atribuibles al proceso, cliente, vehículo, repuestos, tráfico, diagnóstico y conectividad.

### Diario obligatorio de experiencias del técnico
Mantener `diario_tecnico_instalador.md` en la raíz del repositorio. Cada vez que el usuario comparta en esta conversación una experiencia personal relacionada con su trabajo como técnico instalador GPS, registrarla en el diario como una entrada resumida y organizada, sin copiar palabra por palabra. Preservar fecha si se conoce, contexto, tipo de trabajo, evento, dificultad, resolución, impacto, aprendizaje y oportunidad de mejora. No inventar detalles; separar observación de hipótesis; omitir o anonimizar datos personales, clientes, placas, VIN, teléfonos, direcciones y seriales salvo necesidad justificada y autorización. Cada entrada debe evaluarse como posible mejora/requisito y relacionarse con módulos existentes; un caso aislado no se convierte automáticamente en regla universal. El diario es para mejorar la plataforma y la experiencia del técnico, no un expediente disciplinario.

### Investigación y ejecución de mejoras
Los hallazgos de F-34..F-44 y del diario deben convertirse en requisitos, tareas, pruebas de aceptación y fases del plan de implementación. Se debe auditar qué existe y reutilizar OI/OT, agenda, sectores, turnos, rotación, ausencias, recepción, historial, dashboard y PWA. No crear sistemas paralelos ni duplicar fuentes de verdad. F-33 sigue siendo prerrequisito para cambios de esquema; F-34 es prioridad funcional aprobada una vez resueltos los cimientos.


## Investigación técnica obligatoria por cada implementación

Antes de implementar cada tarea que agregue, sustituya o modifique una función, herramienta, librería, API, servicio, integración o componente relevante, se deberá realizar y documentar una investigación específica para esa tarea. La investigación general o el benchmark de otra tarea no la sustituye; podrá reutilizarse únicamente la evidencia que siga siendo aplicable, verificándola y fechándola.

La investigación deberá cubrir, según corresponda:
- Necesidad, problema, usuarios, alcance, restricciones y estado actual de GOS.
- Auditoría de módulos, funciones, datos, consumidores y dependencias existentes; identificar qué se reutiliza y qué no debe duplicarse.
- Comportamiento esperado y flujo completo: entradas, salidas, estados, permisos, excepciones, errores, reintentos y recuperación.
- Requisitos funcionales y técnicos verificables: arquitectura, contratos, modelo de datos, integridad, concurrencia, idempotencia, seguridad, privacidad, rendimiento, accesibilidad, responsive, compatibilidad móvil, conectividad limitada/offline, observabilidad, configuración y migraciones cuando apliquen.
- Investigación de la herramienta/tecnología concreta: documentación oficial, versión, licencia, mantenimiento, compatibilidad, seguridad, privacidad, costos, cuotas, límites, dependencias externas, rendimiento móvil, despliegue, continuidad y alternativas. Justificar si se adopta, adapta, usa solo como referencia, desarrolla internamente o descarta.
- Comparación con plataformas de referencia: cómo resuelven el mismo problema, qué patrón puede adaptarse, limitaciones y qué no conviene copiar. Citar fuentes y fechas; diferenciar documentación del proveedor, pruebas propias, opiniones y casos individuales. No inventar capacidades ni convertir reportes aislados en estadísticas.
- Retos técnicos, casos límite, riesgos, mitigaciones, diseño propuesto para GOS y justificación de decisiones.
- Plan de pruebas y criterios de aceptación medibles, incluyendo regresiones de los flujos relacionados y evidencia reproducible.

Cada investigación se registrará en un documento propio de la tarea o en una sección inequívocamente identificada dentro del expediente técnico correspondiente. Se utilizará plantilla_investigacion_implementacion.md como guía. Los hallazgos deberán convertirse en requisitos y tareas antes de modificar código. La implementación deberá seguir el diseño aprobado por la evidencia y registrar cualquier desviación.

La investigación es una puerta de entrada obligatoria, no un trámite: si faltan datos críticos, compatibilidad, evaluación de seguridad/licencia, decisión arquitectónica o criterios de aceptación, la tarea queda BLOQUEADA o la decisión se justifica como pendiente; no se inventarán respuestas para avanzar. Esta regla se suma al flujo de auditoría, respaldo, implementación, comparación, pruebas, integridad y Code Review ya establecido.


## Requisito obligatorio de esquema uniforme, encabezados, IDs y relaciones (F-33)
Toda hoja/pestaña que GOS cree o administre deberá declararse en el esquema y contar con una estructura uniforme definida antes de inicializarla:
- Encabezados completos, normalizados y consistentes: nombres canónicos, sin celdas de encabezado vacías ni duplicados; reglas de normalización documentadas y compatibles con los consumidores existentes.
- Encabezados estilizados de forma profesional y uniforme: formato visual consistente (tipografía, color, contraste, alineación y énfasis), aplicado automáticamente al crear la hoja y recuperable al volver a ejecutar FindOrCreate.
- Filtros habilitados sobre el rango de datos/encabezados correspondiente, sin crear filtros duplicados ni interferir con filtros o vistas existentes.
- Columna ID propia en cada hoja, con nombre canónico y formato/estrategia de generación estandarizados. El ID será único, estable y no dependerá del número físico de fila; no se reutilizará ni cambiará al ordenar registros. El formato concreto (prefijo, UUID o secuencia controlada) se definirá en el diseño F-33 y se documentará centralmente antes de implementarlo.
- Relaciones entre tablas declaradas explícitamente: identificar tabla/campo origen, tabla/campo destino, cardinalidad, obligatoriedad, reglas de integridad y comportamiento ante registros inexistentes. Usar IDs estables como referencias; evitar relaciones basadas en nombres visibles o posiciones de fila. Incorporar validaciones y pruebas para referencias huérfanas, duplicados y consistencia. Las tablas genuinamente independientes deberán documentar por qué no requieren relación.

FindOrCreate/SchemaInitializer debe crear y mantener estas características desde un Spreadsheet vacío, de manera idempotente. La inicialización no debe limitarse a crear pestañas: debe aplicar encabezados, estilos, filtros, IDs y preparar/validar relaciones. Los cambios posteriores deben ser seguros, declarativos y versionados, sin reordenamientos destructivos. Cada entidad/tabla deberá tener su definición de esquema y sus relaciones en un registro central, no dispersas entre handlers.

Criterios mínimos de aceptación F-33: todas las hojas declaradas tienen encabezados normalizados y estilizados, filtros configurados y columna ID conforme al estándar; todas las relaciones previstas están declaradas y validadas; ejecuciones repetidas no duplican hojas, filtros, IDs ni relaciones; las pruebas detectan encabezados duplicados, IDs duplicados y referencias huérfanas.


# Protocolo obligatorio de lectura documental al iniciar cada sesión

Antes de comenzar cualquier trabajo de implementación, corrección, mantenimiento, refactorización o cambio arquitectónico en una sesión nueva, se deberá leer la documentación de GOS en el siguiente orden. La lectura debe ser completa para los documentos base; no basta con revisar títulos, fragmentos, resúmenes, checkpoints anteriores ni resultados de búsquedas.

## Orden obligatorio de inspección

1. **`Instrucciones.md`** — leer primero y completo. Es la única fuente normativa vigente. Determina el procedimiento, restricciones, calidad, seguridad y forma de trabajo. Si hay contradicciones, prevalece este documento.
2. **`README.MD`** — leer completo. Revisar propósito, alcance, arquitectura, servicios, recursos y requisitos funcionales generales. Contrastar sus indicaciones con la normativa vigente y registrar cualquier contradicción o información posiblemente obsoleta; no aplicar instrucciones antiguas que contradigan `Instrucciones.md`.
3. **`checkpoint.md`** — leer completo. Recuperar el estado exacto, último avance, rama/commit, bloqueos, pruebas realizadas y siguiente paso. Verificarlo contra GitHub; el checkpoint no sustituye la comprobación del estado real.
4. **`plan_de_trabajo_gos.md`** — leer completo. Identificar fase, dependencias, prioridades, secuencia aprobada y criterios de salida.
5. **`tareas_pendientes.txt`** — leer completo. Identificar solicitudes abiertas, tareas pendientes, estados y dependencias; no duplicar ni omitir tareas registradas.
6. **`Auditoria.txt`** — leer completo. Revisar hallazgos, evidencia, defectos, solicitudes previas y estado de cumplimiento. No asumir que un estado declarado históricamente como cumplido sigue vigente sin verificarlo.
7. **`Instrucciones.txt`** — leer completo. Revisar el historial de solicitudes originales y comprobar cuáles siguen pendientes o requieren verificación. Conservar la trazabilidad y no descartar instrucciones previas.
8. **`arquitectura_estructura_GOS.md`** — leer completo. Revisar arquitectura, árbol, módulos, hojas, columnas, relaciones, carpetas y dependencias documentadas; cotejar los datos con el repositorio real cuando corresponda.
9. **`ChangesLogs.txt`** — leer completo o, si su tamaño impide una lectura eficiente, inspeccionar desde el último checkpoint hacia atrás hasta cubrir todos los cambios posteriores al checkpoint y cualquier cambio relacionado con la tarea. Verificar los commits directamente en GitHub.
10. **Expediente de investigación y documentos específicos de la tarea activa** — leer completos antes de implementar. Incluye investigaciones F-xx, especificaciones, diseños, auditorías especializadas, pruebas, decisiones y requisitos vinculados al módulo afectado.
11. **`plantilla_investigacion_implementacion.md`** — leer completa cuando la tarea implique una nueva implementación o modificación relevante de función, herramienta, API, servicio, librería, integración o componente; utilizarla para documentar la investigación específica.
12. **Otros documentos técnicos del alcance** — localizar e inspeccionar los documentos adicionales relacionados con los archivos, servicios, módulos, datos o integraciones que se modificarán. No limitar la lectura a la lista base si existe documentación pertinente adicional.

## Reglas de cumplimiento por sesión

- La lectura documental se realiza **en cada sesión nueva**, antes de iniciar cambios de implementación; no se considera satisfecha por haber leído los documentos en una sesión anterior.
- Registrar en el checkpoint de la sesión los documentos efectivamente leídos, su versión/commit o fecha cuando sea posible, y cualquier archivo que no exista, no esté accesible, esté incompleto o presente contradicciones.
- Verificar primero la rama de trabajo, el HEAD actual, la rama protegida y la diferencia entre ambas. No confiar únicamente en el commit anotado en un checkpoint.
- Leer el documento completo y conservar el orden anterior. Si un documento está ausente o inaccesible, registrar el bloqueo y no afirmar que fue leído. No inventar contenido ni sustituirlo silenciosamente por un resumen.
- Si la tarea es solo documental, también se aplica este protocolo antes de editar documentación.
- Después de la lectura, revisar las instrucciones y tareas anteriores, registrar la solicitud actual, auditar el alcance y realizar la investigación obligatoria antes de modificar código, siguiendo el flujo definido en este documento.
- La documentación específica del proyecto puede crecer; por eso el paso 12 obliga a buscar documentos adicionales relacionados con la tarea. No se permite asumir que la lista fija agota toda la documentación existente.

Este protocolo es una puerta de entrada obligatoria de cada sesión. No autoriza saltar la auditoría, la investigación específica, el respaldo aplicable, las pruebas ni las verificaciones posteriores.


## Aclaración normativa — almacenamiento de respaldos GOS y separación de CATALOG (2026-11-30)

La prohibición de almacenamiento en Drive se refiere exclusivamente a los recursos de consulta de GPSpedia/CATALOG y a cualquier carpeta ajena al almacenamiento oficial propio de GOS. No constituye una prohibición general de utilizar Google Drive para GOS.

GOS puede crear y conservar respaldos en su carpeta oficial de proyecto de Google Drive. Los respaldos deberán guardarse exclusivamente dentro de esa ubicación oficial (por ejemplo, en su subcarpeta dedicada `Backups`), nunca en carpetas, hojas o recursos del servicio GPSpedia/CATALOG ni en carpetas destinadas a consultas técnicas.

La integración CATALOG es exclusivamente de consulta y solo lectura. No debe utilizarse su carpeta ni sus recursos de almacenamiento para respaldos, evidencias o archivos operativos de GOS. GOS mantiene su propio Spreadsheet, carpeta raíz, servicios y configuración.

Antes de habilitar respaldos o inicializadores, el código/configuración de GOS deberá declarar explícitamente el ID oficial de la carpeta GOS y evitar overrides desconocidos de Script Properties que puedan desviar el destino. No se requiere conexión directa de ChatGPT a Google Drive/Workspace para desarrollar, revisar o probar con mocks esta lógica; la validación runtime se acredita al ejecutar el código desde Apps Script. Si la configuración de código no contiene el destino oficial conocido, el proceso debe fallar de forma segura y nunca usar CATALOG ni una ubicación alternativa. La función BackupManager está permitida cuando cumple esta separación y apunta al destino oficial GOS.

Esta aclaración reemplaza cualquier interpretación documental anterior que prohibiera de forma absoluta guardar respaldos en todo Google Drive GOS. No autoriza almacenar respaldos en Drive de GPSpedia/CATALOG.


## Regla de revalidación obligatoria de tareas antes del inicio de implementación (2026-11-30)

Al iniciar la implementación del proyecto GOS, ninguna tarea, requisito, módulo o criterio podrá considerarse cumplido únicamente porque figure como COMPLETADO, IMPLEMENTADO, CERRADO o equivalente en una matriz, auditoría, checkpoint, changelog o documento histórico.

Antes de comenzar la implementación funcional se deberá:
1. Inventariar todas las solicitudes y tareas históricas, desde las primeras hasta las más recientes, incluidas las marcadas como completadas.
2. Contrastar cada una con el código y los archivos reales de la rama de trabajo vigente, siguiendo los flujos completos y sus dependencias.
3. Ejecutar las pruebas pertinentes y revisar evidencias reproducibles. La presencia de código o de un registro histórico no demuestra por sí sola que la función opere correctamente.
4. Clasificar cada requisito como VERIFICADO Y CONFORME, PARCIAL, NO IMPLEMENTADO, DEFECTUOSO, REGRESIÓN, BLOQUEADO POR DEPENDENCIA o NO APLICA JUSTIFICADO. Los estados históricos se conservan como antecedente, pero no sustituyen el resultado de la nueva verificación.
5. Registrar hallazgos, tareas correctivas, riesgos, dependencias y criterios de aceptación en Auditoria.txt y tareas_pendientes.txt antes de modificar código.
6. Establecer una línea base de implementación en checkpoint.md, identificando el commit real de v1_work, el estado de main y las pruebas efectivamente ejecutadas.

La auditoría de revalidación es la primera tarea de la etapa de implementación y se aplica a todo el proyecto, no solamente a F-33. No se permite saltar directamente a nuevas funciones por existir tareas históricas marcadas como completadas. Después de esta revalidación, la implementación seguirá el orden de dependencias aprobado: F-33 como cimiento de datos y, posteriormente, las fases funcionales. Las tareas que superen la verificación podrán conservarse como conformes sin rehacerse; las que no la superen deberán convertirse en tareas correctivas.

No declarar pruebas ejecutadas si no se ejecutaron, ni conformidad runtime a partir de inspección estática. La falta de acceso directo a Google Drive/Workspace no impide desarrollar código Apps Script, pruebas mock ni validaciones estáticas cuando los IDs y servicios están disponibles en el proyecto; únicamente limita las afirmaciones sobre resultados ejecutados en el entorno real.


---

# Política de seguridad básica y rendimiento GOS (2026-12-01)

Esta política define el nivel de seguridad esperado para GOS. La plataforma administra información operativa y no está diseñada para custodiar información financiera crítica, secretos de Estado ni activos de alta sensibilidad. No se debe convertir su seguridad en una arquitectura desproporcionada que complique el mantenimiento o ralentice las operaciones.

## 1. Principio de simplicidad
- Aplicar seguridad básica, suficiente para el uso previsto y proporcional al tipo de información manejada.
- No diseñar una bóveda criptográfica ni incorporar mecanismos avanzados, múltiples capas de autenticación, firmas complejas, KDF costosos, validaciones repetitivas o verificaciones remotas adicionales sin una necesidad concreta y aprobada.
- No añadir llamadas de red cuyo único propósito sea repetir una comprobación de seguridad que pueda resolverse con el estado ya disponible en el frontend.
- Priorizar respuestas rápidas, baja latencia, pocas consultas y operaciones directas. La seguridad no debe introducir esperas evitables ni bloquear flujos operativos normales.
- Reutilizar mecanismos sencillos ya presentes cuando sean adecuados; cualquier mecanismo adicional deberá justificar su beneficio frente a su costo de mantenimiento y rendimiento.

## 2. Responsabilidades del frontend
- La organización de roles, privilegios, permisos, responsabilidades y visibilidad de acciones se administra en el frontend.
- El frontend determina qué opciones presenta y qué acciones habilita según el rol y los permisos cargados desde la información operativa de GOS.
- Las comprobaciones de interfaz deben ser locales siempre que sea posible; no realizar una llamada al servidor por cada cambio de pantalla, botón o comprobación de permiso.
- No duplicar en los servidores el organizador de roles ni crear endpoints de autorización, validación de sesión o validación de usuario que no hayan sido solicitados expresamente.
- Esta política acepta el modelo de confianza operativa elegido para GOS. Las restricciones visuales del frontend organizan el uso normal de la plataforma, pero no constituyen una barrera contra una persona que manipule deliberadamente el navegador o invoque directamente un endpoint. No documentar ni presentar el control de interfaz como protección criptográfica o como garantía contra un atacante.

## 3. Responsabilidades de los servidores
- Los servidores GOS funcionan como una capa ligera de comunicación con Google Sheets: reciben solicitudes del frontend, ejecutan la lectura o escritura solicitada y devuelven el resultado.
- No deben gestionar sesiones, autenticar usuarios, validar roles, recalcular privilegios ni ejecutar verificaciones de autorización en cada solicitud.
- No añadir middleware de seguridad, consultas de identidad, firmas de payload, tokens adicionales, rondas de handshake ni controles redundantes que aumenten la latencia sin una necesidad aprobada.
- Se permiten comprobaciones técnicas mínimas necesarias para que la operación de lectura/escritura sea válida y no corrompa la hoja: estructura del payload, tipos/formato imprescindibles, existencia de la hoja o rango y manejo normal de errores. Estas comprobaciones de integridad de datos no deben transformarse en un sistema de autenticación o autorización.
- Mantener los handlers simples, con pocas operaciones, respuestas directas y sin trabajo innecesario antes de acceder a Sheets.

## 4. Contraseñas y hash
- El servicio dedicado a contraseñas debe implementar únicamente la protección básica necesaria para el funcionamiento previsto.
- Un hash sencillo es el nivel solicitado para este proyecto; no añadir una bóveda de credenciales, firmas complejas, KDF deliberadamente costosos ni rondas adicionales de verificación sin una necesidad real y una aprobación expresa.
- Evitar exponer o registrar contraseñas en texto claro. No guardar contraseñas en logs, auditorías, checkpoints ni mensajes de error.
- Documentar con claridad las limitaciones del mecanismo elegido: un hash simple no equivale a una protección de alta seguridad ni evita por sí solo ataques de diccionario si se obtiene la hoja o el hash.
- No agregar llamadas de validación al servidor en cada acción de la aplicación. El flujo de contraseña se limita al momento en que la función de acceso o cambio de contraseña lo requiera.

## 5. Código de servidor y despliegue
- El código de servidor de producción se administra y resguarda fuera del repositorio público de frontend conforme al proceso de despliegue del proyecto. El repositorio no debe utilizarse como motivo para construir capas de autenticación adicionales dentro de cada handler.
- La separación y el resguardo del código de servidor no eliminan la necesidad de mantener endpoints simples y datos coherentes; tampoco deben describirse como garantía absoluta de seguridad.
- No publicar secretos, contraseñas, hashes de credenciales ni identificadores privados en documentación o registros.

## 6. Criterio de aceptación
Una implementación de seguridad para GOS se considera adecuada cuando:
1. La interfaz organiza correctamente los roles y las acciones visibles.
2. El flujo básico de contraseña utiliza hash y no expone texto claro.
3. Los servidores se limitan a comunicación con Sheets y comprobaciones técnicas mínimas de integridad.
4. No se introducen verificaciones redundantes, llamadas remotas adicionales ni esperas evitables.
5. La solución es fácil de mantener y su nivel de protección se describe honestamente, sin atribuirle resistencia frente a manipulación deliberada del cliente.

Esta política reemplaza cualquier interpretación previa que exija una capa avanzada de sesión/actor, firmas, KDF costosos, RBAC ejecutado en servidor o validaciones de identidad repetidas como prerrequisito general de GOS. Los requisitos funcionales de roles y privilegios permanecen, pero su organización corresponde al frontend según esta decisión del proyecto. La integridad estructural de Sheets y la prevención de corrupción accidental siguen siendo responsabilidades técnicas válidas y no deben confundirse con autorización de usuarios.


## Medida disuasoria de inspección del navegador — etapa final (2026-12-01)

Como tarea de la última etapa de implementación de GOS, evaluar e incorporar una medida ligera para dificultar la inspección casual de la interfaz:
- Deshabilitar la opción contextual **«Inspeccionar» / «Inspeccionar elemento»** cuando el navegador permita interceptar esa acción desde la página.
- Incorporar una detección/disuasión sencilla de la apertura de herramientas de desarrollador y, si resulta viable sin afectar el uso normal, ocultar o bloquear la interfaz de la consola mientras la aplicación esté activa.
- No bloquear el menú contextual completo: conservar copiar/pegar, selección, navegación y las demás opciones que no sean la inspección.
- No introducir bucles de detección, bloqueos de teclado/mouse indiscriminados, temporizadores agresivos, llamadas al servidor, verificaciones remotas ni dependencias pesadas. Priorizar compatibilidad móvil/escritorio, accesibilidad y rendimiento.
- Si una técnica interfiere con depuración legítima, accesibilidad o funciones normales, descartarla o limitarla; no provocar cierres, recargas repetitivas ni falsos positivos.
- Esta medida es únicamente disuasoria. El código entregado al navegador y los datos ya recibidos pueden inspeccionarse por otros medios; no garantiza impedir DevTools, impedir llamadas directas ni proteger información sensible. No usarla como control de acceso ni como justificación para exponer datos que no deban llegar al cliente.
- Implementar solo en la etapa final, después de estabilizar los flujos principales, y verificar expresamente que las demás opciones del menú contextual sigan funcionando.


## Aclaración normativa — identidad propia de GOS y exclusión de Users GPSpedia (2026-12-03)

GOS debe operar con su propio subsistema de usuarios, sin dependencia de la hoja, servicio, autenticación ni credenciales de GPSpedia. GOS-Admin administra perfiles, altas/bajas, roles, permisos, sectores y relaciones; GOS-Auth administra credenciales y operaciones básicas de contraseña. Ambos son servicios propios de GOS y persisten exclusivamente en recursos GOS. No se crea un noveno deployment GOS-Users: la capacidad queda cubierta por Admin/Auth, salvo aprobación arquitectónica posterior.

La única integración permitida con GPSpedia es CATALOG mediante GPSpedia-ReadOnly. Se excluyen AUTH, USERS, WRITE, FEEDBACK, la hoja Users y cualquier recurso de identidad de GPSpedia.

La decisión anterior D23 que autorizaba inspección read-only de Users externo queda REVOCADA/SUPERSEDIDA por instrucción posterior del usuario. No inspeccionar, conectar, exportar, copiar, importar, sincronizar, modificar ni migrar cuentas desde GPSpedia. GOS creará sus propios usuarios mediante altas nativas; no habrá corte ni importación desde Users externo.

H-101 sigue describiendo un incumplimiento del código actual, no una autorización de acceso. Su cierre requiere eliminar los call sites externos, establecer CRUD nativos GOS-Admin/GOS-Auth, resolver fuentes locales auxiliares y probar con fixtures sintéticos. No tocar GPSpedia ni sus datos. CATALOG continúa como única integración externa.


## DIRECTIVA VIGENTE — IDENTIDAD PROPIA GOS; USERS GPSpedia EXCLUIDO (2026-12-03)
El usuario aclaró: «el servicio de user externo ya no debe estar, la plataforma debe de tener su propio servicio de users, lo unico que debe de utilizar de gpspedia es el catalogo».
GOS tendrá su propio subsistema con persistencia GOS: GOS-Admin administra Usuarios, perfiles, roles, permisos y sectores; GOS-Auth administra Credenciales y autenticación. No se crea un noveno deployment GOS-Users por inferencia. La única integración externa permitida es GPSpedia/CATALOG read-only; quedan excluidos AUTH, USERS, WRITE, FEEDBACK y la hoja Users.
La selección inicial D23=A para inspección read-only queda REVOCADA/SUPERSEDIDA. Prohibido conectar, inspeccionar, consultar, exportar, copiar, importar, sincronizar, modificar, borrar o migrar Users de GPSpedia. Las cuentas se crearán nativamente en GOS, sin migración.
H-101/GOS-RV-045 sigue abierto como deuda de código: retirar dependencias externas y sustituirlas por contratos GOS-Admin/GOS-Auth, incluyendo consumidores indirectos como lockSlot y reportes. No tocar GPSpedia ni datos reales; probar con fixtures sintéticos. No cerrar hasta demostrar cero dependencias externas.


## Decisión funcional D25 — sector base y asignaciones temporales (2026-12-03)

El usuario decidió que la asignación sectorial sea configurable para cubrir ausencias o bajas de personal en una división, permitiendo trasladar temporalmente un técnico desde su división habitual a otra.

Reglas funcionales:
- Cada técnico conserva una división/sector base permanente en GOS-Admin.
- GOS-Admin puede registrar una asignación temporal del técnico a otro sector, con fecha de inicio, fecha de finalización y motivo operativo. El sujeto de la asignación es TecnicoID.
- Durante el período temporal vigente, el sector efectivo para la organización de la interfaz y la operación es el sector temporal. Al terminar o cancelar la asignación, el técnico vuelve automáticamente a su sector base; no se modifica ni pierde su asignación permanente.
- Se permite historial de asignaciones temporales y programar asignaciones futuras.
- No deben existir períodos temporales superpuestos para el mismo TecnicoID que produzcan dos sectores efectivos al mismo tiempo. Se admite como máximo una asignación temporal vigente por técnico.
- Una asignación temporal puede finalizarse anticipadamente desde GOS-Admin; la fecha/hora de cierre debe quedar registrada. El motivo es obligatorio al crearla y al cerrarla anticipadamente.
- La fecha de finalización se interpreta como inclusiva en la zona horaria operativa configurada para GOS. La regla exacta de zona horaria se documentará en el contrato técnico.
- Si el técnico no tiene sector base, o existe un conflicto/ambigüedad de asignaciones, la interfaz debe informar el problema; nunca asignar un sector predeterminado silenciosamente.
- El frontend mantiene la proyección escalar Sector como sector efectivo para compatibilidad con los flujos actuales. También debe poder mostrar el sector base y la vigencia de la asignación temporal en la gestión del técnico.
- GOS-Admin es propietario de sectores, perfiles técnicos y asignaciones; no crear un deployment adicional. Los servicios no implementan RBAC ni autorización de rol/sector por petición, conforme a la normativa general.
- Las asignaciones temporales son una capacidad operativa y no autorizan por sí mismas acceso a recursos de otros sectores fuera de la organización de interfaz vigente.

La decisión D25 queda RESUELTA con este modelo híbrido. Esta directiva reemplaza las alternativas previas de un único sector activo sin reasignación temporal o múltiples sectores activos simultáneos.


## Requisito transversal — catálogos dinámicos y roles configurables (2026-12-03)

El usuario indicó: «ninguna división debe estar jarcodiado en el código sino que deben ser configurables para poder agregar más divisiones en el futuro igualmente los nombre de los técnicos los roles todo eso no deben estar harcodeados directamente en el código verdad la asignación de roles tiene que ser configurable desde un panel administrador no confundir administrador con desarrollador».

- Ninguna división/sector operativo puede depender de listas, opciones, condiciones, valores predeterminados o catálogos incrustados en el código. El catálogo debe leerse de persistencia GOS y administrarse desde el panel administrador, permitiendo altas, edición y activación/desactivación sin cambiar código.
- Los nombres y registros de técnicos proceden de datos GOS administrables; no mantener nombres de técnicos en arrays, seeds demostrativos ni condiciones. Relacionar técnicos mediante IDs estables, no por nombre visible.
- Roles como catálogo configurable de GOS-Admin. El panel administrador permite crear/editar/desactivar roles, asignarlos a usuarios y configurar opciones/acciones visibles de la interfaz.
- No codificar listas de nombres de roles para decidir su significado funcional. La interfaz consume RoleID y permisos desde GOS-Admin, en lugar de comparar cadenas de nombres dispersas.
- Administrador y desarrollador son perfiles distintos: administrador gestiona usuarios, técnicos, divisiones/sectores, roles y asignaciones desde el panel administrador; desarrollador conserva herramientas técnicas del panel de desarrollador. No fusionar perfiles ni compartir privilegios automáticamente.
- Mantener la política de seguridad vigente: roles/permisos organizan la interfaz frontend; no introducir RBAC, middleware, sesión, claims ni autorización de rol/sector en backend. No describir la configuración de UI como barrera frente a manipulación del cliente.
- Altas/cambios de catálogos deben reflejarse dinámicamente en formularios, agenda, filtros, mapas, reportes, disponibilidad y asignaciones. No requerir cambios de código al agregar divisiones, técnicos o roles.
- IDs de división/sector, técnico, usuario y rol estables y opacos; relaciones por IDs. Esquema final sujeto a DATA-169/DATA-170 y evidencia.
- GOS-Admin es propietario de usuarios, perfiles operativos de técnicos, divisiones/sectores, roles, permisos UI y asignaciones temporales. No crear deployments adicionales por inferencia.

Requisito aprobado por instrucción explícita del usuario. No autoriza despliegues, acceso a datos reales ni cambios en main.

## DIRECTIVA VIGENTE — CUENTA GOS OBLIGATORIA PARA TODO TÉCNICO (D26, 2026-12-07)

El usuario aprobó expresamente la relación obligatoria 1:1 Técnico↔Cuenta GOS y precisó la identidad de las asignaciones temporales:

- Todo técnico debe tener exactamente una cuenta de usuario GOS; no se permiten perfiles técnicos operativos sin cuenta.
- La cuenta vinculada debe tener asignado el rol funcional Tecnico, administrado en el catálogo configurable de Roles GOS-Admin mediante RoleID estable. El nombre visible Tecnico no debe convertirse en una cadena hardcodeada para lógica de consumidores.
- Cada perfil conserva su TecnicoID propio, estable e independiente del UsuarioID.
- Tecnicos.UsuarioID es obligatorio, único y referencia la cuenta GOS correspondiente. Cada cuenta que tenga el rol Tecnico debe corresponder a exactamente un perfil Tecnicos.
- Las asignaciones temporales D25 pertenecen al técnico y utilizan TecnicoID como identidad/FK. No utilizar UsuarioID como FK del sujeto de la asignación.
- El alta debe coordinar la creación del perfil de usuario en GOS-Admin, las credenciales en GOS-Auth y el perfil Tecnicos en GOS-Admin. El flujo debe ser idempotente, recuperable ante fallos parciales y no puede dejar cuentas con rol Tecnico sin perfil ni perfiles técnicos sin cuenta.
- GOS-Admin es propietario de Usuarios, Tecnicos, Roles, Permisos UI, Sectores y asignaciones temporales; GOS-Auth es propietario exclusivo de credenciales. No consultar ni migrar Users de GPSpedia; CATALOG read-only sigue siendo la única integración externa permitida.
- Esta decisión define el requisito funcional y la cardinalidad conceptual; PK/FK/UK físicas, tipos, nullability, secuencia de comandos y estrategia de recuperación se completan en DATA-169 antes de SchemaRegistry/F-33. No autoriza por sí sola despliegues, acceso a datos reales ni cambios en main.

## DIRECTIVA VIGENTE — D27: UN ÚNICO ROL POR CUENTA Y FRONTEND LIGERO (2026-12-07)

- Cada cuenta GOS almacena exactamente un `RoleID` escalar; puede permanecer sin asignar solo durante `PROVISIONING`. No existe colección `roleIds` ni tabla puente `Usuario_Roles`.
- GOS-Admin es propietario de `Usuarios.RoleID` y del catálogo configurable `Roles`; la asignación se realiza desde el panel administrador.
- El backend entrega el `RoleID` en la proyección de cuenta y no implementa RBAC, middleware, claims ni revalidación de rol/permisos en cada llamada operativa.
- El frontend utiliza RoleID y la matriz de permisos UI configurable para organizar menús, módulos y acciones; no compara nombres de roles codificados.
- Optimizar latencia: evitar lecturas repetidas del rol/catálogo por operación, obtener RoleID junto al perfil y reutilizar la proyección frontend mientras siga vigente.
- La cuenta técnica D26 mantiene un único RoleID correspondiente al registro configurable del rol funcional Tecnico.
- Esta regla organiza la interfaz, no constituye autorización backend. Se conservan autenticación y consistencia mínima de datos, sin añadir RBAC por petición. No autoriza despliegues, datos reales ni cambios en main.
