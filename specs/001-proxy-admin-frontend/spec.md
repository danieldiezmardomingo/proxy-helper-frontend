# Feature Specification: Panel de Administración de Proxies Squid

**Feature Branch**: `001-proxy-admin-frontend`
**Created**: 2026-04-09
**Status**: Draft

---

## Clarifications

### Session 2026-04-09

- Q: ¿Cuántas IPs / dominios / entradas de auditoría se esperan por servidor? → A: Decenas (< 100) — ordenación y filtrado cliente-side suficiente para todas las listas.
- Q: ¿Cómo debe renderizarse la tabla de auditoría cuando el backend aún no devuelve `actorUsername`, `actorUid` y `actorAuthType`? → A: Mostrar las columnas siempre; mostrar "—" cuando el valor llegue vacío o nulo.
- Q: Si el backend Nest está completamente inaccesible al cargar la página, ¿qué debe ver el usuario? → A: Banner de advertencia global en cabecera + cada sección muestra su propio estado de error de forma independiente.
- Q: ¿Cómo se navega por los resultados de la tabla de auditoría? → A: Tabla paginada automática con botones anterior/siguiente y selector de tamaño de página (25 / 50 / 100). El usuario no manipula `limit` ni `offset` directamente.
- Q: Si el servidor activo es eliminado durante la sesión, ¿qué debe ocurrir? → A: Redirigir automáticamente a `/servidores` y mostrar un banner de aviso explicando que el servidor fue eliminado. No se usa modal bloqueante.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Acceder a la aplicación de forma segura (Priority: P1)

Un administrador necesita autenticarse para poder operar la plataforma. El acceso principal ocurre automáticamente cuando el sistema de autenticación corporativo (Authentik) está activo. Cuando no está disponible, el administrador puede usar un acceso de emergencia mediante usuario y contraseña.

**Why this priority**: Sin acceso autenticado no es posible realizar ninguna operación. Es el prerequisito de todo el sistema.

**Independent Test**: Puede probarse completamente ejecutando: (a) acceso con cabeceras Authentik válidas con y sin pertenencia al grupo correcto, (b) acceso con credenciales de emergencia correctas e incorrectas, (c) acceso sin ninguna credencial válida.

**Acceptance Scenarios**:

1. **Given** el sistema Authentik está activo e inyecta cabeceras válidas con el usuario en el grupo `Proxy-Users`, **When** el usuario accede a la aplicación, **Then** accede directamente sin formulario de login, con su nombre de usuario visible y el tipo de sesión indicado como "authentik".
2. **Given** el sistema Authentik está activo pero el usuario no pertenece al grupo `Proxy-Users`, **When** el usuario accede, **Then** ve una pantalla de acceso denegado clara que indica que no tiene permisos suficientes.
3. **Given** el sistema Authentik no está disponible, **When** el usuario accede a `/login` con credenciales de emergencia correctas, **Then** accede a la aplicación con usuario "admin" y sesión marcada como "emergencia".
4. **Given** existe una sesión de emergencia activa y el sistema Authentik vuelve a estar disponible, **When** el usuario recarga la aplicación, **Then** la sesión Authentik tiene prioridad sobre la sesión de emergencia.
5. **Given** el usuario tiene sesión de emergencia activa, **When** hace clic en "Cerrar sesión", **Then** la sesión se destruye y es redirigido a `/login`.

---

### User Story 2 — Seleccionar el servidor de trabajo activo (Priority: P1)

El administrador debe seleccionar en todo momento con qué servidor Squid está trabajando. Todas las operaciones (IPs, dominios, usuarios, ACL, etc.) se aplican al servidor seleccionado. Sin servidor seleccionado no es posible operar.

**Why this priority**: El selector de servidor es el eje central del modelo multi-servidor. Sin él, todas las pantallas operativas están bloqueadas.

**Independent Test**: Puede probarse de forma aislada: (a) acceder sin servidor seleccionado y comprobar que las rutas operativas están bloqueadas, (b) seleccionar un servidor y comprobar que la interfaz refleja el contexto de ese servidor, (c) cambiar de servidor y comprobar que los datos cambian.

**Acceptance Scenarios**:

