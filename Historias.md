# Especificación Final de Frontend
# Aplicación de Administración de Proxies Squid

## 1. Objetivo

Definir el frontend final de una aplicación web administrativa para gestionar múltiples servidores Squid desde una única interfaz, apoyándose en un backend Nest documentado en OpenAPI y en una capa de aplicación SvelteKit que actúa como BFF/proxy y como responsable de la autenticación de usuarios de la interfaz.

La aplicación permitirá:

- gestionar servidores
- seleccionar obligatoriamente un servidor activo de trabajo
- consultar estado global y estado por servidor
- gestionar IPs permitidas
- gestionar dominios permitidos
- crear usuarios de proxy
- probar ACLs
- validar configuración de Squid
- reconfigurar Squid
- consultar backups
- restaurar backups
- consultar auditoría técnica y humana

---

## 2. Arquitectura final del sistema

## 2.1 Capas

El sistema se divide en tres capas:

### A. Navegador
Renderiza la interfaz y se comunica únicamente con SvelteKit.

### B. SvelteKit
Actúa como:

- frontend SSR/SPA
- BFF/proxy server-side
- capa de autenticación/autorización de la aplicación
- capa que inyecta la `X-Api-Key` técnica al backend
- capa que adjunta cabeceras internas de trazabilidad humana

### C. Backend Nest
Actúa como API técnica de administración de Squid.

No implementa Authentik ni el login de emergencia. Solo recibe peticiones autenticadas mediante `x-api-key`.

---

## 3. Stack tecnológico

## 3.1 Tecnologías obligatorias
- Node.js LTS
- SvelteKit
- Tailwind CSS
- DaisyUI

## 3.2 Tema visual
- un único tema visual
- sin variantes claro/oscuro
- misma estética en cualquier modo del sistema operativo

## 3.3 Animaciones
- solo animaciones estándar de Tailwind / comportamiento natural de DaisyUI
- sin animaciones complejas personalizadas

## 3.4 Idioma
- toda la interfaz estará en español

## 3.5 Tipografías recomendadas
### Tipografía principal
- `Inter`
- fallback: `ui-sans-serif, system-ui, sans-serif`

### Tipografía secundaria para datos técnicos
- `JetBrains Mono` solo para:
  - IDs
  - hashes
  - request IDs
  - valores técnicos concretos
  - rutas o datos de consola

---

## 4. Paleta de color

Se utilizará la paleta Tailwind personalizada definida por producto:

- `baltic_blue`
- `tropical_teal`
- `emerald`
- `light_green`
- `tea_green`

### Uso recomendado
- color principal de interfaz: `baltic_blue`
- color secundario: `tropical_teal`
- éxito/confirmación: `emerald`
- resaltados suaves / estados positivos suaves: `light_green`
- superficies suaves / fondos destacados: `tea_green`
- error: escala roja compatible con Tailwind/DaisyUI
- warning: escala ámbar compatible con Tailwind/DaisyUI

---

## 5. Modelo de autenticación y autorización de la aplicación

## 5.1 Regla general
La autenticación de usuarios de la aplicación se resolverá en **SvelteKit**, no en el backend Nest.

## 5.2 Modo principal: Authentik
SvelteKit leerá estas cabeceras inyectadas por el proxy de autenticación:

- `x-authentik-uid`
- `x-authentik-username`
- `x-authentik-groups`

## 5.3 Regla exacta de acceso
Un usuario podrá acceder a la aplicación si:

- existen `x-authentik-uid` y `x-authentik-username`
- y `x-authentik-groups` contiene `Proxy-Users`
- la comparación con `Proxy-Users` será **insensible a mayúsculas/minúsculas**

## 5.4 Usuario autenticado pero no autorizado
Si llegan cabeceras válidas de Authentik pero el grupo no contiene `Proxy-Users`, el usuario será tratado como:

- autenticado
- no autorizado
- acceso denegado

