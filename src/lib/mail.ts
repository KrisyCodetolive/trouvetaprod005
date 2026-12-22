import { readFile } from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";

const DIR = path.join(process.cwd(), "emails");

export const mailConfigured = () => Boolean(process.env.SMTP_HOST);

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Les noms viennent de visiteurs : on les échappe avant de les mettre dans le HTML. */
function fill(html: string, vars: Record<string, string>) {
  return html.replace(/\{\{(\w+)\}\}/g, (_, k) => (k in vars ? esc(vars[k]) : ""));
}

export type Template = "bienvenue" | "invitation";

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
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true", // true = port 465
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  }));
}

/** Envoie un mail. Lève une erreur claire si le SMTP n'est pas configuré ou refuse. */
export async function sendTemplate(template: Template, to: string, name: string, extra: Record<string, string> = {}) {
  if (!mailConfigured()) throw new Error("SMTP non configuré (SMTP_HOST manquant).");
  const prenom = name.trim().split(/\s+/)[0] ?? name;
  const { html, subject, text } = await renderEmail(template, { prenom, nom: name, ...extra });
  await getTransport().sendMail({
    from: process.env.MAIL_FROM ?? "TrouveTaprod <no-reply@localhost>",
    to,
    subject,
    html,
    text,
    attachments: ["logo", "vinyle", ...(template === "invitation" ? ["arrow-right"] : [])].map((cid) => ({
      filename: `${cid}.png`, path: path.join(DIR, `${cid}.png`), cid,
    })),
  });
}