1. **Given** el usuario ha iniciado sesión y no hay servidor seleccionado, **When** intenta navegar a una sección operativa, **Then** es redirigido o bloqueado hasta seleccionar un servidor.
2. **Given** el usuario ha seleccionado un servidor, **When** recarga la página, **Then** la selección se mantiene y el servidor sigue activo.
3. **Given** hay varios servidores disponibles, **When** el usuario cambia el servidor activo desde el selector, **Then** toda la información contextual (IPs, dominios, estado, etc.) cambia para reflejar el nuevo servidor sin necesidad de navegar.

---

### User Story 3 — Gestionar el inventario de servidores Squid (Priority: P2)

El administrador puede añadir, modificar y eliminar servidores del inventario. También puede activarlos o desactivarlos individualmente. Desde esta sección puede seleccionar qué servidor usar como activo en la sesión.

**Why this priority**: La gestión de servidores es una capacidad de configuración que sustenta todo lo demás, pero es menos frecuente que las operaciones diarias.

**Independent Test**: Puede probarse creando un servidor nuevo, verificando que aparece en el inventario, editándolo, activándolo/desactivándolo, seleccionándolo como activo y finalmente eliminándolo.

**Acceptance Scenarios**:

1. **Given** el administrador accede a la sección de servidores, **When** crea un servidor con los datos obligatorios (nombre, host, puertos SSH y Squid, usuario y contraseña SSH), **Then** el servidor aparece en el inventario con su estado actual.
2. **Given** un servidor existente, **When** el administrador edita los campos permitidos (nombre, descripción, puertos, rutas de configuración, contraseña SSH), **Then** los cambios se guardan y se reflejan en el inventario.
3. **Given** un servidor activo en el inventario, **When** el administrador lo desactiva, **Then** el servidor queda marcado como inactivo y sus operaciones quedan bloqueadas.
4. **Given** un servidor inactivo, **When** el administrador intenta realizar una operación operativa sobre él, **Then** la operación está bloqueada y se muestra un aviso claro.
5. **Given** un servidor en el inventario, **When** el administrador lo elimina tras confirmar la acción, **Then** desaparece del inventario y, si estaba seleccionado, se fuerza una nueva selección.

---

### User Story 4 — Gestionar IPs permitidas del servidor seleccionado (Priority: P2)

El administrador puede consultar, añadir, reemplazar, eliminar e importar de forma masiva las IPs y rangos CIDR de la lista de acceso del servidor activo.

**Why this priority**: La gestión de IPs es una de las operaciones más frecuentes del día a día del administrador.

**Independent Test**: Puede probarse de forma aislada en un servidor activo: (a) ver el listado actual, (b) añadir una IP, (c) reemplazarla, (d) eliminarla con confirmación, (e) importar varias IPs a la vez.

**Acceptance Scenarios**:

1. **Given** el servidor activo tiene IPs configuradas, **When** el administrador accede a la sección de IPs, **Then** ve el listado completo con la posibilidad de operar sobre cada entrada.
2. **Given** el administrador introduce una IP o CIDR válido que no existe aún, **When** confirma la adición, **Then** la IP aparece en el listado.
3. **Given** el administrador introduce un valor con formato incorrecto, **When** intenta guardar, **Then** recibe un error de validación claro antes de enviar la petición.
4. **Given** el administrador introduce una IP que ya existe, **When** intenta añadirla, **Then** recibe un aviso antes de enviar.
5. **Given** el administrador quiere importar múltiples IPs, **When** las pega en el área de importación masiva (una por línea) y confirma, **Then** las IPs válidas se añaden al listado.
6. **Given** el servidor está desactivado, **When** el administrador accede a IPs, **Then** todas las acciones de escritura están bloqueadas con un aviso claro.

---

### User Story 5 — Gestionar dominios permitidos del servidor seleccionado (Priority: P2)

El administrador puede consultar, añadir, reemplazar, eliminar e importar dominios en la lista de acceso del servidor activo, con guía visual sobre el formato correcto de dominio.

**Why this priority**: Junto a la gestión de IPs, es una de las operaciones más frecuentes.

**Independent Test**: Análogo al de IPs, probando añadir, editar, eliminar e importar dominios, y verificando que el sistema normaliza los valores a minúsculas.

**Acceptance Scenarios**:

1. **Given** el administrador añade un dominio con mayúsculas, **When** confirma la adición, **Then** el dominio se guarda en minúsculas.
2. **Given** el administrador introduce un dominio ya existente, **When** intenta añadirlo, **Then** recibe un aviso previo al envío.
3. **Given** la interfaz muestra ejemplos de formatos válidos (`example.com`, `.example.com`, `sub.example.com`) y formatos no válidos (con `http://`, con puertos, con rutas), **When** el administrador redacta un dominio, **Then** la guía visual es visible sin necesidad de interacción adicional.

