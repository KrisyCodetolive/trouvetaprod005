(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const phone = $('.phone');
  if (/[?&]small/.test(location.search) && phone) phone.classList.add('small');

  // Fenêtres qui montent du bas
  let last = null;
  window.openSheet = function (id) {
    const s = document.getElementById(id);
    if (!s) return;
    last = document.activeElement;
    s.classList.add('open');
    s.removeAttribute('inert');
    const f = s.querySelector('[autofocus],input,button,a,select,textarea');
    if (f) setTimeout(() => f.focus({ preventScroll: true }), 50);
  };
  window.closeSheet = function (s) {
    s.classList.remove('open');
    s.setAttribute('inert', '');
    if (last && last.focus) last.focus({ preventScroll: true });
  };
  $$('.sheet-wrap').forEach((s) => s.setAttribute('inert', ''));
  document.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open]');
    if (o) { e.preventDefault(); window.openSheet(o.dataset.open); return; }
    const c = e.target.closest('[data-close]');
    if (c) { const s = c.closest('.sheet-wrap'); if (s) window.closeSheet(s); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { const s = $('.sheet-wrap.open'); if (s) window.closeSheet(s); }
  });

  // Onglets (role=tablist)
  $$('[role=tablist]').forEach((tl) => {
    const tabs = $$('[role=tab]', tl);
    const sel = (t) => {
      tabs.forEach((x) => {
        const on = x === t;
        x.setAttribute('aria-selected', on);
        x.tabIndex = on ? 0 : -1;
        const p = document.getElementById(x.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
      tl.dispatchEvent(new CustomEvent('tabchange', { detail: t.id }));
    };
    tl.selectTab = sel;
    tabs.forEach((t) => {
      t.addEventListener('click', () => sel(t));
      t.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const i = tabs.indexOf(t);
        const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
        n.focus(); sel(n);
      });
    });
  });

  // Panneau d'états (hors du téléphone) : data-set="clé=valeur" et data-toggle="clé"
  $$('[data-set]').forEach((b) => b.addEventListener('click', () => {
    const [k, v] = b.dataset.set.split('=');
    phone.dataset[k] = v;
    $$('[data-set^="' + k + '="]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    phone.dispatchEvent(new CustomEvent('statechange', { detail: { k, v } }));
  }));
  $$('[data-toggle]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.toggle;
    const on = phone.dataset[k] !== 'oui';
    phone.dataset[k] = on ? 'oui' : 'non';
    b.setAttribute('aria-pressed', on);
    phone.dispatchEvent(new CustomEvent('statechange', { detail: { k, v: phone.dataset[k] } }));
  }));

  // Pastilles à choix multiple (data-max) ou unique (data-single)
  window.fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FCFA';
  window.mmss = (s) => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
  window.IC = (n, k = 'l', s = 20) => '<svg class="ic" width="' + s + '" height="' + s + '" aria-hidden="true"><use href="#i-' + n + '-' + k + '"/></svg>';
})();
