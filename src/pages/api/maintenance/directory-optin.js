// Ruta temporal de mantenimiento: publica las cuentas demo verificadas en el
// directorio. Se elimina en cuanto termine la operación.
import { setDirectoryOptIn } from '../../../lib/auth.js';
import { q } from '../../../lib/db/index.js';

export const prerender = false;

const TOKEN = '8f3c1d7a54b92e60c1aa7d4f0b6e93d2c85f41ab7e0d6924';
const ENTRIES = [
  {
    email: 'joyeria@demo.eltoquedeoro.com',
    bio: 'Joyería en La Habana. Compra y venta de oro, revisión de piezas y reparaciones sencillas. Atendemos con cita por WhatsApp.',
  },
  {
    email: 'comprador@demo.eltoquedeoro.com',
    bio: 'Comprador de oro en Matanzas. Recibo cadenas, anillos, monedas y piezas rotas de 8K a 24K. Peso a la vista y pago en el momento.',
  },
  {
    email: 'vendedor@demo.eltoquedeoro.com',
    bio: 'Vendo oro y plata de segunda mano en Villa Clara. Cada pieza se entrega con el peso comprobado. Consultas y envíos por WhatsApp.',
  },
  {
    email: 'mineria@demo.eltoquedeoro.com',
    bio: 'Equipo de mineros en Holguín. Venta de oro en bruto y material seleccionado. Coordinamos entrega y revisión de peso en persona.',
  },
  {
    email: 'coleccionista@demo.eltoquedeoro.com',
    bio: 'Coleccionista en Camagüey. Compra, venta e identificación de monedas, medallas y piezas antiguas de oro y plata. Cita previa por WhatsApp.',
  },
  {
    email: 'inversor@demo.eltoquedeoro.com',
    bio: 'Compra de oro para inversión en La Habana. Lotes pequeños y medianos, con revisión de pureza y precio según la tasa del día.',
  },
  {
    email: 'empeno@demo.eltoquedeoro.com',
    bio: 'Casa de empeño en Santiago de Cuba. Préstamos con oro como garantía y compra de piezas. Explicamos las condiciones antes de firmar.',
  },
  {
    email: 'fundicion@demo.eltoquedeoro.com',
    bio: 'Fundición en Cienfuegos. Compra de oro para refinación y análisis de pureza. Recibimos piezas rotas y material de recuperación.',
  },
];

export async function POST({ request }) {
  if (request.headers.get('x-maintenance-token') !== TOKEN) {
    return new Response('Not found', { status: 404 });
  }

  const emails = ENTRIES.map((entry) => entry.email);
  const placeholders = emails.map(() => '?').join(', ');
  const users = await q.all(
    `SELECT id, email FROM users WHERE email IN (${placeholders})`,
    emails,
  );
  const byEmail = new Map(users.map((user) => [user.email, user.id]));

  const results = [];
  for (const entry of ENTRIES) {
    const id = byEmail.get(entry.email);
    if (!id) {
      results.push({ email: entry.email, ok: false, error: 'not_found' });
      continue;
    }
    const result = await setDirectoryOptIn(id, { optIn: true, bio: entry.bio });
    results.push(
      result.ok
        ? { email: entry.email, ok: true }
        : { email: entry.email, ok: false, error: result.error },
    );
  }

  return new Response(JSON.stringify({ ok: true, results }, null, 2), {
    status: 200,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}