---

### User Story 6 — Crear usuarios de proxy (Priority: P2)

El administrador puede crear un nuevo usuario de proxy en el servidor activo indicando nombre de usuario, contraseña, email y días de validez.

**Why this priority**: La creación de usuarios es una operación de configuración frecuente pero menos crítica que la gestión de listas.

**Independent Test**: Puede probarse completamente creando un usuario con datos válidos y verificando el mensaje de éxito, y probando cada validación de campo de forma independiente.

**Acceptance Scenarios**:

1. **Given** el administrador completa el formulario con datos válidos, **When** envía el formulario, **Then** el usuario es creado, se muestra confirmación y el campo contraseña queda vacío.
2. **Given** el administrador introduce una contraseña que no cumple los requisitos de complejidad, **When** escribe la contraseña, **Then** ve en tiempo real qué criterios cumple y cuáles faltan.
3. **Given** la operación de creación tarda más de lo esperado (timeout del servidor), **When** se produce el error, **Then** se muestra un mensaje claro indicando que el servidor tardó demasiado en responder y que el usuario puede haber sido creado.

---

### User Story 7 — Probar una ACL (Priority: P3)

El administrador puede evaluar si una combinación concreta de IP, dominio, fecha/hora y usuario de proxy resultaría en acceso permitido o denegado, con detalle de cada check individual.

**Why this priority**: Es una herramienta de diagnóstico puntual, valiosa pero no de uso diario.

**Independent Test**: Puede probarse introduciendo combinaciones de IP/dominio/hora/usuario y verificando que el resultado (ALLOW/DENY) y los checks individuales se muestran correctamente.

**Acceptance Scenarios**:

1. **Given** el administrador introduce IP, dominio, fecha/hora y usuario válidos, **When** ejecuta la prueba, **Then** ve un resultado ALLOW o DENY claramente visible, junto con el detalle de cada check (usuario, IP, dominio, horario) y el motivo de la decisión.
2. **Given** se muestra un resultado, **When** el administrador pulsa "Limpiar", **Then** el formulario y el resultado se reinician completamente.
3. **Given** el servidor está desactivado, **When** el administrador intenta ejecutar una prueba ACL, **Then** la acción está bloqueada.

---

### User Story 8 — Validar y reconfigurar Squid (Priority: P3)

El administrador puede solicitar al servidor activo que valide su configuración Squid actual y, si es correcta, aplicar una reconfiguración activa del proceso Squid.

**Why this priority**: Son operaciones críticas pero puntuales, que siempre siguen a cambios en listas o configuración.

**Independent Test**: Puede probarse invocando validación y observando el resultado (stdout/stderr/código de salida), y probando la reconfiguración con y sin confirmación previa.

**Acceptance Scenarios**:

1. **Given** el administrador pulsa "Validar", **When** la operación completa, **Then** ve el resultado con el código de salida y, si hay detalles técnicos (stdout, stderr), estos son visibles en un bloque expandible.
2. **Given** el administrador decide reconfigurar, **When** confirma la acción en el diálogo de confirmación, **Then** se ejecuta la reconfiguración y el resultado con detalle técnico es visible.
3. **Given** el servidor está desactivado, **When** el administrador intenta validar o reconfigurar, **Then** la acción está bloqueada.

---

### User Story 9 — Consultar y restaurar backups (Priority: P3)

El administrador puede consultar los backups disponibles del servidor activo (de los ficheros de IPs, dominios y contraseñas), filtrados por tipo de recurso, y restaurar un backup concreto tras confirmar el impacto.

**Why this priority**: Es una operación de recuperación poco frecuente pero crítica cuando se necesita.

**Independent Test**: Puede probarse consultando la lista de backups, filtrando por recurso y ejecutando una restauración con confirmación.

**Acceptance Scenarios**:

1. **Given** el servidor tiene backups disponibles, **When** el administrador accede a la sección de backups y filtra por recurso, **Then** ve la tabla con fecha, recurso, hash, tamaño, creador e IP.
2. **Given** el administrador selecciona un backup y confirma la restauración, **When** la operación completa, **Then** los datos relevantes se actualizan automáticamente.
3. **Given** la restauración falla en el backend, **When** se produce el error, **Then** el administrador ve el detalle técnico en un bloque expandible.

