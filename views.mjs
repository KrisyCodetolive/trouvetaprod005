const escape = s => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const paths = {
  users: "M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 10a4 4 0 1 0 0-8 4 4 0 1 0 0 8M17 3a4 4 0 0 1 0 7.5M22 20v-2a4 4 0 0 0-3-3.8",
  sent: "M22 11a10 10 0 1 1-6-8M8 11l4 4L22 4",
  pending: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2",
  failed: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 7v6m0 4v-.2",
  export: "M12 3v12m-5-5 5 5 5-5M3 16v4h18v-4",
  exit: "M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5",
  search: "M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6",
  retry: "M3 11a9 9 0 1 1 2 7M3 4v7h7",
  mail: "M2 5h20v14H2zM2 5l10 8L22 5",
  send: "M22 2 15 22l-4-9-9-4Z M11 13 22 2",
};
const icon = key => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
const page = content => `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Back-office · TrouveTaprod</title><link rel="icon" href="/favicon.svg">
<link rel="stylesheet" href="/admin.css"><script defer src="/admin.js"></script>
</head><body>${content}</body></html>`;
const logo = '<a href="/" class="logo"><img width="105" height="47" src="/brand/logo-c-empile.svg" alt="TrouveTaprod"></a>';

export const loginPage = failed => page(`<main class="login"><form action="/backoffice/login" method="post">
${logo}<h1>Back-office</h1><p>Accède à la liste des arrangeurs inscrits.</p>
${failed ? '<p role="alert">Mot de passe incorrect.</p>' : ''}
<label>Mot de passe<input required name="password" type="password" autocomplete="current-password"></label>
<button class="primary">Entrer</button></form></main>`);

const messages = {
  sent: "Le serveur de messagerie a accepté le mail de bienvenue.",
  verified: "Connexion au serveur de messagerie réussie. Aucun e-mail envoyé.",
  auth: "Connexion refusée. Vérifie l’adresse et le mot de passe d’application dans les variables de déploiement.",
  network: "Serveur de messagerie inaccessible. Vérifie le serveur, le port et les connexions sortantes.",
  missing: "La configuration de la messagerie est incomplète.",
  failed: "La messagerie a renvoyé une erreur. Vérifie les paramètres d’envoi et l’adresse du destinataire.",
  busy: "Un envoi est déjà en cours pour cette personne.",
};
const date = value => value.slice(0,10).split("-").reverse().join("/") + " · " + value.slice(11,16);
const states = { pending: "En attente", sent: "Envoyé", failed: "Échec" };
const status = row => row.failed ? "failed" : row.sent_at ? "sent" : "pending";

function person(row, enabled, busy) {
  const state = status(row);
  const action = busy ? "En cours…" : row.failed ? "Réessayer" : row.sent_at ? "Renvoyer" : "Envoyer";
  const initials = row.name.split(" ").slice(0,2).map(word => Array.from(word)[0]).join("").toUpperCase();
  return `<tr data-state="${state}">
    <td><div class="person"><span class="avatar" aria-hidden="true">${escape(initials)}</span>
      <div><strong>${escape(row.name)}</strong><a href="mailto:${encodeURIComponent(row.email).replace('%40','@')}">${escape(row.email)}</a></div></div></td>
    <td>${date(row.consent_at)}</td>
    <td><span class="tag ${state}">${busy ? "En cours" : states[state]}</span></td>
    <td>${row.sent_at ? date(row.sent_at) : "—"}</td>
    <td><form method="post" action="/backoffice/resend/${row.id}" ${row.sent_at ? 'data-confirm="true"' : ""}>
      <button ${!enabled || busy ? "disabled" : ""}>${icon(state === "pending" ? "send" : "retry")}${action}</button>
    </form></td>
  </tr>`;
}

export function adminPage(rows, smtp, result, sending) {
  const counts = { users: rows.length, sent: 0, pending: 0, failed: 0 };
  for (const row of rows) counts[status(row)]++;
  const kpis = { users: "Inscrits", sent: "E-mails envoyés", pending: "En attente", failed: "Échecs" };
  const success = ["sent", "verified"].includes(result);
  return page(`
    <header><nav><div>${logo}<span>Back-office</span></div>
      <form action="/backoffice/logout" method="post"><button>${icon("exit")} Quitter</button></form>
    </nav></header>
    <main>
      <div class="heading"><div><small>ARRANGEURS</small><h1>Liste d’attente</h1></div>
      <a class="primary" href="/backoffice/export">${icon("export")} Exporter CSV</a></div>
      <section class="metrics" aria-label="Indicateurs">
        ${Object.entries(kpis).map(([key,label])=>`<article class="${key}"><span>${icon(key)}</span><div>${label}<b>${counts[key]}</b></div></article>`).join("")}
      </section>
      <section class="config ${smtp.ready ? "sent" : "pending"}">
        <div>${icon("mail")}<div><strong>${smtp.ready ? smtp.provider + " configuré" : "Envoi suspendu"}</strong>
        ${smtp.ready ? "" : `<p>Variables manquantes pour ${smtp.provider} · ${smtp.missing.join(" et ")}. Enregistre-les sur l’hébergeur puis redéploie.</p>`}</div></div>
        ${smtp.ready ? '<form method="post" action="/backoffice/verify"><button>Tester la connexion</button></form>' : ""}
      </section>
      ${result && messages[result] ? `<p role="status" class="config ${success ? "sent" : "failed"}">${messages[result]}</p>` : ""}
      <section class="panel">
        <div class="tools"><h2>Inscriptions</h2><div class="filters">
          <label class="search">${icon("search")}<input type="search" aria-label="Rechercher" placeholder="Nom ou e-mail"></label>
          <select aria-label="Filtrer par statut"><option value="">Tous les statuts</option>
          ${Object.entries(states).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select>
        </div></div>
        <div class="scroll"><table><thead><tr><th>Arrangeur</th><th>Inscription</th><th>Bienvenue</th><th>Dernier envoi réussi</th><th>Action</th></tr></thead>
        <tbody>${rows.map(row=>person(row,smtp.ready,sending.has(row.id))).join("")}</tbody></table></div>
        <p id="empty" ${rows.length ? "hidden" : ""}>${rows.length ? "Aucun résultat pour cette recherche." : "Aucune inscription pour le moment."}</p>
        <footer><span id="total" aria-live="polite"></span><div><button id="prev">Précédent</button><button id="next">Suivant</button></div></footer>
      </section>
    </main>`);
}
