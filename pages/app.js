{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)];
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent?.append(e); return e; };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // Kies: vorn größer und dichter
  const kies = $('#kies'), tones = ['#fbe6bf', '#a57d50', '#d2ab75', '#8d6a45', '#f0d3a0'];
  for (let i = 0; i < 420; i++) { const d = rnd() ** .7, r = 1 + d * 5; el('ellipse', { cx: rnd() * 1600 | 0, cy: 640 + d * 256 | 0, rx: r.toFixed(1), ry: (r * .55).toFixed(1), fill: tones[i % 5] }, kies); }

  // Wurf: Flugbahn, kleiner Sprung, Ausrollen bis ans Schweinchen
  const ziel = { x: 1140, y: 790 }, dauer = 2100, auf = .46, hops = .62;
  const bahn = (t) => {
    if (t < auf) { const u = t / auf; return { x: -120 + 960 * u, y: 380 + (ziel.y - 380) * u - 1080 * u * (1 - u), h: 1 - u }; }
    const u = (t - auf) / (1 - auf), x = 840 + 300 * (1 - (1 - u) ** 2.4);
    if (t < hops) { const v = (t - auf) / (hops - auf); return { x, y: ziel.y - 150 * v * (1 - v), h: 0 }; }
    return { x, y: ziel.y, h: 0 };
  };
  const wurf = $('#wurf'), dreh = $('#dreh'), schatten = $('#wurfschatten'), sau = $('#sau'), staub = $('#staub'), nochmal = $('#nochmal');
  const wolke = (x, n) => { for (let i = 0; i < n; i++) {
    const c = el('circle', { cx: x + (rnd() - .5) * 70, cy: 852, r: 4 + rnd() * 13 }, staub), dx = (rnd() - .35) * 210, dy = -20 - rnd() * 120;
    c.animate([{ opacity: .95, transform: 'none' }, { opacity: 0, transform: `translate(${dx}px,${dy}px)` }], { duration: 600 + rnd() * 700, easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => c.remove();
  } };
  const setze = (t) => {
    const p = bahn(t); wurf.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
    dreh.setAttribute('transform', `rotate(${((p.x - ziel.x) * .75).toFixed(1)})`);
    const w = 112 - p.h * 60; schatten.setAttribute('cx', (p.x - 50 - p.h * 120).toFixed(1)); schatten.setAttribute('rx', Math.max(20, w).toFixed(1)); schatten.setAttribute('opacity', (.42 * (1 - p.h * .75)).toFixed(2));
  };
  let laeuft = false;
  const werfen = () => {
    if (laeuft) return; laeuft = true; let t0, eins = false, zwei = false;
    const bild = (now) => {
      t0 ??= now; const t = Math.min(1, (now - t0) / dauer); setze(t);
      if (t >= auf && !eins) { eins = true; wolke(840, 26); }
      if (t >= hops && !zwei) { zwei = true; wolke(1010, 9); }
      if (t < 1) return requestAnimationFrame(bild);
      sau.animate([{ transform: 'none' }, { transform: 'translate(9px,0)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); laeuft = false;
    };
    requestAnimationFrame(bild);
  };
  if (!calm) { nochmal.hidden = false; nochmal.addEventListener('click', werfen); setze(0); werfen(); }

  // Sprachwahl: Klick daneben oder Escape schließt die Liste
  const lang = $('.lang');
  document.addEventListener('click', (e) => { if (!lang.contains(e.target)) lang.open = false; });
  lang.addEventListener('keydown', (e) => { if (e.key === 'Escape' && lang.open) { lang.open = false; lang.firstElementChild.focus(); } });

  // Turniertag: der Schritt in der Bildmitte steuert Laptop, Handy und Kugel
  const stage = $('.stage'), ball = $('.ball'), schritte = $$('.steps li'); let aktuell = 0;
  const zeige = (n) => {
    if (n === aktuell) return; aktuell = n; stage.dataset.step = n;
    schritte.forEach((li) => li.classList.toggle('on', +li.dataset.step === n));
    $$('.stage .s').forEach((s) => s.classList.toggle('on', s.dataset.s.split(' ').includes(String(n))));
    if (calm || n < 3) return;
    const w = stage.clientWidth, h = stage.clientHeight, hin = [3, 5].includes(n), pts = [];
    for (let i = 0; i <= 12; i++) { const u = hin ? 1 - i / 12 : i / 12, q = 1 - u; const x = q * q * 42 + 2 * q * u * 62 + u * u * 82, y = (q * q * 22 + 2 * q * u * -8 + u * u * 14) / 40 * 57;
      pts.push({ transform: `translate(${x / 100 * w - w * .025}px,${y / 100 * h - w * .025}px)`, opacity: i === 0 || i === 12 ? 0 : 1 }); }
    ball.getAnimations().forEach((a) => a.cancel()); ball.animate(pts, { duration: 1000, easing: 'ease-in-out' });
  };
  const schrittWaechter = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && zeige(+e.target.dataset.step)), { rootMargin: matchMedia('(max-width: 860px)').matches ? '-68% 0px -30%' : '-48% 0px -48%' });
  schritte.forEach((li) => schrittWaechter.observe(li)); zeige(1);

  // Turniersysteme: jede Szene liefert Positionen für die Kugeln
  const brett = $('#brett'), phase = $('#phase'), pause = $('#pause'), farben = ['#0a5fd1', '#b8452a', '#3f6b35', '#6b3f86'];
  const L = document.documentElement.lang, W = {
    de: { runde: 'Runde', vor: 'Vorrunde', bahn: 'Bahn', viertel: 'Viertelfinale', halb: 'Halbfinale', finale: 'Finale', sieger: 'Sieger', rang: 'Rangliste', finals: 'Finale A bis D', stop: 'Anhalten', go: 'Weiter', start: 'Auslosung' },
    en: { runde: 'Round', vor: 'Preliminary round', bahn: 'Lane', viertel: 'Quarter-finals', halb: 'Semi-finals', finale: 'Final', sieger: 'Winner', rang: 'Ranking', finals: 'Finals A to D', stop: 'Pause', go: 'Continue', start: 'Draw' },
    fr: { runde: 'Tour', vor: 'Tour préliminaire', bahn: 'Terrain', viertel: 'Quarts de finale', halb: 'Demi-finales', finale: 'Finale', sieger: 'Vainqueur', rang: 'Classement', finals: 'Finales A à D', stop: 'Pause', go: 'Continuer', start: 'Tirage' },
    es: { runde: 'Ronda', vor: 'Ronda preliminar', bahn: 'Pista', viertel: 'Cuartos de final', halb: 'Semifinales', finale: 'Final', sieger: 'Ganador', rang: 'Clasificación', finals: 'Finales A a D', stop: 'Pausar', go: 'Continuar', start: 'Sorteo' },
    it: { runde: 'Turno', vor: 'Turno preliminare', bahn: 'Campo', viertel: 'Quarti di finale', halb: 'Semifinali', finale: 'Finale', sieger: 'Vincitore', rang: 'Classifica', finals: 'Finali A–D', stop: 'Pausa', go: 'Continua', start: 'Sorteggio' },
    nl: { runde: 'Ronde', vor: 'Voorronde', bahn: 'Baan', viertel: 'Kwartfinales', halb: 'Halve finales', finale: 'Finale', sieger: 'Winnaar', rang: 'Ranglijst', finals: 'Finales A t/m D', stop: 'Pauzeren', go: 'Verder', start: 'Loting' },
  }[L];
  const rect = (x, y, w, h, f = '#dcb983') => el('rect', { x, y, width: w, height: h, rx: 10, fill: f }, brett);
  const text = (x, y, s, a = 'middle') => { const t = el('text', { x, y, class: 'lab', 'text-anchor': a }, brett); t.textContent = s; };
  const linie = (d) => el('path', { d, fill: 'none', stroke: '#8d6a45', 'stroke-width': 3 }, brett);
  let toks = [];
  const kugeln = (n, r = 17) => { toks = Array.from({ length: n }, (_, i) => { const g = el('g', { class: 'tok' }, brett), c = el('circle', { r, fill: farben[0], stroke: '#fff', 'stroke-width': 2 }, g), t = el('text', {}, g); t.textContent = i + 1; return { g, c }; }); };
  const setz = (i, x, y, f = 0, o = 1) => { const k = toks[i]; k.g.style.transform = `translate(${x}px,${y}px)`; k.g.style.opacity = o; k.c.setAttribute('fill', farben[f]); };
  const misch = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const reihe = (n) => Array.from({ length: n }, (_, i) => i);
  // Schweizer Runden: Nachbarn der Rangliste spielen gegeneinander
  const schweizer = (n, runden) => { let rang = misch(reihe(n)); const siege = Array(n).fill(0), out = [rang]; for (let r = 0; r < runden; r++) { for (let i = 0; i < n; i += 2) siege[rang[i + (rnd() < .6 ? 0 : 1)]]++; const alt = rang; rang = [...rang].sort((a, b) => siege[b] - siege[a] || alt.indexOf(a) - alt.indexOf(b)); out.push(rang, [...siege]); } return out; };
  const szenen = {
    melee() {
      [0, 1, 2].forEach((i) => { rect(20 + i * 205, 60, 190, 320); text(115 + i * 205, 44, `${W.bahn} ${i + 1}`); linie(`M${40 + i * 205} 220h150`); });
      kugeln(12, 21); let r = 0;
      return () => { const m = misch(reihe(12)); m.forEach((p, i) => { const b = i / 4 | 0, k = i % 4; setz(p, 75 + b * 205 + (k % 2) * 80, k < 2 ? 140 : 300, k < 2 ? 0 : 1); }); r = r % 5 + 1; return `${W.runde} ${r}`; };
    },
    swiss() {
      let lauf, k; const bal = []; reihe(8).forEach((i) => { rect(90, 28 + i * 44, 500, 36, i % 2 ? '#e3c594' : '#dcb983'); text(62, 51 + i * 44, i + 1); for (let s = 0; s < 4; s++) bal.push(el('circle', { cx: 400 + s * 48, cy: 46 + i * 44, r: 9, fill: '#fbf1de' }, brett)); });
      kugeln(8); k = 0;
      return () => { if (k === 0) lauf = schweizer(8, 4); const r = Math.ceil(k / 2), paar = k % 2 === 1, rang = lauf[Math.max(0, r * 2 - (paar ? 3 : 1))] ?? lauf[0], siege = r - (paar ? 1 : 0) > 0 ? lauf[(r - (paar ? 1 : 0)) * 2] : Array(8).fill(0);
        rang.forEach((t, i) => { setz(t, paar ? 150 + (i % 2 ? 40 : 0) : 130, 46 + i * 44 + (paar ? (i % 2 ? -7 : 7) : 0), paar ? i % 2 : 0); for (let s = 0; s < 4; s++) bal[i * 4 + s].setAttribute('fill', s < siege[t] ? '#1677ff' : '#fbf1de'); });
        const wort = k === 0 ? W.start : paar ? `${W.runde} ${r}` : `${W.rang} ${r}`; k = (k + 1) % 9; return wort; };
    },
    ko() {
      const Y = [reihe(8).map((i) => 40 + i * 46), reihe(4).map((i) => 63 + i * 92), [109, 293], [201]], X = [70, 240, 410, 570];
      for (let r = 0; r < 3; r++) Y[r + 1].forEach((y, i) => linie(`M${X[r]} ${Y[r][2 * i]}H${X[r] + 85}V${Y[r][2 * i + 1]}H${X[r]}M${X[r] + 85} ${y}H${X[r + 1]}`));
      el('circle', { cx: 570, cy: 201, r: 34, fill: '#f7b267', stroke: '#fff', 'stroke-width': 4 }, brett); kugeln(8, 18); let k = 0, feld;
      return () => { if (k === 0) { feld = [0, 7, 3, 4, 2, 5, 1, 6]; feld.forEach((t, i) => setz(t, X[0], Y[0][i])); } else { const neu = []; for (let i = 0; i < feld.length; i += 2) { const s = rnd() < .65 ? 0 : 1; neu.push(feld[i + s]); setz(feld[i + 1 - s], X[k - 1], Y[k - 1][i + 1 - s], 1, .45); } feld = neu; feld.forEach((t, i) => setz(t, X[k], Y[k][i])); }
        const wort = [W.viertel, W.halb, W.finale, W.sieger][k]; k = (k + 1) % 4; return wort; };
    },
    maas() {
      const GX = (g) => 95 + g * 150; ['A', 'B', 'C', 'D'].forEach((n, g) => { rect(GX(g) - 65, 170, 130, 212); text(GX(g), 194, n); linie(`M${GX(g) - 46} 352v-34h30v34M${GX(g) + 16} 352v-34h30v34M${GX(g) - 31} 318v-44h62v44M${GX(g)} 274v-34`); }); rect(26, 62, 588, 56);
      kugeln(16, 13); let k = 0, lauf, sieger;
      const oben = (rang) => rang.forEach((t, i) => setz(t, 50 + i * 36, 90, 0));
      return () => { let wort; if (k < 4) { if (k === 0) lauf = schweizer(16, 3); if (k === 0) { oben(lauf[0]); wort = W.start; } else { oben(lauf[k * 2 - 1]); wort = `${W.vor} ${k}`; } }
        else { const rang = lauf[5], g = (i) => i / 4 | 0; if (k === 4) { rang.forEach((t, i) => setz(t, GX(g(i)) + [-46, -16, 16, 46][i % 4], 354, g(i))); sieger = reihe(4).map((q) => [0, 2].map((o) => rang[q * 4 + o + (rnd() < .6 ? 0 : 1)])); wort = W.finals; }
          if (k === 5) { sieger.forEach((s, q) => s.forEach((t, i) => setz(t, GX(q) + (i ? 31 : -31), 302, q))); wort = W.halb; }
          if (k === 6) { sieger.forEach((s, q) => setz(s[rnd() < .6 ? 0 : 1], GX(q), 232, q)); wort = `${W.sieger} A, B, C, D`; } }
        k = (k + 1) % 7; return wort; };
    },
  };
  let takt, sichtbar = false, an = !calm, uhr;
  const weiter = () => { phase.textContent = takt(); };
  const planen = () => { clearInterval(uhr); if (an && sichtbar) uhr = setInterval(weiter, 1900); pause.textContent = an ? W.stop : W.go; };
  const waehle = (sys) => { brett.replaceChildren(); takt = szenen[sys](); $$('.tabs button').forEach((b) => { const s = b.dataset.sys === sys; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1; if (s) $('#tafel').setAttribute('aria-labelledby', b.id); }); $$('.say p').forEach((p) => { p.hidden = p.dataset.sys !== sys; }); weiter(); planen(); };
  $$('.tabs button').forEach((b, i, alle) => { b.addEventListener('click', () => waehle(b.dataset.sys)); b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const n = alle[(i + d + alle.length) % alle.length]; n.focus(); waehle(n.dataset.sys); }); });
  // Mit reduzierter Bewegung blättert der Knopf Schritt für Schritt
  pause.addEventListener('click', () => { if (calm) return weiter(); an = !an; planen(); });
  const brettWaechter = new IntersectionObserver(([e]) => { sichtbar = e.isIntersecting; planen(); }, { threshold: .2 });
  waehle('melee'); brettWaechter.observe(brett);
}
