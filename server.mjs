import express from "express";
import { rateLimit } from "express-rate-limit";
import session from "cookie-session";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { mailConfig, sendTemplate, verifyMail } from "./src/lib/mail.ts";
import { adminPage, loginPage } from "./views.mjs";

const password = process.env.BACKOFFICE_PASSWORD;
if (!password?.trim()) console.warn("Back-office fermé. Définir BACKOFFICE_PASSWORD pour l’activer.");
const smtp = mailConfig();
const directory = process.env.DATA_DIR || "./storage";
mkdirSync(directory, { recursive: true });
const db = new DatabaseSync(join(directory, "waitlist.sqlite"));
db.exec(`CREATE TABLE IF NOT EXISTS reservations (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
  consent_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, sent_at TEXT, failed INTEGER NOT NULL DEFAULT 0
)`);
const app = express();
app.disable("x-powered-by");
app.set("trust proxy", Number(process.env.PROXY_HOPS || 0));
app.use((_req, res, next) => {
  res.set("X-Content-Type-Options", "nosniff");
  res.set("X-Frame-Options", "DENY");
  next();
});
app.get("/health", (_req, res) => res.json({ ...db.prepare("SELECT 1 AS ok").get(), service: "trouvetaprod-waitlist" }));
app.get(["/", "/arrangeur"], (_req, res) => res.sendFile("public/index.html", { root: import.meta.dirname }));
app.use(express.static(join(import.meta.dirname, "public"), { index: false }));
app.use(express.json({ limit: "8kb" }), express.urlencoded({ extended: false, limit: "8kb" }));

const sending = new Set();
function mailFailure(error) {
  if (error.code === "EAUTH") return "auth";
  if (["ETIMEDOUT", "ECONNECTION", "ESOCKET", "EDNS"].includes(error.code)) return "network";
  return "failed";
}

async function welcome(row) {
  if (!smtp.ready) return "missing";
  if (sending.has(row.id)) return "busy";
  sending.add(row.id);
  try {
    await sendTemplate("bienvenue", row.email, row.name);
    db.prepare("UPDATE reservations SET sent_at=CURRENT_TIMESTAMP, failed=0 WHERE id=?").run(row.id);
    return "sent";
  } catch (error) {
    db.prepare("UPDATE reservations SET failed=1 WHERE id=?").run(row.id);
    console.error("Échec SMTP pour la réservation", row.id, error.code);
    return mailFailure(error);
  } finally {
    sending.delete(row.id);
  }
}

const limiter = limit => rateLimit({
  windowMs: 15 * 60 * 1000, limit, standardHeaders: true, legacyHeaders: false,
  message: { error: "Trop de tentatives. Réessaie dans 15 minutes." },
});
app.post("/api/reservations", limiter(30), (req, res) => {
  const { name, email, consent, website } = req.body ?? {};
  const ok = { ok: "Ta place est réservée ! On te préviendra par e-mail dès l’ouverture." };
  if (website) return res.json(ok);
  const display = typeof name === "string" ? name.trim().replace(/\s+/g, " ") : "";
  const address = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (display.length < 2 || display.length > 60 || address.length > 254 ||
      !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[a-z]{2,}$/i.test(address) || consent !== "on") {
    return res.status(400).json({ error: "Vérifie ton nom, ton e-mail et la case de consentement." });
  }
  const row = db.prepare("INSERT INTO reservations(name,email) VALUES (?,?) ON CONFLICT(email) DO NOTHING RETURNING *").get(display, address);
  res.json(ok);
  if (row) void welcome(row);
});

// Les sessions expirent aussi au redémarrage. Aucun second secret à configurer.
const duration = 12 * 3600 * 1000;
app.use("/backoffice", session({
  name: "ttp_admin", keys: [randomBytes(32).toString("hex")], maxAge: duration,
  httpOnly: true, sameSite: "strict", path: "/backoffice",
}), (req, res, next) => {
  res.set("Cache-Control", "no-store");
  res.set("X-Robots-Tag", "noindex, nofollow");
  if (!password?.trim()) return res.status(503).send("Back-office désactivé.");
  if (req.method === "POST" && req.get("sec-fetch-site") === "cross-site") return res.sendStatus(403);
  next();
});
app.post("/backoffice/login", limiter(10), (req, res) => {
  const input = Buffer.from(String(req.body?.password ?? ""));
  const expected = Buffer.from(password);
  if (input.length !== expected.length || !timingSafeEqual(input, expected)) {
    return res.status(401).send(loginPage(true));
  }
  req.session.expires = Date.now() + duration;
  res.redirect(303, "/backoffice");
});
app.use("/backoffice", (req, res, next) => {
  if (req.session.expires > Date.now()) return next();
  if (req.method === "GET" && req.path === "/") return res.send(loginPage(false));
  res.sendStatus(401);
});
app.post("/backoffice/logout", (req, res) => {
  req.session = null;
  res.redirect(303, "/backoffice");
});
const rows = () => db.prepare("SELECT * FROM reservations ORDER BY id DESC").all();
app.get("/backoffice", (req, res) => {
  const result = req.session.result;
  if (result) delete req.session.result;
  res.send(adminPage(rows(), smtp, result, sending));
});
app.post("/backoffice/verify", limiter(15), async (req, res) => {
  try {
    req.session.result = smtp.ready && await verifyMail() ? "verified" : "missing";
  } catch (error) {
    req.session.result = mailFailure(error);
  }
  res.redirect(303, "/backoffice");
});
app.post("/backoffice/resend/:id", async (req, res) => {
  const row = db.prepare("SELECT * FROM reservations WHERE id=?").get(req.params.id);
  if (!row) return res.sendStatus(404);
  req.session.result = await welcome(row);
  res.redirect(303, "/backoffice");
});
app.get("/backoffice/export", (_req, res) => {
  const cell = value => '"' + String(value ?? "").replace(/^[=+@-]/, "'$&").replaceAll('"', '""') + '"';
  const data = rows().map(r => [r.name, r.email, r.consent_at, r.sent_at].map(cell).join(","));
  res.attachment("liste-attente.csv").send("\uFEFFNom,Email,Inscription UTC,Bienvenue UTC\r\n" + data.join("\r\n"));
});
app.listen(Number(process.env.PORT || 80), "0.0.0.0", () => console.log("trouvetaprod-waitlist · SQLite prêt"));
