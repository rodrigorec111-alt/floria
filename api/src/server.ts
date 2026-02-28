import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";

dotenv.config();

const app = express();
app.use(express.json());

const prisma = new PrismaClient();

const corsOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map(s => s.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);
    if (corsOrigins.length === 0) return cb(null, true);
    return corsOrigins.includes(origin) ? cb(null, true) : cb(new Error("CORS blocked"));
  }
}));

app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true, db: "connected" });
  } catch (e: any) {
    res.status(500).json({ ok: false, db: "failed", error: e?.message || String(e) });
  }
});

app.get("/api/products", async (_req, res) => {
  const items = await prisma.productBase.findMany();
  res.json(items);
});

const port = Number(process.env.PORT || 3001);

async function start() {
  await prisma.$connect();
  console.log("DB connected");
  app.listen(port, () => console.log(`API listening on ${port}`));
}

start().catch((e) => {
  console.error("Startup error:", e);
  process.exit(1);
});
