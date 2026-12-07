# El Toque de Oro

Sitio de precios del oro en el mercado informal cubano, con histórico público,
calculadora, blog, mercado entre personas y panel de administración privado.

La aplicación es un único proyecto **Astro 7 en modo SSR** con adaptador Node.
No depende de WordPress, Elementor, PeepSo, Vercel ni de un servicio externo de
base de datos. El repositorio es la fuente de verdad y el despliegue se hace por
Git en Hostinger.

## Qué incluye

- Portada con precio del oro 24K, gráfico histórico de Cuba y comparación
  internacional normalizada.
- Tabla por quilates, calculadora USD/CUP y contexto del mercado.
- Blog en Markdown/MDX dentro del mismo repositorio, principalmente en español,
  con una selección de artículos en inglés.
- Mercado secundario: publicar, editar, pausar, reactivar, eliminar y reportar
  anuncios. Contacto directo por WhatsApp. Sin fotos en esta versión.
- Límite de 3 anuncios activos por usuario y vencimiento automático a los 30 días.
- Acceso con contraseña y un código OTP de un solo uso enviado por correo. El
  registro y el inicio de sesión son flujos separados; también hay recuperación
  de contraseña para cuentas antiguas que solo tenían OTP.
- Panel `/admin` para publicar o programar precios y moderar anuncios.
- Dos PWAs: usuario (`/`) y administración (`/admin/`), con manifiestos,
  service workers y ámbitos separados.
- Interfaz oscura por defecto, opción clara, español e inglés.
- Iconos SVG. Sin emojis en la interfaz.

## Requisitos

- Node.js **22.13 o superior**.
- npm.
- En producción: Hostinger Business con aplicación Node.js y un buzón SMTP.

## Desarrollo local

```powershell
npm install
Copy-Item .env.example .env
npm run db:migrate
npm run dev
```

Abre `http://localhost:4321`.

Con `AUTH_DEV_SHOW_CODE=true`, el código OTP se muestra en la respuesta de la API
y en la consola del servidor. Está desactivado por defecto y nunca se activa en
producción. No actives esa variable en producción.

Comandos útiles:

```powershell
npm test          # pruebas de OTP, sesiones, precios, anuncios y límites
npm run check     # comprobación de tipos y plantillas
npm run build     # compila el servidor en dist/
npm start         # arranca el servidor compilado
npm run db:migrate
npm run seed:demo # datos de ejemplo: precios, blog, cuentas y anuncios
npm run icons     # regenera los iconos PWA desde public/logo-bg.webp
npm run photos:blog # vuelve a descargar y preparar las fotos del blog
```

`seed:demo` restablece la tabla de precios y los anuncios de demostración. En
producción exige `SEED_DEMO_CONFIRM=1`.

Las fotos del blog viven en `public/blog/` (WebP 1000×667). Son imágenes reales
CC0 o de dominio público; el crédito y la fuente de cada archivo están en
`public/blog/credits.json`. `scripts/blog-photo-sources.json` guarda el listado
de origen y `scripts/fetch-blog-photos.mjs` regenera las imágenes y el manifiesto
`src/lib/blog-photos.mjs` que asigna una foto distinta a cada artículo según sus
etiquetas.

## Variables de entorno

Copia `.env.example` y completa los valores. En Hostinger se configuran en el
panel de la aplicación Node, no dentro del repositorio.

| Variable | Obligatoria | Uso |
|---|---|---|
| `SITE_URL` | No | URL pública sin barra final. Por defecto `https://eltoquedeoro.com`. |
| `SESSION_SECRET` | Sí en producción | Secreto para sesiones. Cadena larga y aleatoria. |
| `OTP_PEPPER` | Sí en producción | Secreto HMAC para los códigos OTP. |
| `DATA_DIR` | No | Carpeta de datos SQLite. Por defecto `./data`. |
| `DB_DRIVER` | No | `sqlite` (defecto) o `mysql`. |
| `DB_HOST` | Si `DB_DRIVER=mysql` | Host de MySQL/MariaDB. |
| `DB_PORT` | No | Puerto MySQL. Por defecto `3306`. |
| `DB_NAME` | Si `DB_DRIVER=mysql` | Nombre de la base de datos. |
| `DB_USER` | Si `DB_DRIVER=mysql` | Usuario de la base de datos. |
| `DB_PASS` | Si `DB_DRIVER=mysql` | Contraseña de la base de datos. |
| `DB_SSL` | No | `true` si el proveedor exige TLS. |
| `DB_POOL_SIZE` | No | Conexiones simultáneas. Por defecto `10`. |
| `SMTP_HOST` | Sí para enviar OTP | Servidor SMTP del buzón de Hostinger. |
| `SMTP_PORT` | No | Por defecto `465`. |
| `SMTP_SECURE` | No | `true` para TLS directo. |
| `SMTP_USER` | Sí para enviar OTP | Usuario del buzón. |
| `SMTP_PASS` | Sí para enviar OTP | Contraseña del buzón. |
| `SMTP_FROM` | No | Remitente visible. |
| `CONTACT_EMAIL` | No | Destino del formulario de contacto. Por defecto `hola@eltoquedeoro.com`. |
| `VAPID_PUBLIC_KEY` | No | Clave pública para notificaciones push. |
| `VAPID_PRIVATE_KEY` | No | Clave privada para notificaciones push. |
| `VAPID_SUBJECT` | No | Contacto VAPID, normalmente `mailto:...`. |
| `CRON_SECRET` | Sí en producción | Protege `/api/cron`. |
| `AUTH_DEV_SHOW_CODE` | No | Solo desarrollo. Muestra el OTP. |
| `SESSION_DAYS` | No | Duración de sesión. Por defecto `30` días. |
| `OTP_TTL_MINUTES` | No | Vigencia del OTP. Por defecto `10` minutos. |
| `OTP_MAX_PER_EMAIL_HOUR` | No | Solicitudes por correo y hora. Por defecto `5`. |
| `OTP_MAX_PER_IP_HOUR` | No | Solicitudes por IP y hora. Por defecto `20`. |

