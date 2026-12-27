"use strict";
/* « Votre jardin pousse » : l'attente avant la vue 3D. Une graine lève et devient un plant de tomates, dessinée ici en code (plus de vidéo) avec quelques images détourées (img/pousse/, recette docs/pousse.py).
   Chaque morceau (tige, feuilles, tomates, mottes) ne fait que se déplacer, tourner et grandir : c'est la carte graphique qui le bouge, et rien ne saccade même quand l'appareil est occupé à construire le jardin.
   Les moments forts tombent sur le son (img/pousse-*.mp3) : la terre se soulève (0,05 s), craque (0,45 s), les deux premières feuilles s'ouvrent (0,95 s), puis une feuille après l'autre, et les tomates rougissent sur la dernière note (2,5 s). */
const POUSSE = (() => {
  const DUREE = 3000, PAS = 50, DOSSIER = "img/pousse/", NOMS = ["fond", "motte", "tige", "coty", "f1", "f2", "f3", "f4", "tomate-verte", "tomate-rouge", "grain0", "grain1", "grain2"];
  const PIED = [50, 68.2]; // le pied de la plante dans l'image du fond, en centièmes de son côté : c'est aussi l'unité de toutes les longueurs ci-dessous
  const lisse = (t, a, b) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
  const ressort = (t, a, b) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); const u = t - 1; return 1 + 2.4 * u * u * u + 1.4 * u * u; }; // dépasse un peu, puis se pose
  const hasard = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(77);

  // La tige : sa longueur, et la crosse qui se redresse.
  const longueur = (t) => 2.2 * lisse(t, 0.36, 0.6) + 6.3 * lisse(t, 0.5, 1.05) + 26 * lisse(t, 0.85, 2.45), BOUTS = 16;
  function tige(t) {
    const L = longueur(t), crosse = 1.85 * (1 - lisse(t, 0.56, 0.98)), P = [[0, 0.6, 0]]; let x = 0, y = 0.6; const n = 48, d = (L + 0.6) / n;
    for (let i = 0; i < n; i++) { const s = (i + 0.5) / n, a = crosse * lisse(s, 1 - Math.min(0.92, 3 / Math.max(0.1, L)), 1) + 0.13 * Math.sin(s * 5.2 + 0.5) * lisse(t, 0.95, 2.2); x += Math.sin(a) * d; y -= Math.cos(a) * d; P.push([x, y, a]); }
    P[0][2] = P[1][2]; return { L, en(l) { const k = Math.max(0, Math.min(n, ((l + 0.6) / (L + 0.6)) * n)), i = Math.min(n - 1, Math.floor(k)), f = k - i; return P[i].map((v, j) => v + (P[i + 1][j] - v) * f); } };
  }
  const quand = (h) => { let t = 0.4; while (t < 2.4 && longueur(t) < h) t += 0.01; return t; };
  // Les feuilles : hauteur sur la tige, côté, image, taille, angle une fois ouverte (degrés, vers le haut).
  const FEUILLES = [[11, 1, "f1", 15, 4], [14, -1, "f2", 16, 0], [18, 1, "f4", 16, 6], [21.5, -1, "f1", 15, 8], [25, 1, "f3", 13, -4], [28, -1, "f2", 12, 14], [30.5, 1, "f1", 10, 22], [32.5, -1, "f3", 8, 18], [34, 1, "f4", 6, 48]];
  const TOMATES = [[16, -1, 5, 1.6, 9, 1.62], [20, 1, 5.2, 1.4, 10, 1.75], [26, -1, 4, 0.8, 7.5, 1.92]]; // hauteur, côté, écart à la tige, descente, taille, naissance

  let pret = null, scene = null, morceaux = [], jeux = [];
  const images = {};
  function preparer(v = "") {
    return (pret ||= Promise.all(NOMS.map(async (n) => { const i = new Image(); i.src = DOSSIER + n + ".webp" + v; await i.decode(); images[n] = i; })).then(() => true, () => { pret = null; return false; }));
  }
  // Pose les morceaux : du fond vers l'avant.
  function dresser(boite) {
    if (scene) return; scene = document.createElement("div"); scene.className = "po-scene"; scene.setAttribute("aria-hidden", "true");
    const mettre = (nom, l, h, ancre, pose, dans, frisson) => { // l, h : taille ; ancre : le point qui reste en place (0 à 1)
      const e = document.createElement("div"), i = images[nom].cloneNode(); i.alt = ""; e.append(i); (dans || plante).append(e); if (frisson) i.style.animation = `po-frisson ${2.1 + hasard() * 1.3}s ease-in-out ${-hasard() * 3}s infinite alternate`; i.style.transformOrigin = e.style.transformOrigin = `${ancre[0] * 100}% ${ancre[1] * 100}%`; morceaux.push({ e, l, h, ancre, pose, terre: !!dans }); return e;
    };
    const plante = document.createElement("div"), vue = document.createElement("div"); plante.className = "po-plante"; vue.className = "po-vue"; vue.style.transformOrigin = plante.style.transformOrigin = `${PIED[0]}% ${PIED[1]}%`;
    const fond = images.fond.cloneNode(); fond.alt = ""; fond.className = "po-fond"; vue.append(fond, plante); scene.append(vue); boite.prepend(scene);
    morceaux.push({ e: vue, vue: true, pose: (t) => ({ k: 1.32 - 0.32 * lisse(t, 0, 2.7) }) });
    const feuille = ([h, c, nom, T, ouvert]) => { const n = h === 7 ? 0.42 : quand(h - 1.5), coty = h === 7; mettre(nom, T, coty ? T * 0.75 : T, coty ? [0.103, 0.71] : [0.065, 0.652], (t) => { const Q = tige(t), [x, y, a] = Q.en(Math.min(h, Q.L)), k = coty ? 0.12 + 0.88 * lisse(t, 0.42, 1.02) : ressort(t, n, n + 0.75), o = coty ? ressort(t, 0.78, 1.12) : lisse(t, n, n + 0.7); return { x, y, r: a * 57.3 - c * (ouvert * o + (coty ? 78 : 66) * (1 - o)), k: Math.max(0.001, k * lisse(t, n - 0.02, n + 0.1)), c }; }, null, !coty); };
    FEUILLES.filter((f, i) => i % 3 === 1).forEach(feuille); // derrière la tige
    for (let j = 0; j < BOUTS; j++) mettre("tige", 1.6, 8, [0.5, 1], (t) => { const Q = tige(t), T = Q.L + 0.6, a = Q.en((j / BOUTS) * T - 0.6), b = Q.en(((j + 1) / BOUTS) * T - 0.6), dx = b[0] - a[0], dy = b[1] - a[1], s = j / BOUTS, g = (0.62 + 0.75 * lisse(t, 0.9, 2.6)) * (1 - 0.55 * s); return { x: a[0], y: a[1], r: Math.atan2(dx, -dy) * 57.3, kx: g, k: Math.max(0.001, (Math.hypot(dx, dy) * 1.14) / 8) }; });
    [[7, -1, "coty", 7, 8], [7, 1, "coty", 7.4, 4]].forEach(feuille);
    FEUILLES.filter((f, i) => i % 3 !== 1).forEach(feuille);
    for (const [h, c, dx, dy, T, n] of TOMATES) { // une queue, une tomate verte, et la même rouge par-dessus
      const ou = (t) => { const Q = tige(t), [x, y] = Q.en(Math.min(h, Q.L)), k = Math.max(0.001, ressort(t, n, n + 0.7)); return { x, y, k, X: x + c * dx * k, Y: y + dy * k }; };
      mettre("tige", 1.6, 8, [0.5, 1], (t) => { const o = ou(t); return { x: o.x, y: o.y, r: Math.atan2(o.X - o.x, o.y - o.Y) * 57.3, kx: 0.42 * Math.min(1, o.k), k: Math.max(0.001, (Math.hypot(o.X - o.x, o.Y - o.y) * 1.05) / 8) }; });
      const balance = (t) => ({ x: ou(t).X, y: ou(t).Y, r: c * 9 * Math.exp(-Math.max(0, t - n) * 2.2) * Math.sin((t - n) * 9), k: ou(t).k });
      mettre("tomate-verte", T, T, [0.52, 0.075], balance); mettre("tomate-rouge", T, T, [0.52, 0.075], (t) => ({ ...balance(t), o: lisse(t, n + 0.5, n + 0.98) }));
    }
    mettre("motte", 8.4, 4.2, [0.5, 0.7], (t) => ({ x: 0, y: 0.5, kx: 0.55 + 0.45 * lisse(t, 0.03, 0.34), k: Math.max(0.001, lisse(t, 0.03, 0.32) * (1 - 0.42 * lisse(t, 0.45, 0.85))) }), vue);
    for (let j = 0; j < 12; j++) { // des mottes roulent quand la terre s'ouvre
      const n = 0.38 + hasard() * 0.16, c = j % 2 ? 1 : -1, v = 2.2 + hasard() * 5, haut = 1.6 + hasard() * 3, T = 0.7 + hasard() * 1.1, av = 0.3 + hasard() * 1.6, d = 0.34 + hasard() * 0.24;
      mettre("grain" + (j % 3), T, T, [0.5, 0.5], (t) => { const u = Math.max(0, Math.min(1, (t - n) / d)), f = 1 - (1 - u) * (1 - u); return { x: c * (0.5 + v * f), y: -1.4 + (1.4 + av) * u - haut * 4 * u * (1 - u), r: c * 260 * f, k: lisse(t, n - 0.02, n + 0.04) || 0.001 }; }, vue);
    }
  }
  // Un trajet : la pose toutes les 50 ms ; entre deux, la carte graphique fait le lien.
  function trajet(m, c) {
    const L = [], opaque = !m.pose(1).hasOwnProperty("o"); for (let i = 0; i <= DUREE / PAS; i++) {
      const { x = 0, y = 0, r = 0, k = 1, kx, c: cote = 1, o } = m.pose((i * PAS) / 1000), f = { transform: `translate3d(${(x * c).toFixed(2)}px,${(y * c).toFixed(2)}px,0) rotate(${r.toFixed(2)}deg) scale(${((kx ?? k) * cote).toFixed(4)},${k.toFixed(4)})` }; if (!opaque) f.opacity = o; L.push(f);
    } return L;
  }
  /* Joue la pousse dans `boite`. `fige` : la dernière image seulement (Réduire les animations). Rend { temps(), jusqua(s) }. */
  function jouer(boite, fige) {
    dresser(boite); arreter(); const cote = Math.max(boite.clientWidth, boite.clientHeight), c = cote / 100, K = boite.clientHeight > boite.clientWidth ? 1.2 : 1; /* sur un téléphone debout, la plante a de la place : elle est plus grande */ scene.style.width = scene.style.height = cote + "px"; scene.hidden = false; scene.classList.toggle("po-fige", !!fige);
    for (const m of morceaux) if (!m.vue) { const q = m.terre ? c : c * K; Object.assign(m.e.style, { width: m.l * q + "px", height: m.h * q + "px", left: PIED[0] * c - m.l * m.ancre[0] * q + "px", top: PIED[1] * c - m.h * m.ancre[1] * q + "px" }); }
    const T = morceaux.map((m) => [m.e, trajet(m, m.terre ? c : c * K)]); jeux = T.map(([e, L]) => e.animate(L, { duration: DUREE, fill: "both", easing: "linear" })); if (fige) jeux.forEach((j) => j.finish());
    const temps = () => (jeux.length ? (+jeux[0].currentTime || 0) / 1000 : 9);
    return { temps, jeux, jusqua: (s) => new Promise((f) => { const voir = () => (temps() >= s ? f() : setTimeout(voir, Math.max(16, Math.min(200, (s - temps()) * 1000)))); voir(); }) };
  }
  function arreter() { jeux.forEach((j) => j.cancel()); jeux = []; if (scene) scene.hidden = true; }
  return { preparer, jouer, arreter, DUREE };
})();
