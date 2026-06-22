import { MongoClient } from "mongodb";

let _db = null;

// Conecta a Mongo y cachea la instancia de Db. Respeta la base del connection string;
// con MONGO_DB se puede forzar otra (útil para el modo "Mongo compartida" con base por PR).
export async function connectDb(uri) {
  const client = new MongoClient(uri);
  await client.connect();
  _db = process.env.MONGO_DB ? client.db(process.env.MONGO_DB) : client.db();
  return _db;
}

export function getDb() {
  if (!_db) throw new Error("DB sin inicializar: llamá connectDb() primero.");
  return _db;
}

// Hook para tests: inyecta una DB (real o falsa) sin pasar por connectDb().
export function setDb(db) {
  _db = db;
}