Genera secretos con algo como:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

## Base de datos

La misma capa de datos funciona con SQLite y MySQL/MariaDB.

- **SQLite** es el modo local y el valor por defecto. No requiere instalar nada.
  El archivo vive en `DATA_DIR/etdo.sqlite`.
- **MySQL/MariaDB** se activa con `DB_DRIVER=mysql` y las variables `DB_*`.
  El adaptador crea las tablas y aplica las migraciones al arrancar.

El esquema canónico está en `src/lib/db/schema.js` y se comparte entre la
aplicación, las pruebas y `scripts/migrate.mjs`.

En producción se recomienda MySQL si el hosting puede reconstruir el sistema de
archivos de la aplicación. Si se usa SQLite, `DATA_DIR` debe apuntar a una
carpeta persistente y respaldarse con frecuencia.

> El adaptador MySQL está implementado y compila, pero la conexión real debe
> validarse una vez contra la base de datos de Hostinger antes de la salida a
> producción.

## Acceso y OTP

1. El usuario escribe su correo.
2. Se genera un código de 6 caracteres alfanuméricos, con al menos una letra y
   un número.
3. El código se guarda como HMAC con `OTP_PEPPER`; nunca en texto plano.
4. El índice único sobre `code_hash` garantiza que un código no se repita jamás.
5. El código caduca a los 10 minutos, sirve una sola vez y admite 5 intentos.
6. El correo se encola en la tabla `jobs` y se envía por SMTP mediante cron.

No se usa Supabase, Firebase, Resend, SendGrid ni otro servicio externo. El
buzón de Hostinger y `nodemailer` son suficientes.

### Único administrador

El administrador se crea desde el servidor, nunca desde la web y nunca con un
correo escrito en el repositorio:

```bash
ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run admin:create
```

También acepta `ADMIN_PASSWORD_HASH` (formato `scrypt$...`) o el modo `--hash`
para generar el hash por separado. El script deja una sola cuenta con rol
`admin`, retira el rol a cualquier otra y revoca sus sesiones.

El panel devuelve `401` sin sesión y `403` para usuarios normales.

## Cron

El endpoint `GET /api/cron` publica precios programados, vence anuncios, procesa
la cola de correo, actualiza la referencia internacional del oro y envía el
resumen diario. En producción exige el secreto.

Configura una tarea cada minuto en Hostinger:

```bash
curl -fsS "https://eltoquedeoro.com/api/cron?secret=TU_CRON_SECRET&task=all"
```

También se puede enviar la cabecera `x-cron-secret`. Nunca publiques el secreto
en el repositorio.

## Correo y entregabilidad

Configura el buzón en Hostinger y usa sus datos SMTP. Después añade en el DNS:

- **SPF** autorizando al servidor de Hostinger.
- **DKIM** con la clave que proporcione Hostinger.
- **DMARC** con una política inicial `p=none`, y endurecerla cuando los envíos
  estén estables.

Sin SPF, DKIM y DMARC los códigos de acceso pueden acabar en spam.

## Despliegue en Hostinger

1. Sube el repositorio a GitHub. La rama de producción es `main`.
2. En hPanel crea una aplicación Node.js para el dominio.
3. Configura:
   - Versión de Node: 22 o superior.
   - Variable `NODE_ENV=production`.
   - Comando de instalación: `npm ci`.
   - Comando de compilación: `npm run build`.
   - Archivo de arranque: `app.js`.
   - Comando de inicio: `npm start`.
4. Añade todas las variables de entorno del apartado anterior.
5. Activa el despliegue automático desde GitHub si el plan lo permite.
6. Ejecuta las migraciones una vez o deja que el arranque las aplique.
7. Configura el cron cada minuto.
8. Comprueba `/api/health`, `/`, `/en`, `/mercado`, `/admin`, `/robots.txt`,
   `/sitemap-index.xml` y los dos manifiestos.