La UX recomendada será una pantalla simple de acceso denegado.

## 5.5 Sesión inválida
Si llegan cabeceras parciales, por ejemplo:
- `x-authentik-username` sin `x-authentik-uid`
- o cualquier combinación incompleta de identidad obligatoria

se tratará como **sesión inválida**.

## 5.6 Modo de emergencia
Si no hay cabeceras válidas de Authentik, la aplicación permitirá acceso por login de emergencia en:

- `/login`

Tras login correcto:
- se establecerá cookie `emergency_session`
- el usuario visible será `admin`
- el tipo de sesión será `emergency`

## 5.7 Prioridad entre modos
Si existen cabeceras válidas de Authentik, siempre tendrán prioridad sobre la sesión de emergencia.

## 5.8 Roles
En esta fase solo existe un rol funcional en la interfaz:

- **Administrador**

Todo usuario que pase la regla anterior será administrador total.

## 5.9 Logout
### Sesión Authentik
No se define logout federado en esta fase.

### Sesión de emergencia
Cerrar sesión:
- borrará la cookie `emergency_session`
- redirigirá a `/login`

---

## 6. Relación entre frontend y backend

## 6.1 BFF obligatorio
El navegador **no llamará directamente** al backend Nest.

Todas las llamadas serán:

- navegador → SvelteKit
- SvelteKit server-side → backend Nest

## 6.2 API key técnica
SvelteKit añadirá en todas las llamadas al backend:

- `x-api-key`

La API key se almacenará únicamente en el `.env` del servidor SvelteKit.

La API key:
- no se expondrá al navegador
- no se guardará en cliente
- no aparecerá en DevTools

## 6.3 CORS
No será necesario CORS entre navegador y backend Nest, porque el navegador no hablará directamente con él.

## 6.4 Documentación del API
La especificación completa del backend Nest está disponible en formato OpenAPI en el fichero `openapi.json`, ubicado en este mismo repositorio.

Para implementar los servicios de la capa BFF (`src/lib/services/api/`), se debe consultar ese fichero como referencia autoritativa de:
- endpoints disponibles
- parámetros y cuerpos de petición
- estructuras de respuesta (`Dto`)
- códigos de error

---

## 7. Trazabilidad humana

## 7.1 Objetivo
Aunque el backend se autentique con una única API key técnica, el sistema debe permitir saber qué usuario humano realizó cada acción desde la interfaz.

## 7.2 Propuesta de implementación
SvelteKit enviará al backend, además de `x-api-key`, cabeceras internas de trazabilidad:

- `x-actor-username`
- `x-actor-uid`
- `x-actor-auth-type`

### Ejemplo Authentik
- `x-actor-username: juan.perez`
- `x-actor-uid: 123e4567-...`
- `x-actor-auth-type: authentik`

### Ejemplo emergencia
- `x-actor-username: admin`
- `x-actor-uid: emergency-admin`
- `x-actor-auth-type: emergency`

## 7.3 Requisito backend asociado
El backend deberá persistir estos datos en auditoría y exponerlos en la estructura de evento de auditoría.

## 7.4 Requisito de seguridad
Estas cabeceras solo deben aceptarse desde SvelteKit/BFF y no desde el navegador directamente.

---

## 8. Modelo multi-servidor

## 8.1 Gestión de varios servidores
La aplicación gestionará varios servidores Squid.

## 8.2 Servidor seleccionado obligatorio
Siempre debe existir un servidor seleccionado para operar.

No se podrá usar la app operativa sin servidor seleccionado.

## 8.3 Selector de servidor
Habrá un selector obligatorio en la cabecera superior.

Comportamiento:
- visible siempre en escritorio
- permite cambiar rápidamente de servidor
- al cambiar servidor, toda la interfaz contextual cambia a ese servidor

## 8.4 Persistencia
La selección del servidor se conservará:
- en store global
- opcionalmente en `sessionStorage`
- al recargar, se intentará restaurar la última selección válida

