"use strict";
/* Le jardin de la première page, mois par mois. Images et textes viennent de l'application (son potager d'exemple). */
{
  // nom, kilos déjà récoltés, couleur du fond
  const MOIS = [
    ["Mi-janvier", 0, "#1b3440"],
    ["Mi-février", 1, "#1b3a42"],
    ["Mi-mars", 1, "#1a4038"],
    ["Mi-avril", 1, "#18452f"],
    ["Mi-mai", 2, "#1a4a29"],
    ["Mi-juin", 3, "#1b4b26"],
    ["Mi-juillet", 8, "#1c4a26"],
    ["Mi-août", 17, "#2a4a20"],
    ["Mi-septembre", 28, "#3a441d"],
    ["Mi-octobre", 39, "#47391c"],
    ["Mi-novembre", 45, "#3f3022"],
    ["Mi-décembre", 47, "#1c333d"],
  ];
  const $ = (id) => document.getElementById(id), vue = $("vue"), curseur = $("curseur"), jouer = $("jouer"), doux = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const petit = innerWidth <= 860 || innerWidth * Math.min(devicePixelRatio || 1, 2) * (innerWidth > 860 ? .58 : 1) <= 900, images = [];
  images[6] = vue.querySelector("img");
  const charger = (m) => {
    if (!images[m]) { const i = images[m] = new Image(1046, 842); i.alt = ""; i.src = `img/jardin-${String(m + 1).padStart(2, "0")}${petit ? "-p" : ""}.webp?v=2`; vue.append(i); }
    return images[m].decode().catch(() => {});
  };
  // La position dans l'année est continue (6,4 = entre juillet et août) : l'image d'un mois fond dans la suivante, le fond et les kilos suivent.
  const PAS = 1500, teintes = MOIS.map(([, , c]) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
  const prete = (m) => images[m] && images[m].dataset.prete, entre = (a, b, f) => a + (b - a) * f;
  let pos = 6, montre = -1, lit = false, trame = 0, touche = false;
  const demander = (m) => charger(m).then(() => { images[m].dataset.prete = "1"; });
  images[6].dataset.prete = "1";

  function poser(p) {
    pos = ((p % 12) + 12) % 12;
    let a = Math.floor(pos), b = (a + 1) % 12, f = pos - a; f = f * f * (3 - 2 * f);
    demander(a); if (f) demander(b);
    if (!prete(a) && prete(b)) { a = b; f = 0; } else if (!prete(b)) f = 0;
    if (prete(a)) images.forEach((i, m) => { const o = m === a ? 1 - f : m === b ? f : 0; i.style.opacity = o; i.style.visibility = o ? "visible" : "hidden"; });
    const t = teintes[a].map((v, k) => Math.round(entre(v, teintes[b][k], f))); $("haut").style.setProperty("--saison", `rgb(${t})`);
    const m = Math.round(pos) % 12, x = Math.floor(pos), kg = Math.round(entre(MOIS[x][1], x === 11 ? 0 : MOIS[x + 1][1], pos - x));
    if (document.activeElement !== curseur || lit) curseur.value = pos;
    if (m !== montre) { montre = m; $("nomMois").textContent = MOIS[m][0]; curseur.setAttribute("aria-valuetext", MOIS[m][0]); }
    $("kilos").textContent = kg ? `${kg} kg récolté${kg > 1 ? "s" : ""}` : "Début de l'année";
  }
  // Rejoindre un mois en douceur (curseur relâché, flèches du clavier).
  function rejoindre(m) {
    cancelAnimationFrame(trame); const de = pos, t0 = performance.now(), duree = doux ? 0 : 420;
    const pas = (t) => { const u = duree ? Math.min(1, Math.max(0, (t - t0) / duree)) : 1; poser(entre(de, m, 1 - (1 - u) ** 3)); if (u < 1) trame = requestAnimationFrame(pas); else curseur.value = pos; };
    pas(t0);
  }
  const dessin = (d) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
  const bouton = () => { jouer.innerHTML = dessin(lit ? "M7 5h4v14H7zM13 5h4v14h-4z" : "M8 5v14l11-7z"); jouer.setAttribute("aria-label", lit ? "Arrêter" : "Faire défiler l'année"); };
  function arreter() { cancelAnimationFrame(trame); lit = false; bouton(); }
  function defiler() {
    cancelAnimationFrame(trame); lit = true; bouton(); let reste = 12 - (pos % 1), avant = performance.now();
    const pas = (t) => {
      const dt = Math.min(60, Math.max(0, t - avant)); avant = t;
      const x = Math.floor(pos + 1e-6), b = (x + 1) % 12; demander(b); demander((b + 1) % 12);
      if (prete(b)) { const d = Math.min(dt / PAS, reste); reste -= d; poser(pos + d); } // image suivante pas encore arrivée : on l'attend sans à-coup
      if (reste > 1e-6) trame = requestAnimationFrame(pas); else { poser(Math.round(pos)); arreter(); }
    };
    trame = requestAnimationFrame(pas);
  }
  curseur.addEventListener("input", () => { touche = true; if (lit) arreter(); cancelAnimationFrame(trame); poser(doux ? Math.round(+curseur.value) : +curseur.value); });
  curseur.addEventListener("change", () => rejoindre(Math.round(pos)));
  curseur.addEventListener("keydown", (e) => {
    const r = Math.round(pos), m = { ArrowLeft: r - 1, ArrowDown: r - 1, ArrowRight: r + 1, ArrowUp: r + 1, Home: 0, End: 11 }[e.key];
    if (m === undefined) return; e.preventDefault(); touche = true; if (lit) arreter(); rejoindre(Math.max(0, Math.min(11, m)));
  });
  jouer.addEventListener("click", () => { touche = true; if (lit) { arreter(); rejoindre(Math.round(pos) % 12); } else defiler(); });
  bouton();
  // Une fois la page prête, l'année passe une fois en entier, si la première page est encore à l'écran.
  addEventListener("load", () => setTimeout(() => { if (!doux && !touche && !lit && scrollY < 200) defiler(); }, 900));
  // Hors de l'écran, on s'arrête : rien ne tourne pour rien.
  new IntersectionObserver(([x]) => { if (!x.isIntersecting && lit) { arreter(); poser(Math.round(pos)); } }).observe(vue);
}