---

### User Story 10 — Consultar auditoría de operaciones (Priority: P3)

El administrador puede consultar el histórico de todas las operaciones realizadas sobre el servidor activo, con filtros por acción, resultado, fechas y usuario, y ver el detalle completo de cada evento.

**Why this priority**: Es una capacidad de trazabilidad y auditoría, esencial para cumplimiento pero de uso reactivo.

**Independent Test**: Puede probarse aplicando distintas combinaciones de filtros y abriendo el detalle de un evento individual para verificar que incluye toda la información relevante.

**Acceptance Scenarios**:

1. **Given** hay eventos de auditoría registrados, **When** el administrador aplica filtros (fecha desde/hasta, tipo de acción, resultado), **Then** la tabla se actualiza mostrando solo los eventos que cumplen los filtros.
2. **Given** el administrador abre el detalle de un evento, **When** se muestra el modal técnico, **Then** incluye los valores anteriores y nuevos, el ID de solicitud, la IP del cliente y los datos del usuario humano que realizó la acción.

---

### User Story 11 — Ver el estado de salud del sistema y del servidor activo (Priority: P2)

El administrador puede ver de un vistazo el estado de salud del sistema completo y del servidor activo, con indicadores visuales claros y posibilidad de ver detalles técnicos.

**Why this priority**: Es una pantalla de diagnóstico que se consulta frecuentemente para detectar problemas antes de operar.

**Independent Test**: Puede probarse verificando que los indicadores de estado del sistema y del servidor reflejan correctamente los datos del backend, incluyendo estados degradados.

**Acceptance Scenarios**:

1. **Given** el administrador accede a la pantalla de estado, **When** la carga completa, **Then** ve el estado global del sistema (versión, uptime, base de datos) y el estado del servidor activo (SSH, ficheros de configuración, puerto Squid) con indicadores visuales (verde/ámbar/rojo).
2. **Given** uno o más componentes del servidor están en estado degradado, **When** el administrador accede al estado, **Then** los componentes afectados están destacados visualmente y hay mensajes descriptivos del problema.

---

### Edge Cases

- ¿Qué ocurre si el backend Nest está completamente inaccesible al cargar la página? → Se muestra un banner de advertencia global en la cabecera; cada sección renderiza su propio estado de error de forma independiente. La navegación entre secciones no se bloquea.
- ¿Qué ocurre si el listado de servidores está vacío al iniciar sesión? → El usuario debe ser guiado a crear el primer servidor.
- ¿Qué ocurre si el servidor seleccionado es eliminado durante la sesión? → La aplicación redirige automáticamente a `/servidores` y muestra un banner de aviso explicando que el servidor fue eliminado. No se usa modal bloqueante; la selección se limpia del store y del sessionStorage.
- ¿Qué ocurre si la conexión SSH al servidor falla durante una operación? → Se muestra el error técnico del backend en detalle expandible.
- ¿Qué ocurre si el backend devuelve un error 504 (timeout) durante creación de usuario? → Mensaje específico que advierte que el usuario puede haberse creado parcialmente.
- ¿Qué ocurre si las cabeceras de Authentik son parciales (solo uid sin username)? → Se trata como sesión inválida y se redirige a login de emergencia.

---

## Requirements *(mandatory)*

### Functional Requirements

**Autenticación y autorización**
- **FR-001**: El sistema DEBE permitir acceso automático cuando el proveedor de identidad corporativo inyecta cabeceras válidas de usuario y el usuario pertenece al grupo autorizado.
- **FR-002**: El sistema DEBE denegar el acceso mostrando una pantalla de "acceso denegado" cuando las cabeceras de identidad son válidas pero el usuario no pertenece al grupo autorizado.
- **FR-003**: El sistema DEBE tratar las cabeceras de identidad incompletas como sesión inválida y redirigir al acceso de emergencia.
- **FR-004**: El sistema DEBE ofrecer un formulario de acceso de emergencia cuando no hay identidad corporativa disponible.
- **FR-005**: El sistema DEBE dar prioridad siempre a la identidad corporativa sobre la sesión de emergencia cuando ambas están disponibles.
- **FR-006**: El sistema DEBE permitir cerrar la sesión de emergencia destruyendo la sesión activa.