---

## 9. Estado lógico de servidor

## 9.1 Campo de referencia
Se usará `isActive` como estado lógico del servidor.

## 9.2 Regla funcional
Si un servidor está desactivado:
- no se podrán ejecutar operaciones operativas
- solo se podrá volver a activar
- la interfaz lo mostrará claramente como desactivado

## 9.3 Acciones bloqueadas al estar desactivado
- alta/edición/borrado/import de IPs
- alta/edición/borrado/import de dominios
- creación de usuarios
- prueba ACL
- validación
- reconfiguración
- restauración de backups

## 9.4 Acción permitida
- activar servidor

---

## 10. Enfoque UX/UI

## 10.1 Estilo
- administrativo
- técnico
- denso
- sobrio
- profesional

## 10.2 Prioridad de experiencia
- escritorio: prioridad máxima
- tablet: responsive funcional
- móvil: soporte mínimo

## 10.3 Densidad
Se priorizará una UI con tablas densas y operativas frente a una UI muy aireada.

## 10.4 Mensajes
Los mensajes de error deben ser:
- técnicos
- claros
- útiles

Siempre que exista detalle técnico del backend, debe poder verse en un bloque expandible.

---

## 11. Layout general

## 11.1 Estructura
La interfaz se compone de:

- sidebar izquierdo
- cabecera superior
- área principal de contenido
- sistema de toasts
- banners inline
- modales de confirmación
- modales de detalle técnico

## 11.2 Cabecera superior
Contendrá:
- nombre/logo de la app
- selector de servidor
- estado rápido del servidor actual
- usuario actual
- tipo de sesión (`authentik` / `emergency`)
- acción cerrar sesión

## 11.3 Sidebar izquierdo
Entradas propuestas:
- Resumen
- Servidores
- IPs permitidas
- Dominios permitidos
- Usuarios
- Prueba ACL
- Backups
- Auditoría
- Estado

---

## 12. Navegación

## 12.1 Estructura
### Global
- `/login`
- `/servidores`
- `/estado`

### Dependientes del servidor seleccionado
- `/resumen`
- `/ips`
- `/dominios`
- `/usuarios`
- `/prueba-acl`
- `/backups`
- `/auditoria`

## 12.2 Regla de acceso
Las páginas operativas requerirán:
- sesión válida
- autorización correcta
- servidor seleccionado

---

## 13. Pantalla de Resumen

## 13.1 Objetivo
Dar una visión rápida del servidor seleccionado.

## 13.2 Contenido
- nombre
- host
- descripción
- puerto Squid
- estado lógico (`isActive`)
- estado técnico (`status`)
- conteo de IPs permitidas
- conteo de dominios permitidos
- accesos rápidos a:
  - validar
  - reconfigurar
  - backups
  - prueba ACL

## 13.3 Acciones rápidas
- validar Squid
- reconfigurar Squid
- activar/desactivar servidor
- navegar a backups
- navegar a ACL test

---

## 14. Pantalla de Servidores

## 14.1 Objetivo
Administrar el inventario de servidores Squid.

## 14.2 Tabla
Columnas:
- nombre
- host
- sshPort
- sshUser
- squidPort
- status
- isActive
- descripción
- acciones

## 14.3 Acciones
- crear servidor
- editar servidor
- eliminar servidor
- activar/desactivar servidor
- seleccionar servidor actual

## 14.4 Formulario de creación
### Campos obligatorios
- `name`
- `host`
- `sshPort`
- `sshUser`
- `sshPassword`
- `squidPort`

### Campos opcionales
- `description`
- `allowedIpsPath`
- `domainsPath`
- `passwdPath`
- `squidBinPath`

## 14.5 Formulario de edición
Editables:
- `name`
- `description`
- `squidPort`
- `allowedIpsPath`
- `domainsPath`
- `passwdPath`
- `squidBinPath`
- `sshPassword`
- `isActive`

