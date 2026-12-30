import http from "http";
import fs from "fs/promises";
import path from "path";

const PORT = 3010;
const HOST = "127.0.0.1";
const DATA_FILE = path.join(process.cwd(), "data", "cms-data.json");

function json(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(payload),
  });
  res.end(payload);
}

function setCors(req, res) {
  res.setHeader("Access-Control-Allow-Origin", req.headers.origin || "http://localhost:3000");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > 1_000_000) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

async function readDb() {
  const raw = await fs.readFile(DATA_FILE, "utf8");
  return JSON.parse(raw);
}

async function writeDb(db) {
  const tmp = `${DATA_FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmp, DATA_FILE);
}

export function startCmsSaveServer() {
  const server = http.createServer(async (req, res) => {
    setCors(req, res);
    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    const url = req.url?.split("?")[0] ?? "";
    if (url !== "/cms" && url !== "/cms/") {
      json(res, 404, { ok: false, error: "Not found" });
      return;
    }

    if (req.method === "GET") {
      json(res, 200, { ok: true });
      return;
    }

    if (req.method !== "POST") {
      json(res, 405, { ok: false, error: "Method not allowed" });
      return;
    }

    try {
      const payload = JSON.parse((await readBody(req)) || "{}");
      const db = await readDb();
      if (payload.settings && typeof payload.settings === "object") {
        db.settings = {
          ...db.settings,
          ...payload.settings,
          socialLinks: {
            ...(db.settings?.socialLinks ?? {}),
            ...(payload.settings.socialLinks ?? {}),
          },
          address: {
            ...(db.settings?.address ?? {}),
            ...(payload.settings.address ?? {}),
          },
        };
      }
      if (payload.openingHours && typeof payload.openingHours === "object") {
        db.openingHours = payload.openingHours;
      }
      if (payload.navigation && typeof payload.navigation === "object") {
        db.navigation = {
          ...(db.navigation ?? {}),
          ...payload.navigation,
        };
      }
      await writeDb(db);
      json(res, 200, { ok: true });
    } catch (error) {
      json(res, 400, {
        ok: false,
        error: error instanceof Error ? error.message : "Could not save",
      });
    }
  });

  server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      console.warn(`[cms] save API already running on http://${HOST}:${PORT}`);
      return;
    }
    console.warn("[cms] save API failed:", error.message);
  });

  server.listen(PORT, HOST, () => {
    console.log(`[cms] save API on http://${HOST}:${PORT}/cms`);
  });

  return server;
}

if (import.meta.url === `file://${process.argv[1].replaceAll("\\", "/")}` || process.argv[1]?.endsWith("cms-save-server.mjs")) {
  startCmsSaveServer();
}