El servidor escucha `PORT` y `HOST`; no hace falta hardcodear el puerto.
`app.js` solo importa `dist/server/entry.mjs`, que arranca el servidor standalone
de Astro con el `PORT` que asigna Hostinger.

### Si el dominio devuelve 403

Un 403 de Hostinger (`Server: hcdn`) con `/robots.txt` en 404 significa que el
dominio está sirviendo una carpeta vacía o un sitio estático, no la aplicación
Node.js. GitHub no compila ni arranca Astro: hay que crear la app Node.js en
hPanel, ejecutar `npm ci && npm run build` y reiniciar. La guía completa con
diagnóstico y checklist está en [HOSTINGER.md](HOSTINGER.md).

### Datos persistentes

- SQLite: `DATA_DIR` debe quedar fuera de la carpeta que se reemplaza en cada
  despliegue. Haz copia de `etdo.sqlite` antes de migrar.
- MySQL: la base de datos es independiente del despliegue. Es la opción más
  segura para producción.

### Validación de MySQL en Hostinger

El adaptador está probado contra SQLite; la primera conexión real a MySQL debe
hacerse en el hosting antes de abrir el sitio al público.

1. Crea la base de datos y un usuario con permisos sobre ella en hPanel.
2. Configura `DB_DRIVER=mysql` y las variables `DB_HOST`, `DB_NAME`, `DB_USER` y
   `DB_PASS`. Usa `DB_SSL=true` si el proveedor lo exige.
3. Ejecuta `npm run db:migrate` y confirma que no hay errores.
4. Verifica que existan las tablas `users`, `sessions`, `otp_codes`, `prices`,
   `listings`, `reports`, `notification_prefs`, `push_subscriptions`, `jobs`,
   `rate_limits`, `audit_log` y `settings`.
5. Haz el recorrido completo: solicitar OTP, entrar, publicar un precio, crear y
   editar un anuncio, reportar otro anuncio y cerrar sesión.
6. Reinicia la aplicación y comprueba que los datos siguen ahí.

Si el hosting no permite conexiones MySQL desde la aplicación, mantén SQLite con
`DATA_DIR` en una carpeta persistente y respalda el archivo con frecuencia.

## PWAs

- Usuario: manifiesto `/manifest.webmanifest`, service worker `/sw.js`, ámbito `/`.
- Administración: manifiesto `/admin/manifest.webmanifest`, service worker
  `/admin/sw.js`, ámbito `/admin/`.

Los service workers no cachean HTML. El de administración existe para el
manifiesto y las notificaciones, no para guardar el panel offline.

## Tests y verificación

```powershell
npm test
npm run check
npm run build
```

El smoke test manual del servidor compilado cubre rutas públicas, canonical y
hreflang, manifiestos, service workers, `/admin` con `401/403/200`, OTP, perfil,
precios, anuncios, reportes y cierre de sesión.

## Estructura

```
src/
  components/        UI de portada, mercado, auth y administración
  content/blog/      Markdown/MDX en español e inglés
  layouts/           Layout base, SEO, PWA y navegación
  lib/
    db/              Adaptador SQLite/MySQL y esquema canónico
    auth.js          Sesiones y usuarios
    otp.js           Códigos de acceso
    prices.js        Precios, histórico y programación
    listings.js      Mercado y moderación
    mail.js          Cola SMTP
    notifications.js Preferencias y avisos
  pages/             Rutas SSR y API
  middleware.js      Sesión y cabeceras de seguridad
public/
  js/                Gráfico, tema y PWA
  icons/             Iconos de las dos PWAs (desde logo-bg.webp)
  blog/              Fotos reales del blog y credits.json
  logo-bg.webp       Logo cuadrado con fondo naranja (origen de los iconos)
  sw.js
  admin/sw.js
scripts/             Migración, datos, iconos y fotos
tests/               Pruebas de Node
app.js               Punto de entrada para Hostinger
HOSTINGER.md         Guía de despliegue y diagnóstico del 403
```

## Mover el repositorio a otra cuenta

Si el repositorio se mueve a `lazzzarito/eltoquedeoro`, primero comprueba que
la cuenta autenticada es la correcta y que el repositorio existe:

```powershell
gh auth status
git remote -v
```

`gh` es opcional: si no lo tienes instalado, abre el repositorio en GitHub y
confirma que está vacío y que tu cuenta tiene permiso de escritura. Después:

```powershell
git remote add origin https://github.com/lazzzarito/eltoquedeoro.git
git branch -M main
git push -u origin main
```

Si `origin` ya existe, usa `git remote set-url origin ...` en lugar de `add`.
Estos comandos crean una copia en la cuenta nueva; no transfieren la propiedad
del repositorio original. No borres el remoto `cliente` hasta confirmar que el
nuevo repositorio tiene todo el historial y que el despliegue ya apunta a él.