No editables:
- `host`
- `sshPort`
- `sshUser`

## 14.6 UX de edición
Para simplicidad:
- alta y edición se harán en modal grande o página sencilla
- recomendación inicial: modal grande en escritorio

---

## 15. Pantalla de IPs permitidas

## 15.1 Objetivo
Gestionar la allowlist de IPs del servidor seleccionado.

## 15.2 Tabla
Columnas:
- valor
- acciones

## 15.3 Acciones
- añadir IP
- editar/reemplazar IP
- eliminar IP
- importar varias IPs

## 15.4 Importación
Se hará mediante:
- modal con textarea multilínea
- una IP o CIDR por línea

## 15.5 Validaciones frontend
- obligatorio
- formato IP/CIDR correcto
- aviso si ya existe antes de enviar

## 15.6 UX
- alta: modal pequeño
- reemplazo: modal pequeño
- importación: modal con textarea
- borrado: confirmación

---

## 16. Pantalla de Dominios permitidos

## 16.1 Objetivo
Gestionar la allowlist de dominios del servidor seleccionado.

## 16.2 Tabla
Columnas:
- dominio
- acciones

## 16.3 Acciones
- añadir dominio
- editar/reemplazar dominio
- eliminar dominio
- importar dominios

## 16.4 Importación
- modal con textarea
- un dominio por línea

## 16.5 Reglas y ayudas
Mostrar ayuda visual persistente:
- `example.com`
- `.example.com`
- `sub.example.com`
- no usar `http://`
- no usar rutas
- no usar puertos

## 16.6 Validaciones frontend
- obligatorio
- conversión a minúsculas
- aviso si ya existe

---

## 17. Pantalla de Usuarios

## 17.1 Objetivo
Crear usuarios de proxy en el servidor seleccionado.

## 17.2 Enfoque
Pantalla de formulario directo, sin listado.

## 17.3 Campos
- `username`
- `password`
- `email`
- `validityDays`

## 17.4 Reglas frontend
### username
- obligatorio
- longitud 3-32
- caracteres válidos: letras, números, `_`, `-`, `.`

### password
- obligatoria
- 8-128
- mayúscula
- minúscula
- número
- al menos uno de `# ? ¿ &`

### email
- obligatorio
- email válido

### validityDays
- obligatorio
- entero
- rango 1-3650

## 17.5 UX
- mostrar indicador de fortaleza de contraseña
- mostrar errores inline
- limpiar password tras éxito
- no mostrarla de nuevo
- manejar error `504` con mensaje claro de timeout

---

## 18. Pantalla de Prueba ACL

## 18.1 Objetivo
Evaluar una combinación concreta de:
- IP
- dominio
- fecha/hora
- usuario

## 18.2 Componentes
- formulario
- resultado principal
- checks individuales
- bloque de detalle técnico

## 18.3 Campos
- `ip`
- `domain`
- `datetime`
- `username`

## 18.4 UX
- una prueba cada vez
- sin historial persistente
- resultado en misma pantalla
- botón limpiar

## 18.5 Presentación del resultado
- badge principal `ALLOW` / `DENY`
- checks:
  - usuario
  - IP
  - dominio
  - horario
- motivo
- detalle técnico expandible si aplica

---

## 19. Pantalla de Backups

## 19.1 Objetivo
Consultar y restaurar backups del servidor seleccionado.

## 19.2 Recursos soportados
- `allowed_ips`
- `domains`
- `passwd`

## 19.3 Componentes
- selector de recurso
- tabla de backups
- acción restaurar
- confirmación fuerte

## 19.4 Tabla
Columnas:
- fecha/hora
- recurso
- ruta remota original
- hash
- tamaño
- creado por
- IP cliente
- acciones

## 19.5 Restauración
- confirmación obligatoria
- mostrar impacto
- tras restaurar, refrescar datos
- si el backend devuelve error técnico, mostrar detalle expandible

