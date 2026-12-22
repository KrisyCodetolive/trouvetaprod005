/** N'accepte que les adresses internes, pour éviter les redirections vers un autre site. */
export const safePath = (p: string | undefined) => (p && /^\/(?![/\\])/.test(p) ? p : "/");
