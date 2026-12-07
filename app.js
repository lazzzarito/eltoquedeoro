// Punto de entrada para Hostinger (Passenger / aplicación Node.js).
// El adaptador standalone de Astro arranca su propio servidor HTTP al
// importarse y usa process.env.PORT, que Hostinger asigna automáticamente.
//
// Archivo de arranque en hPanel: app.js
// Comando de inicio: npm start
//
// NODE_ENV se fija antes de cargar el servidor para que las cookies seguras y
// las validaciones de producción estén activas aunque el panel no la defina.
process.env.NODE_ENV ||= 'production';

await import('./dist/server/entry.mjs');
