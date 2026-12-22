import { execFile } from "node:child_process";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
export const STORAGE_DIR = path.resolve(/*turbopackIgnore: true*/ process.env.STORAGE_DIR ?? "./storage");

const AUDIO = [".mp3", ".wav", ".m4a", ".ogg", ".webm", ".aac", ".flac", ".mp4"];

export function filePath(key: string) {
  const full = path.join(/*turbopackIgnore: true*/ STORAGE_DIR, key);
  if (!full.startsWith(STORAGE_DIR + path.sep)) throw new Error("Chemin invalide");
  return full;
}

export class UserError extends Error {}

function checkUpload(file: File, allowed: string[], maxMb: number) {
  const ext = path.extname(file.name).toLowerCase();
  if (!file.size) throw new UserError("Un fichier est manquant.");
  if (!allowed.includes(ext)) throw new UserError(`Format non accepté (${allowed.join(", ")}).`);
  if (file.size > maxMb * 1024 * 1024) throw new UserError(`Fichier trop lourd (maximum ${maxMb} Mo).`);
  return ext;
}

/** Enregistre un fichier vendu (privé). */
export async function savePrivate(file: File, { zip = false } = {}) {
  const ext = checkUpload(file, zip ? [...AUDIO, ".zip"] : AUDIO, 100);
  const key = `private/${crypto.randomUUID()}${ext}`;
  await mkdir(path.dirname(filePath(key)), { recursive: true });
  await writeFile(filePath(key), Buffer.from(await file.arrayBuffer()));
  return key;
}

/** Crée l'extrait public : 60 secondes, MP3 mono 64 kbit/s (environ 0,5 Mo). */
export async function savePreview(file: File) {
  const source = await savePrivate(file);
  const key = `preview/${crypto.randomUUID()}.mp3`;
  await mkdir(path.dirname(filePath(key)), { recursive: true });
  try {
    await run("ffmpeg", ["-v", "error", "-i", filePath(source), "-t", "60", "-vn", "-ac", "1", "-b:a", "64k", filePath(key)], {
      timeout: 60_000,
    });
  } catch {
    throw new UserError("Impossible de lire ce fichier audio.");
  } finally {
    await unlink(filePath(source)).catch(() => {});
  }
  return key;
}
