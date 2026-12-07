# Despliegue en Hostinger (Astro SSR)

Esta guía explica cómo publicar El Toque de Oro en Hostinger y cómo diagnosticar
el error **403** que aparece cuando el dominio todavía no está conectado a la
aplicación Node.js.

## Por qué aparece el 403

El 403 que devuelve Hostinger (`Server: hcdn`, cabecera `panel: hpanel`) no lo
genera Astro. Es la capa web de Hostinger respondiendo por el dominio antes de
llegar a la aplicación. Las pruebas que lo confirman:

| Ruta | Respuesta observada |
|---|---|
| `/` | 403 de Hostinger |
| `/en`, `/robots.txt`, `/package.json`, `/src/...`, `/dist/...` | 404 |
| `/.env` | 403 |

Ese patrón significa que el dominio está sirviendo una carpeta vacía (o un
sitio estático sin `index`) y **no** una aplicación Node.js. Subir el código a
GitHub no compila Astro ni arranca `dist/server/entry.mjs`: GitHub solo guarda
el código. En Hostinger hay que crear/asignar la aplicación Node.js, ejecutar
`npm ci && npm run build` y arrancar el servidor.

## Requisitos

- Plan Hostinger Business o superior con **Node.js** disponible.
- Node.js **22.13 o superior** en hPanel.
- Repositorio en GitHub, rama `main`.
- Un buzón SMTP de Hostinger para los códigos OTP (recomendado).
- Base de datos MySQL de Hostinger (recomendado) o SQLite con `DATA_DIR`
  persistente.

## 1. Crear la aplicación Node.js

1. Entra en **hPanel → Websites → eltoquedeoro.com → Advanced → Node.js**.
2. Crea una aplicación con estos valores:
   - **Node.js version:** 22 (o superior).
   - **Application root:** la carpeta donde se clona el repositorio, por ejemplo
     `domains/eltoquedeoro.com/app`.
   - **Application URL:** `https://eltoquedeoro.com` (y `www` si lo usas).
   - **Application startup file:** `app.js`.
   - **Start command:** `npm start`.
3. En **Environment variables** añade las variables de `.env.example`. Como
   mínimo:

```env
NODE_ENV=production
SITE_URL=https://eltoquedeoro.com
SESSION_SECRET=<cadena aleatoria larga>
OTP_PEPPER=<otra cadena aleatoria larga>
CRON_SECRET=<cadena aleatoria>
DB_DRIVER=mysql
DB_HOST=localhost
DB_PORT=3306
DB_NAME=<base de datos>
DB_USER=<usuario>
DB_PASS=<contraseña>
SMTP_HOST=smtp.hostinger.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=<buzón>
SMTP_PASS=<contraseña del buzón>
SMTP_FROM=El Toque de Oro <avisos@eltoquedeoro.com>
CONTACT_EMAIL=hola@eltoquedeoro.com
```

No subas `.env` al repositorio. Genera los secretos con:

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

## 2. Subir el código y compilar

Por SSH o con el gestor Git de hPanel:

```bash
cd domains/eltoquedeoro.com/app
git pull origin main
npm ci
npm run build
```

Si Hostinger no ejecuta la compilación automáticamente después de un `git push`,
hazlo manualmente por SSH o añade un hook de despliegue. `dist/` no se versiona:
**si no ejecutas `npm run build`, la aplicación no existe**.

## 3. Arrancar y comprobar

1. En hPanel pulsa **Restart** en la aplicación Node.js.
2. Abre `https://eltoquedeoro.com/api/health`. Debe devolver:

```json
{"ok":true,"app":"el-toque-de-oro","db":"ok","time":"..."}
```

3. Comprueba las rutas principales:

```text
/                    200
/en                  200
/blog                200
/mercado             200
/admin               401 (sin sesión)
/robots.txt          200
/sitemap-index.xml   200
```

Si `/api/health` responde 404 pero `/` responde 403, el dominio sigue apuntando
al hosting estático: revisa que la aplicación Node.js esté asignada al dominio
y que no haya un sitio estático/parking ocupando la raíz.

## 4. Base de datos y datos persistentes

### MySQL (recomendado)

1. Crea la base de datos y el usuario en **hPanel → Databases → MySQL**.
2. Asigna el usuario a la base de datos con todos los permisos.
3. Configura `DB_DRIVER=mysql` y las variables `DB_*`.
4. Ejecuta una vez:

```bash
npm run db:migrate
```

5. Si quieres datos de demostración (solo en un entorno de prueba):

```bash
SEED_DEMO_CONFIRM=1 npm run seed:demo
```

### SQLite

- `DATA_DIR` debe ser una ruta absoluta **fuera** de la carpeta que se reemplaza
  en cada despliegue, por ejemplo `/home/USUARIO/etdo-data`.
- La carpeta debe tener permisos de escritura para el usuario de la aplicación.
- Haz copia de `etdo.sqlite` antes de cada migración.

## 5. Crear el administrador

El administrador no se crea solo y sus credenciales no están en el repositorio.
Ejecuta una vez, con variables de entorno temporales:

```bash
ADMIN_EMAIL='<correo del administrador>' \
ADMIN_PASSWORD='<contraseña elegida>' \
npm run admin:create
```

El script crea o actualiza el único administrador y revoca sesiones anteriores.
No guardes `ADMIN_PASSWORD` en el repositorio ni en el historial de la shell.

## 6. Cron

Configura en **hPanel → Advanced → Cron Jobs** una tarea cada minuto:

```bash
curl -fsS "https://eltoquedeoro.com/api/cron?secret=TU_CRON_SECRET&task=all" >/dev/null
```

El cron actualiza el precio internacional, vence anuncios y procesa la cola de
correo. Sin él, el precio internacional solo se actualiza cuando alguien visita
el sitio y el trabajo de mantenimiento no se ejecuta.

## 7. Diagnóstico rápido

| Síntoma | Causa probable | Solución |
|---|---|---|
| `/` devuelve 403 de `hcdn` | Dominio en hosting estático o carpeta vacía | Asigna la app Node.js al dominio y reinicia |
| `/api/health` 404 | La app no está arrancada o el dominio apunta a otro sitio | Revisa startup file `app.js`, logs y reinicia |
| `/api/health` 503 | La app arranca pero la base de datos falla | Revisa `DB_*`, permisos y logs |
| `Cannot find module dist/server/entry.mjs` | No se ejecutó `npm run build` | Ejecuta `npm ci && npm run build` |
| `EADDRINUSE` | Otro proceso ocupa el puerto | Reinicia la app desde hPanel; no fijes `PORT` a mano |
| OTP no llega | SMTP o DNS mal configurado | Revisa `SMTP_*`, SPF, DKIM y DMARC |
| Sesión se pierde | `SESSION_SECRET` cambia en cada arranque | Usa un secreto fijo y largo |
| Datos desaparecen tras desplegar | SQLite dentro de la carpeta del despliegue | Mueve `DATA_DIR` fuera o usa MySQL |

## 8. Seguridad mínima antes de abrir al público

- [ ] `SESSION_SECRET` y `OTP_PEPPER` largos y distintos.
- [ ] `CRON_SECRET` configurado y el cron usándolo.
- [ ] HTTPS activo y `SITE_URL` con `https://`.
- [ ] `AUTH_DEV_SHOW_CODE` ausente o `false`.
- [ ] Buzón SMTP con SPF, DKIM y DMARC.
- [ ] Administrador creado y contraseña guardada en un gestor de contraseñas.
- [ ] Copia de seguridad de la base de datos.
- [ ] `/api/health` responde `ok: true`.
- [ ] `/admin` responde 401 sin sesión.