**Modelo multi-servidor**
- **FR-007**: El sistema DEBE requerir que el usuario seleccione un servidor activo antes de acceder a cualquier sección operativa.
- **FR-008**: El sistema DEBE mostrar un selector de servidor siempre visible en la cabecera de la aplicación.
- **FR-009**: El sistema DEBE cambiar todos los datos contextuales al cambiar el servidor activo.
- **FR-010**: El sistema DEBE intentar restaurar el último servidor seleccionado al recargar la página.
- **FR-011**: El sistema DEBE bloquear todas las operaciones de escritura sobre un servidor marcado como inactivo, excepto la reactivación.

**Gestión de servidores**
- **FR-012**: El sistema DEBE permitir crear servidores con nombre, host, puertos SSH y Squid, usuario SSH y contraseña SSH como campos obligatorios.
- **FR-013**: El sistema DEBE permitir editar nombre, descripción, puertos, rutas de configuración y contraseña SSH de un servidor existente.
- **FR-014**: El sistema DEBE impedir editar host, puerto SSH y usuario SSH tras la creación del servidor.
- **FR-015**: El sistema DEBE requerir confirmación explícita antes de eliminar un servidor.
- **FR-016**: El sistema DEBE permitir activar y desactivar servidores individualmente.

**Gestión de IPs permitidas**
- **FR-017**: El sistema DEBE validar que las IPs introducidas tienen formato IPv4, IPv6 o CIDR correcto antes de enviarlas.
- **FR-018**: El sistema DEBE avisar al usuario si intenta añadir una IP que ya existe en el listado.
- **FR-019**: El sistema DEBE soportar importación masiva de IPs (una por línea) desde un área de texto.

**Gestión de dominios permitidos**
- **FR-020**: El sistema DEBE normalizar los dominios a minúsculas automáticamente.
- **FR-021**: El sistema DEBE mostrar ayuda visual persistente con ejemplos de formatos válidos e inválidos de dominio.
- **FR-022**: El sistema DEBE avisar al usuario si intenta añadir un dominio que ya existe.

**Creación de usuarios de proxy**
- **FR-023**: El sistema DEBE validar que el nombre de usuario tiene entre 3 y 32 caracteres y solo contiene letras, números, guiones bajos, guiones y puntos.
- **FR-024**: El sistema DEBE validar que la contraseña tiene entre 8 y 128 caracteres, contiene mayúsculas, minúsculas, números y al menos un carácter especial del conjunto `# ? ¿ &`.
- **FR-025**: El sistema DEBE mostrar un indicador visual de fortaleza de contraseña en tiempo real.
- **FR-026**: El sistema DEBE limpiar el campo contraseña tras una creación exitosa.
- **FR-027**: El sistema DEBE mostrar un mensaje específico cuando la creación falla por timeout del servidor.

**Prueba de ACL**
- **FR-028**: El sistema DEBE mostrar el resultado de la prueba ACL (ALLOW/DENY) de forma prominente.
- **FR-029**: El sistema DEBE mostrar el resultado de cada check individual (usuario, IP, dominio, horario) y el motivo.
- **FR-030**: El sistema DEBE permitir limpiar el formulario y el resultado con un único botón.

**Validar y reconfigurar Squid**
- **FR-031**: El sistema DEBE mostrar el resultado técnico completo de la validación (código de salida, stdout, stderr) en un área expandible.
- **FR-032**: El sistema DEBE requerir confirmación explícita antes de ejecutar una reconfiguración de Squid.

**Backups**
- **FR-033**: El sistema DEBE permitir filtrar backups por tipo de recurso (`allowed_ips`, `domains`, `passwd`).
- **FR-034**: El sistema DEBE requerir confirmación explícita antes de restaurar un backup, mostrando el impacto de la operación.
- **FR-035**: El sistema DEBE refrescar los datos relevantes automáticamente tras una restauración exitosa.

**Auditoría**
- **FR-036**: El sistema DEBE soportar filtrado de eventos por acción, resultado, rango de fechas y nombre de clave API. La tabla de auditoría usará paginación automática con botones anterior/siguiente y selector de tamaño de página (25 / 50 / 100 registros); los parámetros `limit` y `offset` del API se gestionan internamente por el componente y no se exponen al usuario como campos de filtro.
- **FR-037**: El sistema DEBE mostrar siempre las columnas `actorUsername`, `actorUid` y `actorAuthType` en la tabla y modal de auditoría. Cuando el backend devuelva estos campos vacíos o nulos, se mostrará "—" como valor. No se ocultarán las columnas en ningún caso.

