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
