# Investigación técnica — ficha resumida de consulta vehicular GOS

- Fecha: 2026-11-30
- Tarea: GOS-RV-080
- Hallazgo: H-102
- Estado: INVESTIGACIÓN ESTÁTICA INICIAL / BLOQUEADA PARA IMPLEMENTACIÓN
- Snapshot: c63d17cb1e0b2012133c88b617b314bb9d6d6bf3 en v1_work

## 1. Identificación y alcance
- Necesidad: simplificar la presentación de los resultados de consulta de vehículos.
- Usuarios: personal autenticado que utiliza Consulta Técnica.
- Incluye: logo de marca, imagen del vehículo, modelo, versión o tipo de encendido, rango de años y aplicabilidad de bloqueo/apertura.
- Excluye: imagen/datos de corte, categoría, notas, observaciones internas, cableado, detalles técnicos del corte, botón de pánico, micrófono y otras capacidades.
- Restricción: CATALOG es exclusivamente read-only; no inventar campos ni endpoints.
- Dependencias: Gate 0, F-33 y GOS-RV-078 (contrato real CATALOG).

## 2. Estado actual de GOS
- main.js, renderConsultationModule/renderResults (aprox. 700–850): lista inicial de marcas busca logos desde AppState.catalog.logos; resultados agrupados muestran vehicle.imagenVehiculo, marca+modelo, rango de años y categoría.
- main.js, openConsultationDetailModal (aprox. 850–950): al seleccionar tarjeta abre modal que muestra categoría, rango, versión, encendido, apagado remoto, apertura, botón de pánico y micrófono.
- Motores de negocio/consultas.js, search: consulta sobre catalogData.cortes y retorna registros crudos completos como group.records.
- Motores de negocio/consultas.js, getTechnicalCapabilities: inicializa todas las capacidades en "No"; calcula apagado remoto desde tipoCorte1; asigna apertura "Sí" a todos los vehículos no clasificados como moto; utiliza notaImportante/observacion como veto de capacidades; además genera pánico y micrófono.
- services/GPSpedia/catalog.js: servicio fuente CATALOG; la integración observada por GOS es CATALOG/getCatalogData. La respuesta real completa y su semántica todavía requieren certificación GOS-RV-078.

## 3. Comportamiento esperado
1. La ficha muestra la imagen del vehículo desde imagenVehiculo; si falta, placeholder neutro. Nunca usar imgCorte1, imgCorte2, imgCorte3 ni otras imágenes técnicas como fallback.
2. La marca se representa solo mediante su logo, resuelto por correspondencia entre nombre de marca y logos.urlLogo; no duplicar el nombre de marca como texto.
3. Mostrar nombre del modelo.
4. Mostrar versión o tipo de encendido según el registro confirmado; si ambos existen, mantener una regla visual compacta definida en la implementación sin agregar otros datos.
5. Mostrar anoDesde–anoHasta; si el extremo final falta, no inventar años.
6. Mostrar únicamente bloqueo y apertura como Sí/No/Sin dato, según el contrato verificado. La ausencia de campo significa Sin dato, salvo que el contrato CATALOG defina expresamente otra semántica.
7. No abrir un modal que exponga capacidades o detalles excluidos.
8. La presentación debe funcionar en móvil y escritorio.

## 4. Investigación de datos y tecnología
- No se requiere librería externa; se debe reutilizar HTML/CSS/JavaScript actual.
- Fuente de imagen vehículo: imagenVehiculo. Fuente de logo: colección logos, campos nombreMarca y urlLogo (identificados en el código de consulta).
- Campos de modelo/rango/versión/encendido observados: modelo, anoDesde, anoHasta, versionesAplicables, tipoEncendido.
- Bloqueo/apertura: NO CERTIFICADOS. No asumir que tipoCorte1 equivale de forma suficiente a bloqueo ni que la categoría no motocicleta implica apertura. Validar semántica de todos los campos pertinentes en la respuesta real CATALOG.
- Licencias/costos de terceros: no aplica; no introducir dependencias nuevas.

## 5. Requisitos técnicos
- Crear una proyección/DTO de lista blanca para la presentación; los componentes de UI no deben recibir ni recorrer objetos crudos con campos de corte, notas u observaciones internas.
- Validar URL/ID de imágenes y escapar contenido textual; no interpolar valores no confiables sin sanitización.
- Conservar búsqueda por marca/modelo/año y agrupación por versión/encendido, salvo cambio aprobado.
- Los estados Sí/No/Sin dato deben proceder de reglas de mapeo documentadas y verificadas, no de heurísticas de categoría ni valores falsy genéricos.
- CATALOG permanece read-only; ninguna escritura, endpoint inventado ni dependencia de AUTH/WRITE/USERS/FEEDBACK de GPSpedia.

## 6. Diseño propuesto
- Mantener el motor de búsqueda, pero convertir el resultado a una proyección de presentación que contenga únicamente: logo, imagenVehiculo, modelo, version/encendido, año inicial/final y estados de bloqueo/apertura.
- Resolver el logo en una etapa de mapeo y no mostrar el nombre de marca como texto.
- Sustituir la tarjeta/modal actuales por una ficha resumida responsive. No incluir información de corte ni capacidades no solicitadas.
- No modificar el mapeo de capacidades hasta que GOS-RV-078 confirme la semántica CATALOG.

## 7. Pruebas y aceptación
- Marca con logo, sin logo y marca no mapeada.
- ImagenVehiculo presente/ausente; confirmar que nunca se selecciona una imagen de corte.
- Modelo y año inicial/final completos o parciales.
- Versión presente/ausente; encendido presente/ausente.
- Bloqueo/apertura Sí, No y Sin dato con evidencia del contrato.
- Respuesta CATALOG vacía, incompleta, contradictoria o con campos técnicos adicionales: la UI solo recibe la lista blanca.
- Buscar por marca, modelo y año; seleccionar marca/modelo; responsive en móvil/escritorio.
- Verificar que no exista modal ni DOM con categoría, notas, corte, cableado, pánico o micrófono.

## 8. Dictamen
La solicitud queda documentada y el estado actual no cumple el alcance visual completo. La implementación se mantiene bloqueada por Gate 0, F-33 y GOS-RV-078. Se requiere verificar contrato y semántica de capacidades antes de presentar Sí/No. No se ejecutaron pruebas runtime ni se modificó código.
