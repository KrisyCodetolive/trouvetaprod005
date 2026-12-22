// La connexion et les invitations utilisent la même origine publique.
export function publicOrigin(): string | undefined {
  const values = [process.env.APP_URL, process.env.BETTER_AUTH_URL];
  for (const value of values) {
    const raw = value?.trim().replace(/^(['"])(.*)\1$/, "$2");
    if (!raw) continue;
    const bareDomain = /^(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?\/?$/i.test(raw);
    const candidate = bareDomain ? "https://" + raw : raw;
    if (!/^https?:\/\/[^/\s]+\/?$/i.test(candidate) || !URL.canParse(candidate)) continue;
    const url = new URL(candidate);
    if (!url.username && !url.password && !url.search && !url.hash) return url.origin;
  }
  if (values.some(Boolean)) {
    throw new Error("APP_URL ou BETTER_AUTH_URL invalide. Indiquez l’origine publique complète, par exemple https://app.example.org");
  }
}
