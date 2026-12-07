// Copia el arranque de Hostinger dentro de dist/ para que el archivo publicado
// como public_html/app.js exista. Hostinger publica el contenido de dist/ en la
// raíz del sitio y busca allí el entry file configurado en hPanel.
import { copyFile, mkdir } from 'node:fs/promises';

await mkdir('dist', { recursive: true });
await copyFile('app.js', 'dist/app.js');
console.log('Copiado app.js a dist/app.js');
