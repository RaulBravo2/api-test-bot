import { buildApp } from "./app.js";
import { connectDb } from "./db.js";
import { seedIfEmpty } from "./seed.js";

const PORT = process.env.PORT || 4000;
const MONGO_URL =
  process.env.MONGO_URL || process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/uko";

async function start() {
  await connectDb(MONGO_URL);
  const report = await seedIfEmpty();
  console.log("[api-test-bot] seed:", JSON.stringify(report));
  buildApp().listen(PORT, "0.0.0.0", () =>
    console.log(`[api-test-bot] escuchando en 0.0.0.0:${PORT}`)
  );
}

start().catch((e) => {
  console.error("[api-test-bot] fallo al arrancar:", e);
  process.exit(1);
});
