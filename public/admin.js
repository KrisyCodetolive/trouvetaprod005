const panel = document.querySelector(".panel");
if (panel) {
  const search = panel.querySelector("input");
  const filter = panel.querySelector("select");
  const prev = document.querySelector("#prev");
  const next = document.querySelector("#next");
  const rows = [...panel.querySelectorAll("tbody tr")];
  let page = 0;
  const size = 15;
  function display() {
    const term = search.value.trim().toLocaleLowerCase("fr");
    let count = 0;
    const start = page * size;
    for (const row of rows) {
      const matches = (!filter.value || row.dataset.state === filter.value) &&
        row.cells[0].textContent.toLocaleLowerCase("fr").includes(term);
      row.hidden = !matches || count < start || count >= start + size;
      if (matches) count++;
    }
    document.querySelector("#empty").hidden = count !== 0;
    document.querySelector("#total").textContent =
      (count ? (start + 1) + "–" + Math.min(start + size, count) + " sur " + count : "0 résultat") + " · UTC";
    prev.disabled = page === 0;
    next.disabled = start + size >= count;
  }
  prev.onclick = () => { page--; display(); };
  next.onclick = () => { page++; display(); };
  search.oninput = filter.onchange = () => { page = 0; display(); };
  display();
  document.querySelectorAll("main form").forEach(form => {
    form.addEventListener("submit", event => {
      if (form.dataset.confirm && !confirm("Renvoyer le mail de bienvenue à " + form.closest("tr").querySelector("a").textContent + " ?")) {
        event.preventDefault();
        return;
      }
      const button = form.querySelector("button");
      button.disabled = true;
      button.textContent = form.closest("tr") ? "Envoi…" : "Test en cours…";
    });
  });
}