---

## 20. Pantalla de Auditoría

## 20.1 Objetivo
Consultar el histórico técnico y humano de operaciones.

## 20.2 Filtros
- `serverId` (por defecto el seleccionado)
- `action`
- `result`
- `from`
- `to`
- `apiKeyName`
- `limit`
- `offset`

## 20.3 Tabla
Columnas mínimas:
- timestamp
- action
- entityType
- result
- message
- requestId
- actorUsername
- actorAuthType
- apiKeyName
- acciones

## 20.4 Detalle
En modal técnico:
- oldValue
- newValue
- requestId
- clientIp
- actorUid
- actorUsername
- actorAuthType
- detalles adicionales

## 20.5 Requisito asociado
Si `actorUsername`, `actorUid` y `actorAuthType` no vienen aún del backend, deben tratarse como campos pendientes de integración.

---

## 21. Pantalla de Estado

## 21.1 Objetivo
Dar diagnóstico global y del servidor seleccionado.

## 21.2 Estado global
Basado en `SystemStatusDto`:
- `status`
- `version`
- `uptime`
- `database`
- `timestamp`

## 21.3 Estado del servidor seleccionado
Basado en `ServerStatusDto`:
- `ssh`
- `allowedIpsFile`
- `domainsFile`
- `passwdFile`
- `squidPort`
- `status`
- `messages`

## 21.4 UX
- vista principal tipo semáforo/health
- modal con detalle técnico
- colores y badges claros

---

## 22. Validar y reconfigurar Squid

## 22.1 Ubicación de acciones
- Resumen
- Estado
- opcionalmente cabecera contextual

## 22.2 Flujo
No habrá “guardar y aplicar” automático.  
El flujo será:
1. modificar datos
2. guardar
3. validar cuando el usuario lo decida
4. reconfigurar cuando el usuario lo decida

## 22.3 Validar
- ejecución directa
- mostrar `stdout`, `stderr`, `exitCode` si vienen

## 22.4 Reconfigurar
- requiere confirmación
- mostrar `stdout`, `stderr`, `exitCode` o `error` si vienen

---

## 23. Componentes reutilizables

## 23.1 DataTable técnica
- alta densidad
- scroll horizontal
- acciones por fila
- loading
- empty
- error

## 23.2 Modal de confirmación
Usos:
- borrar servidor
- desactivar/activar servidor
- borrar IP/dominio
- restaurar backup
- reconfigurar Squid

## 23.3 Modal de detalle técnico
Usos:
- errores
- auditoría
- estado
- validate/reconfigure

## 23.4 Toasts
Para:
- confirmaciones rápidas
- éxito simple
- error simple

## 23.5 Banners inline
Para:
- servidor desactivado
- sesión de emergencia
- acceso denegado
- errores estructurales

---

## 24. Estados de interfaz

Cada pantalla debe contemplar:
- loading
- empty
- success
- error
- submitting
- disabled

Los mensajes de error:
- serán técnicos
- mostrarán mensaje legible
- y detalle expandible del backend si existe

---

## 25. Seguridad frontend

## 25.1 Secretos
- nunca guardar `x-api-key` en cliente
- no exponer secretos en localStorage
- no loguear credenciales

## 25.2 Emergencia
La cookie `emergency_session` deberá ser:
- `HttpOnly`
- `Secure` en producción
- `SameSite=Strict`

## 25.3 Protección de rutas
SvelteKit protegerá:
- rutas privadas
- acceso por sesión
- acceso por grupo `Proxy-Users`
- acceso de emergencia

---

## 26. Responsive

## 26.1 Escritorio
- prioridad máxima
- sidebar fijo
- tablas densas
- modales amplios

## 26.2 Tablet
- responsive funcional
- sidebar colapsable
- tablas con scroll horizontal

