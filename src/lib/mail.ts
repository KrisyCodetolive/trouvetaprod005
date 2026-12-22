import { readFile } from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";

const DIR = path.join(process.cwd(), "emails");

const gmailUser = process.env.GMAIL_USER?.trim();
const gmailPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
const gmail = Boolean(gmailUser || gmailPassword);
const sender = gmail ? { name: "TrouveTaprod", address: gmailUser ?? "" } : process.env.MAIL_FROM;

export function mailConfig() {
  const custom = !gmail && Boolean(process.env.SMTP_HOST || sender || process.env.SMTP_USER || process.env.SMTP_PASS);
  const missing: string[] = [];
  if (custom) {
    if (!process.env.SMTP_HOST?.trim()) missing.push("SMTP_HOST");
    if (!sender) missing.push("MAIL_FROM");
    if (process.env.SMTP_USER && !process.env.SMTP_PASS) missing.push("SMTP_PASS");
    if (!process.env.SMTP_USER && process.env.SMTP_PASS) missing.push("SMTP_USER");
  } else {
    if (!gmailUser) missing.push("GMAIL_USER");
    if (!gmailPassword) missing.push("GMAIL_APP_PASSWORD");
  }
  return { provider: custom ? "SMTP" : "Gmail", missing, ready: missing.length === 0 };
}

export async function verifyMail() {
  if (!mailConfig().ready) throw new Error("Configuration de messagerie incomplète.");
  return getTransport().verify();
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Les noms viennent de visiteurs : on les échappe avant de les mettre dans le HTML. */
function fill(html: string, vars: Record<string, string>) {
  return html.replace(/\{\{(\w+)\}\}/g, (_, k) => (k in vars ? esc(vars[k]) : ""));
}

export type Template = "bienvenue";

/** Lit le fichier HTML éditable, remplace les variables ; le sujet est la balise <title>. */
export async function renderEmail(template: Template, vars: Record<string, string>) {
  const html = fill((await readFile(path.join(DIR, `${template}.html`), "utf8")).replace(/<!--[\s\S]*?-->/g, ""), vars);
  const subject = (/<title>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "TrouveTaprod").replace(/&#39;/g, "'").trim();
  const text = html
    .replace(/<(style|head)[\s\S]*?<\/\1>/gi, "")
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, "$2 : $1")
    .replace(/<\/(p|h1|tr|div)>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/^[ \t]+/gm, "")
    .replace(/&#39;/g, "'").replace(/&amp;/g, "&")
    .replace(/\n{3,}/g, "\n\n").trim();
  return { html, subject, text };
}

let transport: ReturnType<typeof nodemailer.createTransport> | undefined;
function getTransport() {
  return (transport ??= nodemailer.createTransport({
    host: gmail ? "smtp.gmail.com" : process.env.SMTP_HOST,
    port: gmail ? 465 : Number(process.env.SMTP_PORT ?? 587),
    secure: gmail || process.env.SMTP_SECURE === "true", // true = port 465
    auth: gmail ? { user: gmailUser, pass: gmailPassword } : process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  }));
}

/** Envoie un mail. Lève une erreur claire si le SMTP n'est pas configuré ou refuse. */
export async function sendTemplate(template: Template, to: string, name: string, extra: Record<string, string> = {}) {
  if (!mailConfig().ready) throw new Error("Configuration de messagerie incomplète.");
  const prenom = name.trim().split(/\s+/)[0] ?? name;
  const { html, subject, text } = await renderEmail(template, { prenom, nom: name, ...extra });
  await getTransport().sendMail({
    from: sender,
    to,
    subject,
    html,
    text,
    attachments: ["logo", "vinyle"].map((cid) => ({
      filename: `${cid}.png`, path: path.join(DIR, `${cid}.png`), cid,
    })),
  });
}
