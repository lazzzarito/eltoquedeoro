// Punto de entrada para Hostinger (Passenger / aplicación Node.js).
// El adaptador standalone de Astro arranca su propio servidor HTTP al
// importarse y usa process.env.PORT, que Hostinger asigna automáticamente.
//
// Archivo de arranque en hPanel: app.js
// Comando de inicio: npm start
//
// El build copia este archivo a dist/app.js. La búsqueda del servidor funciona
// tanto desde la raíz del repositorio como desde la carpeta publicada.
//
// Importante: este archivo no puede usar `await` de nivel superior. Passenger
// lo carga con require() y Node rechaza un módulo ESM asíncrono
// (ERR_REQUIRE_ASYNC_MODULE). El import dinámico arranca el servidor igual.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

process.env.NODE_ENV ||= 'production';

const here = path.dirname(fileURLToPath(import.meta.url));

// En Hostinger el código vive en hbuilds/versions/<id>/nodejs y se reemplaza en
// cada despliegue. Si DATA_DIR queda dentro de hbuilds, la base SQLite se borra
// con cada build. En ese caso la movemos a una carpeta estable del dominio.
const hbuildsMarker = `${path.sep}hbuilds${path.sep}`;
const hbuildsAt = here.indexOf(hbuildsMarker);
if (hbuildsAt !== -1) {
  const domainRoot = here.slice(0, hbuildsAt);
  const configured = process.env.DATA_DIR || '';
  const ephemeral =
    !configured || !path.isAbsolute(configured) || configured.includes(hbuildsMarker);
  if (ephemeral) process.env.DATA_DIR = path.join(domainRoot, 'etdo-data');
}
console.log(`[etdo] DATA_DIR=${process.env.DATA_DIR || './data'}`);

const candidates = [
  path.join(here, 'dist', 'server', 'entry.mjs'),
  path.join(here, 'server', 'entry.mjs'),
];
const entry = candidates.find((candidate) => existsSync(candidate));

if (!entry) {
  console.error(
    'No se encontró el servidor de Astro. Ejecuta "npm run build" antes de arrancar.',
  );
  process.exit(1);
}

import(pathToFileURL(entry).href).catch((error) => {
  console.error('No se pudo arrancar el servidor de Astro.', error);
  process.exit(1);
});