**Estados de interfaz**
- **FR-038**: Cada sección de la aplicación DEBE mostrar estados diferenciados de: cargando, vacío, éxito, error, enviando y desactivado.
- **FR-039**: Cuando el backend devuelve detalle técnico de un error, el sistema DEBE mostrarlo en un bloque expandible junto al mensaje legible.

**Trazabilidad**
- **FR-040**: El sistema DEBE registrar con cada acción enviada al backend el identificador, nombre y tipo de autenticación del usuario humano que la realizó.

### Key Entities

- **Servidor**: Representa un nodo Squid gestionado. Tiene identidad (nombre, host), conectividad (puertos SSH y Squid, credenciales), rutas de ficheros de configuración y estado (activo/inactivo, health técnico).
- **IP permitida**: Entrada en la allowlist de acceso de un servidor. Tiene valor (IPv4/IPv6/CIDR) y pertenece a un servidor.
- **Dominio permitido**: Entrada en la allowlist de dominios de un servidor. Tiene valor (nombre de dominio normalizado) y pertenece a un servidor.
- **Usuario de proxy**: Cuenta de acceso al proxy. Tiene nombre de usuario, email, contraseña y días de validez.
- **Backup**: Copia de seguridad de un fichero de configuración de un servidor. Tiene recurso, fecha, hash, tamaño y metadatos del creador.
- **Evento de auditoría**: Registro inmutable de una operación realizada. Tiene acción, resultado, entidad afectada, timestamp, datos del actor humano y detalle técnico.
- **Sesión de usuario**: Estado de autenticación activo. Tiene tipo (corporativo o emergencia), identidad del usuario y servidor activo seleccionado.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un administrador puede completar el ciclo completo alta de IP → validación → reconfiguración en menos de 2 minutos sin guía externa.
- **SC-002**: Un administrador puede diagnosticar el estado del sistema y del servidor activo en menos de 30 segundos desde el acceso a la pantalla de estado.
- **SC-003**: El 100% de las operaciones de escritura sobre un servidor inactivo son bloqueadas por la interfaz antes de llegar al backend.
- **SC-004**: El 100% de las acciones de escritura que llegan al backend incluyen los datos de trazabilidad del usuario humano.
- **SC-005**: La API key técnica no aparece en ningún contexto accesible desde el navegador (DevTools, localStorage, cookies JS, respuestas de red del cliente).
- **SC-006**: Un administrador sin sesión Authentik puede completar el login de emergencia y estar operativo en menos de 1 minuto.
- **SC-007**: Los errores del backend siempre van acompañados del detalle técnico expandible, de forma que el administrador puede diagnosticar el problema sin acceder a logs externos.
- **SC-008**: La importación masiva de IPs acepta lotes de al menos 100 entradas sin degradación visible de la interfaz.

---

## Assumptions

- Los usuarios de la aplicación son administradores técnicos; se asume familiaridad con conceptos de red (IP, CIDR, dominio) y administración de sistemas.
- El volumen de datos por servidor es reducido: menos de 100 IPs, menos de 100 dominios, decenas de backups y cientos de eventos de auditoría. La ordenación, filtrado y paginación de todas las listas se resuelve en cliente; no se requiere paginación server-side.
- La aplicación se usa principalmente desde escritorio; el soporte tablet y móvil es secundario y no se optimiza en esta fase.
- El proveedor de identidad corporativo (Authentik) inyecta sus cabeceras antes de que la petición llegue a la aplicación; no se implementa integración directa con Authentik.
- El backend Nest ya existe y cumple el contrato documentado en `openapi.json`; la aplicación no implementa lógica de negocio de Squid.
- Los campos de auditoría de usuario humano (`actorUsername`, `actorUid`, `actorAuthType`) pueden no estar implementados en el backend en la primera iteración; la interfaz los mostrará cuando estén disponibles.
- No existe gestión de roles múltiples en esta fase; todo usuario autorizado tiene acceso administrador total.
- No se implementa logout federado del proveedor de identidad corporativo en esta fase.
- La contraseña de emergencia se valida contra un valor configurado en el servidor; no se implementa gestión de múltiples usuarios de emergencia.