## 26.3 Móvil
- soporte mínimo
- no se optimizará como prioridad

---

## 27. Estructura sugerida de proyecto SvelteKit

```text
src/
  lib/
    components/
      layout/
      navigation/
      server-selector/
      datatable/
      forms/
      modals/
      banners/
      health/
      audit/
      acl/
      backups/
    stores/
      auth.store.ts
      server.store.ts
      ui.store.ts
    services/
      api/
        client.ts
        servers.ts
        allowedIps.ts
        allowedDomains.ts
        users.ts
        aclTest.ts
        backups.ts
        audit.ts
        squid.ts
        system.ts
    auth/
      authentik.ts
      emergency.ts
      guards.ts
    types/
    utils/
    config/
  routes/
    login/
    resumen/
    servidores/
    ips/
    dominios/
    usuarios/
    prueba-acl/
    backups/
    auditoria/
    estado/
```

------

## 28. Historias de usuario finales

### HU-01

Como administrador, quiero seleccionar obligatoriamente un servidor en la cabecera para que todas las operaciones se apliquen al servidor correcto.

### HU-02

Como administrador, quiero gestionar servidores para poder administrar varios proxies desde una única app.

### HU-03

Como administrador, quiero ver un resumen del servidor seleccionado para entender rápidamente su estado.

### HU-04

Como administrador, quiero gestionar IPs permitidas mediante alta, reemplazo, borrado e importación.

### HU-05

Como administrador, quiero gestionar dominios permitidos mediante alta, reemplazo, borrado e importación.

### HU-06

Como administrador, quiero crear usuarios de proxy desde un formulario directo.

### HU-07

Como administrador, quiero probar ACLs indicando IP, dominio, fecha/hora y usuario.

### HU-08

Como administrador, quiero validar la configuración de Squid antes de reconfigurar.

### HU-09

Como administrador, quiero reconfigurar Squid desde la interfaz.

### HU-10

Como administrador, quiero consultar y restaurar backups.

### HU-11

Como administrador, quiero consultar auditoría técnica y humana.

### HU-12

Como administrador, quiero ver un estado global y por servidor.

### HU-13

Como administrador, quiero acceder con Authentik cuando esté disponible y con login de emergencia cuando no lo esté.

### HU-14

Como administrador, quiero que un servidor desactivado bloquee toda operación excepto su reactivación.

### HU-15

Como responsable de seguridad, quiero que la API key técnica nunca llegue al navegador.

### HU-16

Como responsable de trazabilidad, quiero que las acciones registren el usuario humano real además de la API key técnica.

------

## 29. Puntos pendientes explícitos

Los únicos puntos que pueden quedar pendientes de implementación backend son:

1. persistir y exponer en auditoría:
   - `actorUsername`
   - `actorUid`
   - `actorAuthType`
2. aceptar y documentar esas cabeceras internas:
   - `x-actor-username`
   - `x-actor-uid`
   - `x-actor-auth-type`

Si esto se implementa, el sistema quedará cerrado de forma consistente también en auditoría humana.

------

## 30. Resumen ejecutivo final

La aplicación frontend será un panel técnico multi-servidor implementado en SvelteKit, con Tailwind y DaisyUI, que utilizará:

- Authentik como autenticación principal de la interfaz
- login de emergencia como fallback
- SvelteKit como BFF/proxy
- una única `x-api-key` técnica hacia el backend
- trazabilidad humana añadida desde SvelteKit al backend
- selector obligatorio de servidor
- bloqueo operativo cuando el servidor esté desactivado
- módulos completos para servidores, IPs, dominios, usuarios, ACL, backups, auditoría y estado

El navegador nunca hablará directamente con el backend técnico, y la interfaz priorizará claridad, densidad operativa y trazabilidad.

Con esto, para mí la especificación funcional/técnica de frontend ya queda cerrada. El único remate real sería que backend añada los campos de auditoría humana si todavía no los tiene.
