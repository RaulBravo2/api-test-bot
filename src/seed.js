import { seedCollections } from "../seed/index.js";
import { getDb } from "./db.js";

// Siembra cada colección SOLO si está vacía (idempotente). Como la Mongo de cada preview
// arranca vacía, esto la llena en el primer arranque del PR environment. Si ya tiene datos
// (p. ej. Mongo compartida ya sembrada), no toca nada.
export async function seedIfEmpty() {
  const db = getDb();
  const report = {};
  for (const [name, docs] of Object.entries(seedCollections)) {
    const col = db.collection(name);
    const count = await col.countDocuments();
    if (count === 0 && docs.length) {
      // Copias para no mutar los arrays importados (insertMany agrega _id).
      await col.insertMany(docs.map((d) => ({ ...d })));
      report[name] = `seeded ${docs.length}`;
    } else {
      report[name] = `skip (${count})`;
    }
  }
  return report;
}
