// Punto de entrada para Hostinger (Passenger / aplicación Node.js).
// El adaptador standalone de Astro arranca su propio servidor HTTP al
// importarse y usa process.env.PORT, que Hostinger asigna automáticamente.
//
// Archivo de arranque en hPanel: app.js
// Comando de inicio: npm start
//
// El build copia este archivo a dist/app.js. La búsqueda del servidor funciona
// tanto desde la raíz del repositorio como desde la carpeta publicada.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

process.env.NODE_ENV ||= 'production';

const here = path.dirname(fileURLToPath(import.meta.url));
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

await import(pathToFileURL(entry).href);
