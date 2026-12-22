const escape = s => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const page = content => `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Liste d’attente · TrouveTaprod</title>
<style>
@font-face{font-family:Inter;src:url(/inter.woff2)}
*{box-sizing:border-box}body{background:#160d25;color:#f7f1ff;font:15px/1.5 Inter,sans-serif;margin:0}
main{max-width:1060px;margin:5vh auto;padding:20px}header,article,nav{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
header,article{justify-content:space-between}a{color:#d6b6ff}h1{font-size:clamp(24px,4vw,38px);margin:0}
button,input,nav a{font:inherit;border-radius:14px;padding:10px 16px;border:0}
button,nav a{cursor:pointer;background:#c4a4f4;color:#190e2c;font-weight:700;text-decoration:none}
article{border-top:1px solid #493362;padding:18px 0;overflow-wrap:anywhere}
article div{flex:1 1 180px;min-width:0}small{color:#d1c2e7}b{color:#d9ff69}
.login{max-width:410px;margin:12vh auto;padding:28px;background:#281840;border-radius:24px}
.login input,.login button{width:100%;margin-top:16px}input{background:#422b60;color:white}
</style></head><body><main>${content}</main></body></html>`;
export const loginPage = failed => page(`<form class="login" action="/backoffice/login" method="post">
<h1>Back-office</h1><p>TrouveTaprod · Liste d’attente</p>
${failed ? '<p role="alert">Mot de passe incorrect.</p>' : ''}
<label>Mot de passe<input required name="password" type="password" autocomplete="current-password"></label>
<button>Entrer</button></form>`);

export const adminPage = (rows, smtp) => page(`
<header><h1>Liste d’attente</h1><nav><a href="/backoffice/export">Exporter CSV</a>
<form method="post" action="/backoffice/logout"><button>Quitter</button></form></nav></header>
<p><b>${rows.length}</b> inscription(s) · ${rows.filter(r => r.sent_at).length} e-mail(s) de bienvenue envoyés</p>
${smtp ? "" : "<p>Envoi suspendu. Configure GMAIL_USER et GMAIL_APP_PASSWORD ou les paramètres SMTP.</p>"}
${rows.map(r => `<article>
<div><strong>${escape(r.name)}</strong><br><a href="mailto:${encodeURIComponent(r.email).replace('%40','@')}">${escape(r.email)}</a></div>
<div><small>${r.consent_at} UTC</small><br>${r.failed ? "Échec de l’envoi" : r.sent_at ? "Bienvenue envoyé" : "En attente"}</div>
${smtp ? `<form method="post" action="/backoffice/resend/${r.id}"><button>${r.sent_at ? "Renvoyer" : "Envoyer"} le mail de bienvenue</button></form>` : ""}
</article>`).join("")}`);
