import express from "express";
import { getDb } from "./db.js";

// ── Config por recurso (derivada de la semántica del mock de vue-test-bot/src/__mock__) ──
export const RESOURCES = {
  users: {
    idNumeric: true,
    searchFields: ["name", "email", "address", "phone"],
    sortKey: "createAt",
    statusField: "status",
    writable: { post: true, put: true, delete: true },
    onCreate: async (doc, col) => {
      doc.id = await nextNumericId(col);
      doc.createAt = doc.createAt || new Date().toDateString();
      doc.image = doc.image || "/images/users/14.jpg";
    },
  },
  orders: {
    idNumeric: false,
    searchFields: ["invoiceId", "customer.name"],
    sortKey: "createAt",
    statusField: "status",
    extraFilters: { payment: "payment.paymentMethod" },
    writable: { patch: true },
  },
  products: {
    idNumeric: true,
    searchFields: ["title", "category"],
    sortKey: "createdAt",
    statusField: "status",
    writable: { post: true, put: true, delete: true },
  },
  invoices: {
    idNumeric: false,
    searchFields: ["customer.name", "billingAddress.address", "id", "dueDate", "totalAmount"],
    sortKey: "issueDate",
    statusField: "status",
    writable: { post: true, put: true, delete: true },
    onCreate: async (doc, col) => {
      doc.id = await nextNumericId(col);
      const users = await getDb().collection("users").find({}, { projection: { _id: 0 } }).toArray();
      const u = users[Math.floor(Math.random() * users.length)] || {};
      doc.customer = { id: u.id, name: u.name, image: u.image };
    },
  },
  contact: {
    idNumeric: true,
    searchFields: ["name", "email", "subject"],
    sortKey: "createdAt",
    writable: { post: true },
    onCreate: async (doc, col) => {
      doc.id = doc.id ?? (await nextNumericId(col));
      doc.createdAt = doc.createdAt || new Date().toISOString();
    },
  },
};

const LIMIT = 10;

function getPath(obj, path) {
  return path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

// Filtra (search/status/extra), ordena por fecha desc y pagina. PURA (no toca Mongo) para
// poder testearla con los arrays de seed sin levantar la DB. Replica el mock exactamente.
export function queryList(items, cfg, query) {
  let list = [...items];

  if (query.search) {
    const s = String(query.search).toLowerCase();
    list = list.filter((it) =>
      cfg.searchFields.some((f) => {
        const v = getPath(it, f);
        return v != null && String(v).toLowerCase().includes(s);
      })
    );
  }
  if (query.status && cfg.statusField) {
    const st = String(query.status).toLowerCase();
    list = list.filter((it) => String(getPath(it, cfg.statusField) ?? "").toLowerCase() === st);
  }
  if (cfg.extraFilters) {
    for (const [param, field] of Object.entries(cfg.extraFilters)) {
      if (query[param]) list = list.filter((it) => getPath(it, field) === query[param]);
    }
  }
  if (cfg.sortKey) {
    list.sort((a, b) =>
      new Date(getPath(a, cfg.sortKey)) > new Date(getPath(b, cfg.sortKey)) ? -1 : 1
    );
  }

  const page = query.page ? +query.page : 1;
  const offset = (page - 1) * LIMIT;
  const total = list.length;
  const totalPages = Math.ceil(total / LIMIT);
  const lastOffset = offset + LIMIT;
  return {
    data: list.slice(offset, lastOffset),
    meta: {
      page,
      total,
      totalPages,
      firstIndex: offset,
      lastIndex: total > lastOffset ? lastOffset : total,
    },
  };
}

// Filtro de Mongo por `id` robusto a id numérico o string (algunos recursos mezclan).
function idFilter(cfg, raw) {
  if (cfg.idNumeric) return { id: +raw };
  const n = Number(raw);
  return Number.isNaN(n) ? { id: raw } : { id: { $in: [raw, n] } };
}

async function nextNumericId(col) {
  const docs = await col.find({}, { projection: { id: 1, _id: 0 } }).toArray();
  return docs.reduce((m, d) => (Number(d.id) > m ? Number(d.id) : m), 0) + 1;
}

const singular = (name) => name.replace(/s$/, "");

// Construye el router de un recurso. El front usa query params (?id, ?page, ?search...),
// igual que el mock, así que LIST y GET-by-id viven en la misma ruta "/".
export function resourceRouter(name, cfg) {
  const router = express.Router();
  const coll = () => getDb().collection(name);
  const key = singular(name);

  router.get("/", async (req, res) => {
    try {
      const col = coll();
      if (req.query.id != null) {
        const doc = await col.findOne(idFilter(cfg, req.query.id), { projection: { _id: 0 } });
        return res.json(doc ?? false);
      }
      const items = await col.find({}, { projection: { _id: 0 } }).toArray();
      const { data, meta } = queryList(items, cfg, req.query);
      return res.json({ [name]: data, meta });
    } catch (e) {
      res.status(500).json({ message: e.message });
    }
  });

  if (cfg.writable?.post) {
    router.post("/", async (req, res) => {
      try {
        const col = coll();
        const doc = { ...req.body };
        if (cfg.onCreate) await cfg.onCreate(doc, col);
        await col.insertOne({ ...doc });
        delete doc._id;
        res.json({ [key]: doc });
      } catch (e) { res.status(500).json({ message: e.message }); }
    });
  }
  if (cfg.writable?.put) {
    router.put("/", async (req, res) => {
      try {
        const col = coll();
        const body = { ...req.body };
        delete body._id;
        await col.replaceOne(idFilter(cfg, body.id), body, { upsert: false });
        res.json({ [key]: body });
      } catch (e) { res.status(500).json({ message: e.message }); }
    });
  }
  if (cfg.writable?.patch) {
    router.patch("/", async (req, res) => {
      try {
        const col = coll();
        if (req.query.id == null) return res.status(400).json({ message: "Invalid request" });
        const existing = await col.findOne(idFilter(cfg, req.query.id), { projection: { _id: 0 } });
        if (!existing) return res.status(404).json({ message: `${key} not found` });
        const merged = { ...existing, ...req.body };
        await col.replaceOne(idFilter(cfg, req.query.id), merged);
        res.json({ [key]: merged });
      } catch (e) { res.status(500).json({ message: e.message }); }
    });
  }
  if (cfg.writable?.delete) {
    router.delete("/", async (req, res) => {
      try {
        const col = coll();
        if (req.query.id == null) return res.status(400).json({ message: "Invalid request" });
        const doc = await col.findOne(idFilter(cfg, req.query.id), { projection: { _id: 0 } });
        if (!doc) return res.status(404).json({ message: `${key} not found` });
        await col.deleteOne(idFilter(cfg, req.query.id));
        res.json({ [key]: doc });
      } catch (e) { res.status(500).json({ message: e.message }); }
    });
  }
  return router;
}
