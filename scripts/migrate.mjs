import { getDb, resetDbForTests } from '../src/lib/db/index.js';
import { config } from '../src/lib/config.js';

const db = await getDb();

if (db.driver === 'sqlite') {
  console.log(`SQLite lista en ${config.dataDir}/etdo.sqlite`);
} else {
  console.log(`MySQL listo en ${config.mysql.host}/${config.mysql.database}`);
}

await resetDbForTests();
