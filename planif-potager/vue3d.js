/* Vue 3D du potager (demande de l'utilisateur, 2026-12-26) : le plan tel qu'il est, en volumes façon dessin animé.
   On s'y déplace comme sur une carte ; on peut y déplacer, tourner ou supprimer un élément (le reste se fait sur le plan).
   La bibliothèque Three.js (vendor/three.module.min.js, licence MIT) n'est chargée qu'à l'ouverture.
   Unités : 1 = 1 mètre ; le x du plan devient X, son y devient Z ; une planche garde ses cases de 25 cm. */
const V3D = ((document.currentScript && document.currentScript.src.match(/[?&]v=(\w+)/)) || [])[1] || "1";

function creerVue3d({ $, etat, info, ouvrirDlg, memo, rendre, annuler, demander, nomDe, lacher }) {
  const dlg = $("#vue3dDlg");
  let toile = $("#vue3dToile");
  let T = null, rendu = null, scene = null, cam = null, boucle = 0, jeter = [], vue = null, racine = null;

  $("#plan3d").addEventListener("click", ouvrir);
  $("#plan3dB").addEventListener("click", ouvrir);
  $("#v3Fermer").addEventListener("click", () => dlg.close());
  $("#v3Photo").addEventListener("click", photo);
  dlg.addEventListener("close", fermer);

  async function ouvrir() {
    ouvrirDlg("#vue3dDlg");
    $("#v3Charge").hidden = false; dlg.classList.remove("v3-vu"); clearTimeout(ouvrir.t); ouvrir.t = setTimeout(() => dlg.classList.add("v3-vu"), 9000); // l'aide s'efface au premier geste (ou après quelques secondes)
    try { T = T || (await import(`./vendor/three.module.min.js?v=${V3D}`)); }
    catch { dlg.close(); info("La vue 3D n'a pas pu se charger. Réessayez avec du réseau."); return; }
    if (!dlg.open) return;
    // Un canvas neuf à chaque ouverture : celui d'avant a perdu son contexte graphique à la fermeture (sinon la 2e ouverture échoue).
    const neuve = toile.cloneNode(false); toile.replaceWith(neuve); toile = neuve;
    try { construire(etat()); }
    catch (e) { dlg.close(); info("La vue 3D n'a pas pu s'afficher sur cet appareil."); console.warn(e); return; }
    $("#v3Charge").hidden = true;
  }

  function fermer() {
    cancelAnimationFrame(boucle); boucle = 0;
    if (vue) vue.fin();
    jeter.forEach((x) => x.dispose()); jeter = [];
    if (rendu) { rendu.dispose(); rendu.forceContextLoss(); rendu = null; }
    scene = cam = vue = racine = monde = selG = cadre = null; selId = null; $("#v3Choix").hidden = true; $("#v3Annuler").hidden = true; $(".v3-aide").hidden = false;
  }

  function photo() {
    if (!rendu) return;
    rendu.render(scene, cam);
    toile.toBlob(async (b) => {
      if (!b) return info("La photo n'a pas pu être prise.");
      const f = new File([b], "mon-potager-3d.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: "Mon potager en 3D" }); } catch {} return; }
      const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }, "image/png");
  }

  /* ---------- Textures dessinées (pas d'image à télécharger) ---------- */
  function texture(taille, dessin, rep = 1, haut = taille) {
    const c = document.createElement("canvas"); c.width = taille; c.height = haut; const g = c.getContext("2d"); dessin(g, taille, haut);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; jeter.push(t); return t;
  }
  const hasard = (graine) => { let s = graine >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  function taches(g, n, couleurs, rmin, rmax, r) { for (let i = 0; i < n; i++) { g.fillStyle = couleurs[(r() * couleurs.length) | 0]; g.beginPath(); g.ellipse(r() * g.canvas.width, r() * g.canvas.height, rmin + r() * (rmax - rmin), rmin + r() * (rmax - rmin) * 0.7, r() * 3, 0, 7); g.fill(); } }
  const TEX = {
    herbe: () => texture(256, (g, n) => { const r = hasard(7); g.fillStyle = "#5da83a"; g.fillRect(0, 0, n / 2, n); g.fillStyle = "#64b040"; g.fillRect(n / 2, 0, n / 2, n); taches(g, 1400, ["#4f9a30", "#69b545", "#579f36", "#77bf4f", "#4a8f2c"], 1, 3, r); }), // bandes de tonte d'un mètre
    feuillage: () => texture(256, (g, n) => { const r = hasard(17); g.fillStyle = "#c9c9c9"; g.fillRect(0, 0, n, n); for (let i = 0; i < 1600; i++) { const v = (150 + r() * 105) | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(r() * n, r() * n, 3 + r() * 5, 1.5 + r() * 2.5, r() * 3, 0, 7); g.fill(); } g.fillStyle = "rgba(60,60,60,.35)"; for (let i = 0; i < 400; i++) g.fillRect(r() * n, r() * n, 2, 2); }),
    enduit: () => texture(128, (g, n) => { const r = hasard(19); g.fillStyle = "#f1f1f1"; g.fillRect(0, 0, n, n); taches(g, 900, ["#e4e4e4", "#fafafa", "#dcdcdc"], 0.5, 1.5, r); }),
    battue: () => texture(128, (g, n) => { const r = hasard(23); g.fillStyle = "#9c7a55"; g.fillRect(0, 0, n, n); taches(g, 500, ["#8a6a48", "#a98a63", "#7d5f40"], 1, 3, r); taches(g, 120, ["#6f9e3a", "#5d8f31"], 1, 3, r); }),
    terre: () => texture(128, (g, n) => { const r = hasard(3); g.fillStyle = "#5b3a24"; g.fillRect(0, 0, n, n); taches(g, 500, ["#4a2e1b", "#6b4630", "#3f2716", "#73503a"], 1, 3, r); }),
    bois: () => texture(128, (g, n) => { const r = hasard(5); g.fillStyle = "#a8743f"; g.fillRect(0, 0, n, n); for (let y = 0; y < n; y += 32) { g.fillStyle = r() > 0.5 ? "#9c6a37" : "#b07c46"; g.fillRect(0, y + 2, n, 28); g.fillStyle = "#6e4722"; g.fillRect(0, y, n, 2); } g.globalAlpha = 0.25; for (let i = 0; i < 60; i++) { g.fillStyle = "#6e4722"; g.fillRect(r() * n, r() * n, 10 + r() * 30, 1); } }),
    dalles: () => texture(128, (g, n) => { g.fillStyle = "#b9ad97"; g.fillRect(0, 0, n, n); g.fillStyle = "#ddd2bd"; for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) g.fillRect(x * 64 + 3, y * 64 + 3, 58, 58); }),
    pave: () => texture(128, (g, n) => { g.fillStyle = "#7d7368"; g.fillRect(0, 0, n, n); for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) { g.fillStyle = (x + y) % 2 ? "#a99d8e" : "#b8ac9c"; g.fillRect(x * 32 - (y % 2) * 16 + 2, y * 32 + 2, 28, 28); } }),
    beton: () => texture(128, (g, n) => { const r = hasard(9); g.fillStyle = "#c9c5bd"; g.fillRect(0, 0, n, n); taches(g, 300, ["#bdb8af", "#d4d0c8"], 1, 2, r); }),
    gravier: () => texture(128, (g, n) => { const r = hasard(11); g.fillStyle = "#cfc4ad"; g.fillRect(0, 0, n, n); taches(g, 700, ["#b8ab92", "#e2d8c4", "#a69a82", "#f0e8d8"], 1, 3, r); }),
    paille: () => texture(128, (g, n) => { const r = hasard(13); g.fillStyle = "#d9b968"; g.fillRect(0, 0, n, n); for (let i = 0; i < 500; i++) { g.strokeStyle = ["#e8cd82", "#c49f4d", "#f1dc9c"][(r() * 3) | 0]; g.beginPath(); const x = r() * n, y = r() * n, a = r() * 6; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); g.stroke(); } }),
    tuile: () => texture(128, (g, n) => { g.fillStyle = "#a8462a"; g.fillRect(0, 0, n, n); for (let y = 0; y < n; y += 16) { g.fillStyle = "#bf5734"; g.fillRect(0, y, n, 11); g.fillStyle = "#86351f"; for (let x = (y / 16) % 2 ? 8 : 0; x < n; x += 16) g.fillRect(x, y, 1, 16); } }),
    ardoise: () => texture(128, (g, n) => { g.fillStyle = "#3f454d"; g.fillRect(0, 0, n, n); for (let y = 0; y < n; y += 16) { g.fillStyle = "#4d545d"; g.fillRect(0, y, n, 13); g.fillStyle = "#2f343a"; for (let x = (y / 16) % 2 ? 10 : 0; x < n; x += 20) g.fillRect(x, y, 1, 16); } }),
  };
  function grillage(L, H) { // mailles de 5 cm, transparentes entre les fils
    if (!texCache.grille) texCache.grille = texture(64, (g, n) => { g.clearRect(0, 0, n, n); g.fillStyle = "rgba(90,104,92,.12)"; g.fillRect(0, 0, n, n); g.strokeStyle = "#56645a"; g.lineWidth = 8; g.beginPath(); g.moveTo(0, n / 2); g.lineTo(n / 2, 0); g.lineTo(n, n / 2); g.lineTo(n / 2, n); g.closePath(); g.stroke(); });
    const t = texCache.grille.clone(); t.repeat.set(L / 0.08, H / 0.08); t.needsUpdate = true; jeter.push(t); return t;
  }
  const texCache = {};
  const tex = (nom, rep = 1) => { const t = (texCache[nom] = texCache[nom] || TEX[nom]()).clone(); t.repeat.set(rep, rep); t.needsUpdate = true; jeter.push(t); return t; };

  /* ---------- Matières et formes ---------- */
  const mats = {};
  function mat(couleur, opt = {}) {
    if (opt.map) { const k = opt.cle && opt.cle + couleur; if (k && mats[k]) return mats[k]; const m = new T.MeshLambertMaterial({ color: couleur, map: opt.map, ...(opt.grille ? { transparent: true, opacity: 0.9, depthWrite: false, side: T.DoubleSide } : {}) }); jeter.push(m); if (k) mats[k] = m; return m; }
    const k = couleur + (opt.lisse ? "l" : "") + (opt.verre ? "v" : "");
    if (!mats[k]) { mats[k] = new T.MeshLambertMaterial({ color: couleur, flatShading: !!opt.facettes, ...(opt.verre ? { transparent: true, opacity: 0.28, depthWrite: false } : {})}); jeter.push(mats[k]); }
    return mats[k];
  }
  let F = null; // formes de base, de taille 1
  function formes() {
    F = { boule: new T.IcosahedronGeometry(0.5, 2), feuilles: new T.IcosahedronGeometry(0.5, 3), petite: new T.IcosahedronGeometry(0.5, 0), cone: new T.ConeGeometry(0.5, 1, 6), cyl: new T.CylinderGeometry(0.5, 0.5, 1, 8), cube: new T.BoxGeometry(1, 1, 1), lame: new T.ConeGeometry(0.5, 1, 3) };
    Object.values(F).forEach((g) => jeter.push(g));
    formesFeuilles();
  }
  // Les végétaux sont regroupés par couleur en un seul objet : des centaines de plants restent fluides sur téléphone.
  const tas = new Map();
  const m4 = () => new T.Matrix4(), q = () => new T.Quaternion(), e3 = () => new T.Euler();
  function poser(forme, couleur, x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0, parent = null) {
    const m = m4().compose(new T.Vector3(x, y, z), q().setFromEuler(e3().set(rx, ry, rz)), new T.Vector3(sx, sy, sz));
    if (parent) m.premultiply(parent);
    if (!tas.has(couleur)) tas.set(couleur, []);
    tas.get(couleur).push([forme, m]);
  }
  function fusionner() {
    for (const [couleur, liste] of tas) {
      let n = 0; const parts = liste.map(([f, m]) => { const g = f.index ? f.toNonIndexed() : f.clone(); g.applyMatrix4(m); n += g.attributes.position.count; return g; });
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0;
      for (const g of parts) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; g.dispose(); }
      const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.BufferAttribute(pos, 3)); geo.setAttribute("normal", new T.BufferAttribute(nor, 3)); jeter.push(geo);
      const [c0, deux] = couleur.split("|"), m = mat(c0); let mm = m; if (deux) { const kd = c0 + "|d"; mm = mats[kd] || (mats[kd] = m.clone()); mm.side = T.DoubleSide; if (!jeter.includes(mm)) jeter.push(mm); }
      const me = new T.Mesh(geo, mm); me.castShadow = true; me.receiveShadow = true; racine.add(me);
    }
    tas.clear();
  }
  // Un objet à part (texture, verre) : il garde sa propre forme.
  function objet(geo, matiere, x, y, z, ry = 0, ombre = true) {
    const me = new T.Mesh(geo, matiere); me.position.set(x, y, z); me.rotation.y = ry; me.castShadow = ombre; me.receiveShadow = true; racine.add(me); jeter.push(geo); return me;
  }
  const matrice = (x, y, z, ry) => m4().compose(new T.Vector3(x, y, z), q().setFromEuler(e3().set(0, ry, 0)), new T.Vector3(1, 1, 1));

  /* ---------- Les légumes ---------- */
  const VERT = ["#5fae3c", "#4f9e33", "#6fbf46"], FONCE = ["#2f7d32", "#3a8a38", "#276b2b"];
  const choisir = (l, r) => l[(r() * l.length) | 0];
  function touffe(M, r, s, h, couleurs, n = 6) { // feuilles en rosette
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + r(), d = s * 0.22; poser(F.boule, choisir(couleurs, r), Math.cos(a) * d, h * 0.35, Math.sin(a) * d, s * 0.45, h * 0.7, s * 0.45, a, 0, 0, M); }
    poser(F.boule, couleurs[0], 0, h * 0.5, 0, s * 0.42, h * 0.8, s * 0.42, 0, 0, 0, M);
  }
  function fanes(M, r, s, h, couleur = "#4caf50", n = 4) { // fanes fines (carotte, radis…)
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + r(); poser(F.lame, couleur, Math.cos(a) * s * 0.08, h / 2, Math.sin(a) * s * 0.08, s * 0.22, h, s * 0.22, a, Math.cos(a) * 0.35, Math.sin(a) * 0.35, M); }
  }
  function fruits(M, r, n, couleur, rayon, hmin, hmax, ecart, forme = F.boule, long = 1) {
    for (let i = 0; i < n; i++) { const a = r() * 6.28, d = ecart * (0.5 + r() * 0.5); poser(forme, couleur, Math.cos(a) * d, hmin + r() * (hmax - hmin), Math.sin(a) * d, rayon, rayon * long, rayon, 0, 0, 0, M); }
  }
  const tuteur = (M, h) => poser(F.cyl, "#b08a5a", 0, h / 2, 0, 0.025, h, 0.025, 0, 0, 0, M);
  /* Les feuilles : de vraies feuilles courbées (une petite grille pliée), à plat dans le plan XZ, la tige en 0 et la pointe en x = 1.
     poser(F.xxx, couleur + "|d", x, y, z, longueur, longueur, longueur, orientation, 0, inclinaison, M) : « |d » = visible des deux faces. */
  function grilleFeuille(largeur, pli, nu = 6, nv = 2) {
    const pos = [], idx = [];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = (j / nv) * 2 - 1, w = largeur(u); pos.push(u, pli(u, v, w), v * w * 0.5); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  function formesFeuilles() {
    const ovale = (k, e = 0.8) => (u) => k * Math.pow(Math.sin(Math.PI * Math.min(0.999, Math.max(0.001, u))), e) * (1 - 0.25 * u);
    Object.assign(F, {
      large: grilleFeuille(ovale(0.85, 0.6), (u, v, w) => 0.12 * u - 0.22 * u * u + 0.35 * v * v * w + 0.025 * Math.sin(v * 7 + u * 9) * u),
      frisee: grilleFeuille(ovale(0.8, 0.55), (u, v, w) => 0.1 * u - 0.2 * u * u + 0.3 * v * v * w + 0.06 * Math.sin(v * 11 + u * 14) * u, 6, 4),
      etroite: grilleFeuille((u) => 0.1 * Math.pow(1 - u, 0.5), (u) => -0.18 * u * u, 5, 1),
      foliole: grilleFeuille(ovale(0.55), (u, v, w) => -0.12 * u * u + 0.15 * v * v * w, 4, 2),
      lobee: grilleFeuille((u) => 1.05 * Math.pow(Math.sin(Math.PI * Math.min(0.999, Math.pow(u, 0.75))), 0.55) * (1 + 0.12 * Math.sin(u * 18)), (u, v, w) => 0.08 * u - 0.2 * u * u + 0.22 * v * v * w, 6, 4),
    });
    for (const k of ["large", "frisee", "etroite", "foliole", "lobee"]) jeter.push(F[k]);
  }
  const D = "|d"; // couleur d'une feuille vue des deux côtés
  const feuille = (f, c, M, x, y, z, L, a, inc, larg = 1) => poser(f, c + D, x, y, z, L, L, L * larg, a, 0, inc, M);
  // une rosette : les feuilles du dehors couchées, celles du cœur dressées
  function rosette(M, r, n, couleurs, Lext, Lint, incExt, incInt, f = F.large, larg = 1) {
    for (let i = 0; i < n; i++) { const t = i / Math.max(1, n - 1), a = i * 2.4 + r() * 0.4, L = Lext + (Lint - Lext) * t; feuille(f, couleurs[Math.min(couleurs.length - 1, Math.floor(t * couleurs.length))], M, Math.cos(a) * 0.005, 0.01 + t * 0.02, -Math.sin(a) * 0.005, L * (0.9 + r() * 0.2), a, incExt + (incInt - incExt) * t + (r() - 0.5) * 0.15, larg); }
  }
  // une feuille composée (tomate, pomme de terre) : des folioles de part et d'autre d'un pétiole
  function composee(M, r, x, y, z, L, a, inc, couleur) {
    const ca = Math.cos(a), sa = -Math.sin(a), ci = Math.cos(inc);
    for (let k = 0; k < 3; k++) { const d = L * (0.25 + k * 0.3), px = x + ca * d * ci, pz = z + sa * d * ci, py = y + Math.sin(inc) * d - 0.04 * k * k * L; for (const c of [-1, 1]) feuille(F.foliole, couleur, M, px, py, pz, L * 0.38, a + c * 1.1, inc - 0.2); }
    feuille(F.foliole, couleur, M, x + ca * L * ci, y + Math.sin(inc) * L - 0.06 * L, z + sa * L * ci, L * 0.42, a, inc - 0.3);
  }
  const tige = (M, x1, y1, z1, x2, y2, z2, e, c) => { const dx = x2 - x1, dy = y2 - y1, dz = z2 - z1, l = Math.hypot(dx, dy, dz), m = m4().compose(new T.Vector3((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2), q().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(dx / l, dy / l, dz / l)), new T.Vector3(e, l, e)); m.premultiply(M); if (!tas.has(c)) tas.set(c, []); tas.get(c).push([F.cyl, m]); };
  function grappe(M, r, x, y, z, n, c, rf) { for (let i = 0; i < n; i++) poser(F.boule, c, x + (r() - 0.5) * rf * 2.2, y - i * rf * 0.9, z + (r() - 0.5) * rf * 2.2, rf * 2, rf * 1.9, rf * 2, 0, 0, 0, M); }

  function legume(id, M, s, r) { // s : largeur de la place en mètres
    const k = Math.max(0.6, Math.min(2.2, s / 0.25)); // taille de la plante selon sa place (une case = 25 cm)
    const VF = ["#3f8a32", "#4a9a3a", "#3a7f2e"], VC = ["#6cb846", "#7cc455", "#8fd062"];
    switch (id) {
      case "tomate": {
        tuteur(M, 1.3); tige(M, 0.02, 0, 0, 0.03, 1.15, 0.01, 0.022, "#5b8a34");
        for (let i = 0; i < 11; i++) { const y = 0.12 + i * 0.1, a = i * 2.3 + r(); composee(M, r, 0.03, y, 0, 0.3 - i * 0.01, a, 0.3 - i * 0.03, choisir(VF, r)); }
        for (let i = 0; i < 4; i++) { const a = i * 1.7 + r(), y = 0.35 + i * 0.18; grappe(M, r, Math.cos(a) * 0.1, y, -Math.sin(a) * 0.1, 3 + ((r() * 2) | 0), i < 2 ? "#d8261b" : choisir(["#e5521f", "#f08c2a", "#8cb83a"], r), 0.035); }
        break;
      }
      case "aubergine": case "poivron": case "piment": {
        tige(M, 0, 0, 0, 0, 0.45, 0, 0.018, "#4f7a32");
        for (let i = 0; i < 14; i++) { const a = i * 2.4 + r(), y = 0.1 + (i / 14) * 0.4; feuille(F.large, choisir(VF, r), M, 0, y, 0, (id === "aubergine" ? 0.16 : 0.11) * (1.1 - i / 30), a, 0.35 + r() * 0.3, 0.7); }
        const c = id === "aubergine" ? "#3e1f5c" : id === "piment" ? "#d0231a" : choisir(["#d62b1f", "#2f8a2a", "#f2b51e"], r);
        for (let i = 0; i < 4; i++) { const a = i * 1.6 + r(); poser(F.boule, c, Math.cos(a) * 0.08, 0.18 + r() * 0.15, -Math.sin(a) * 0.08, id === "aubergine" ? 0.07 : 0.06, id === "aubergine" ? 0.16 : id === "piment" ? 0.1 : 0.08, id === "aubergine" ? 0.07 : 0.06, 0, 0, 0.2, M); }
        break;
      }
      case "pdt": for (let i = 0; i < 9; i++) { const a = i * 2.4 + r(); tige(M, 0, 0, 0, Math.cos(a) * 0.08, 0.3 + r() * 0.12, -Math.sin(a) * 0.08, 0.012, "#4f7a32"); composee(M, r, Math.cos(a) * 0.08, 0.3 + r() * 0.1, -Math.sin(a) * 0.08, 0.17, a, 0.15, choisir(VF, r)); } fruits(M, r, 6, "#f4f1ea", 0.03, 0.42, 0.5, 0.08, F.petite); break;
      case "courgette": case "concombre": case "melon": case "courge": case "potiron": {
        const n = id === "concombre" || id === "melon" ? 9 : 7, L = (id === "courgette" || id === "courge" || id === "potiron" ? 0.3 : 0.2) * Math.min(1.6, k / 1.4);
        for (let i = 0; i < n; i++) { const a = i * 2.4 + r(), d = L * 0.9, h = 0.12 + r() * 0.18; tige(M, 0, 0.02, 0, Math.cos(a) * d * 0.6, h, -Math.sin(a) * d * 0.6, 0.012, "#6f9e3a"); feuille(F.lobee, choisir(VF, r), M, Math.cos(a) * d * 0.6, h, -Math.sin(a) * d * 0.6, L, a, 0.15 + r() * 0.25); }
        if (r() < 0.8) poser(F.boule, "#f3c623", 0, 0.16, 0, 0.06, 0.04, 0.06, 0, 0, 0, M); // une fleur
        if (id === "courge" || id === "potiron") poser(F.boule, "#e8761a", s * 0.3, 0.13, s * 0.1, 0.32, 0.25, 0.32, 0, 0, 0, M);
        else if (id === "melon") poser(F.boule, "#c9b25a", s * 0.25, 0.08, -s * 0.1, 0.16, 0.15, 0.16, 0, 0, 0, M);
        else poser(F.cyl, id === "courgette" ? "#2f5e26" : "#4b8f2f", s * 0.22, 0.05, s * 0.18, 0.06, id === "courgette" ? 0.3 : 0.22, 0.06, r(), 0, Math.PI / 2, M);
        break;
      }
      case "haricot": case "pois": {
        const h = id === "pois" ? 0.9 : 1.5; tuteur(M, h);
        for (let i = 0; i < 26; i++) { const y = 0.06 + (i / 26) * (h - 0.08), a = i * 1.9 + r(); feuille(F.foliole, choisir(VF, r), M, Math.cos(a) * 0.025, y, -Math.sin(a) * 0.025, id === "pois" ? 0.08 : 0.13, a, 0.15, 1.2); }
        for (let i = 0; i < 6; i++) { const a = r() * 6.28; poser(F.cyl, id === "pois" ? "#8cc152" : "#6aa83a", Math.cos(a) * 0.06, 0.2 + r() * (h - 0.4), -Math.sin(a) * 0.06, 0.014, 0.13, 0.02, 0, 0.15, 0, M); }
        break;
      }
      case "feve": for (let i = 0; i < 3; i++) { const x = (r() - 0.5) * 0.08, z = (r() - 0.5) * 0.08; tige(M, x, 0, z, x, 0.75, z, 0.016, "#4f7a32"); for (let j = 0; j < 6; j++) feuille(F.foliole, choisir(VF, r), M, x, 0.15 + j * 0.1, z, 0.08, j * 2.2 + r(), 0.3); } fruits(M, r, 6, "#3f7f35", 0.025, 0.2, 0.6, 0.06, F.cyl, 3.5); break;
      case "chou": case "brocoli": case "chou-fleur": {
        const bleu = id === "chou" ? ["#6f9e8f", "#7fae9c", "#5f8f80"] : ["#5d8c72", "#6b9a7e"];
        rosette(M, r, 9, bleu, 0.24 * Math.min(1.4, k / 1.6), 0.18, 0.35, 1.2, F.large, 1.1);
        if (id === "chou") { poser(F.boule, "#b9d6c3", 0, 0.14, 0, 0.22, 0.2, 0.22, 0, 0, 0, M); for (let i = 0; i < 4; i++) feuille(F.large, "#9cc4ae", M, 0, 0.05, 0, 0.17, i * 1.57 + r(), 1.25, 1.2); }
        else for (let i = 0; i < 9; i++) { const a = i * 2.4, d = i ? 0.04 : 0; poser(F.boule, id === "brocoli" ? choisir(["#2f5e3a", "#38693f"], r) : choisir(["#f3efe1", "#ece5cf"], r), Math.cos(a) * d, 0.24, -Math.sin(a) * d, 0.07, 0.06, 0.07, 0, 0, 0, M); }
        break;
      }
      case "carotte": case "panais": case "radis": case "navet": case "betterave": {
        const h = { carotte: 0.26, panais: 0.3, radis: 0.13, navet: 0.2, betterave: 0.24 }[id];
        if (id === "betterave") { rosette(M, r, 7, ["#3f6b34", "#4a7a3a"], h, h * 0.8, 0.9, 1.3, F.large, 0.8); for (let i = 0; i < 4; i++) { const a = i * 1.6; tige(M, 0, 0.03, 0, Math.cos(a) * 0.03, 0.1, -Math.sin(a) * 0.03, 0.008, "#9b1f3f"); } }
        else for (let i = 0; i < (id === "radis" ? 6 : 10); i++) { const a = i * 2.4 + r(); feuille(id === "radis" || id === "navet" ? F.foliole : F.etroite, choisir(id === "carotte" || id === "panais" ? ["#4f9e33", "#5aab3a"] : VF, r), M, 0, 0.02, 0, h * (0.8 + r() * 0.3), a, 1.05 + r() * 0.3, id === "carotte" || id === "panais" ? 1.6 : 1); }
        const c = { carotte: "#ee7a1c", panais: "#efe3c2", radis: "#d8285a", navet: "#efe9f2", betterave: "#6e1834" }[id], R = { carotte: 0.022, panais: 0.025, radis: 0.028, navet: 0.045, betterave: 0.045 }[id];
        poser(F.boule, c, 0, R * 0.4, 0, R * 2, R * 1.6, R * 2, 0, 0, 0, M);
        if (id === "navet") poser(F.boule, "#a14f9c", 0, R * 0.9, 0, R * 1.6, R * 0.6, R * 1.6, 0, 0, 0, M);
        break;
      }
      case "oignon": case "echalote": case "ail": for (let i = 0; i < 5; i++) { const a = i * 2.4 + r(); tige(M, 0, 0.03, 0, Math.cos(a) * 0.05, 0.28 + r() * 0.08, -Math.sin(a) * 0.05, 0.009, "#5c9478"); } poser(F.boule, id === "ail" ? "#f1ece0" : id === "oignon" ? "#c99a4e" : "#b5715a", 0, 0.03, 0, s * 0.3, s * 0.28, s * 0.3, 0, 0, 0, M); break;
      case "poireau": poser(F.cyl, "#eef0e0", 0, 0.11, 0, 0.045, 0.22, 0.045, 0, 0, 0, M); for (let i = 0; i < 6; i++) feuille(F.etroite, "#4f7f63", M, 0, 0.2 + i * 0.02, 0, 0.32, (i % 2) * Math.PI + r() * 0.3, 1.0 + i * 0.05, 2.2); break;
      case "mais": tige(M, 0, 0, 0, 0, 1.7, 0, 0.03, "#7aa83c"); for (let i = 0; i < 9; i++) feuille(F.etroite, choisir(["#5f9a33", "#6aa83a"], r), M, 0, 0.25 + i * 0.15, 0, 0.6, i * 2.6 + r(), 0.7, 2); poser(F.boule, "#e8d27a", 0.06, 0.9, 0, 0.07, 0.2, 0.07, 0, 0, 0.3, M); for (let i = 0; i < 5; i++) tige(M, 0, 1.7, 0, Math.cos(i * 1.3) * 0.1, 1.9, Math.sin(i * 1.3) * 0.1, 0.006, "#d9c46a"); break;
      case "blette": for (let i = 0; i < 7; i++) { const a = i * 2.4 + r(), c = choisir(["#d8323a", "#f2c12e", "#f4f1e4"], r); tige(M, 0, 0, 0, Math.cos(a) * 0.05, 0.18, -Math.sin(a) * 0.05, 0.01, c); feuille(F.frisee, "#2f6b2b", M, Math.cos(a) * 0.05, 0.18, -Math.sin(a) * 0.05, 0.2, a, 0.6 + r() * 0.3, 0.9); } break;
      case "celeri": for (let i = 0; i < 9; i++) { const a = i * 2.4 + r(); tige(M, 0, 0, 0, Math.cos(a) * 0.05, 0.3, -Math.sin(a) * 0.05, 0.01, "#9cc95a"); feuille(F.foliole, "#5aa03a", M, Math.cos(a) * 0.05, 0.3, -Math.sin(a) * 0.05, 0.08, a, 0.3); } break;
      case "fraisier": for (let i = 0; i < 7; i++) { const a = i * 2.4 + r(), d = 0.06; tige(M, 0, 0, 0, Math.cos(a) * d, 0.1, -Math.sin(a) * d, 0.005, "#5b8a34"); for (const c of [-0.7, 0, 0.7]) feuille(F.foliole, "#2f7d32", M, Math.cos(a) * d, 0.1, -Math.sin(a) * d, 0.06, a + c, 0.2); } fruits(M, r, 4, "#d8202c", 0.022, 0.02, 0.05, 0.09, F.boule, 1.3); break;
      case "capucine": rosette(M, r, 10, ["#7cb342", "#8bc34a"], 0.09, 0.07, 0.3, 0.7, F.foliole, 1.5); fruits(M, r, 6, "#f28c1a", 0.03, 0.1, 0.18, 0.1, F.petite); break;
      case "basilic": for (let i = 0; i < 4; i++) { const a = i * 1.6; tige(M, 0, 0, 0, Math.cos(a) * 0.03, 0.22, -Math.sin(a) * 0.03, 0.006, "#5b9a3a"); for (let j = 0; j < 4; j++) feuille(F.foliole, "#4caf50", M, Math.cos(a) * 0.03, 0.08 + j * 0.05, -Math.sin(a) * 0.03, 0.06, j * 1.6 + a, 0.3); } break;
      case "persil": case "aneth": case "roquette": case "ciboulette": for (let i = 0; i < 10; i++) { const a = i * 2.4 + r(); feuille(id === "roquette" ? F.large : F.etroite, id === "aneth" ? "#8fc74f" : id === "roquette" ? "#4c9a2a" : id === "ciboulette" ? "#4d8f45" : "#2e7d32", M, 0, 0.01, 0, 0.13 + r() * 0.05, a, 1.0 + r() * 0.3, id === "roquette" ? 0.5 : 1.3); } break;
      case "laitue": rosette(M, r, 16, ["#86c24a", "#9ad35a", "#b0df73"], 0.17 * Math.min(1.3, k), 0.09, 0.25, 1.15, F.frisee); break;
      case "chicoree": rosette(M, r, 16, ["#93c95a", "#b7dc7a", "#d4ea9e"], 0.14, 0.07, 0.3, 1.2, F.frisee, 0.8); break;
      case "mache": rosette(M, r, 8, ["#3f8f3a", "#4a9a40"], 0.06, 0.04, 0.2, 0.6, F.foliole, 1.2); break;
      case "epinard": rosette(M, r, 10, ["#2f7d32", "#3a8a38"], 0.13, 0.08, 0.3, 0.9, F.large, 0.9); break;
      default: rosette(M, r, 10, VC, 0.13 * Math.min(1.4, k), 0.08, 0.3, 1.0, F.large, 0.9);
    }
  }


  /* ---------- Planches et bacs ---------- */
  const CASE = 0.25;
  function planche(p, x, z, ry) {
    const L = p.cols * CASE, W = p.rows * CASE, bac = !!(p.bac || p.rond);
    const h = bac ? Math.max(0.15, Math.min(0.8, (p.prof || 35) / 100)) : 0.14, pieds = bac && p.pieds ? 0.6 : 0, haut = h + pieds, ep = 0.05;
    const bois = mat("#ffffff", { map: tex("bois", 1) }), terre = mat("#ffffff", { map: tex("terre", Math.max(1, Math.round(L))) });
    if (p.rond) {
      objet(new T.CylinderGeometry(L / 2 + ep, L / 2 + ep, h, 28, 1, true), new T.MeshLambertMaterial({ map: tex("bois", 3), side: T.DoubleSide }), x, pieds + h / 2, z);
      objet(new T.CircleGeometry(L / 2, 28).rotateX(-Math.PI / 2), terre, x, haut - 0.03, z, 0, false);
    } else {
      const M = matrice(x, 0, z, ry);
      const cote = (gx, gz, lx, lz) => { const me = objet(new T.BoxGeometry(lx, h, lz), bois, 0, 0, 0); me.applyMatrix4(m4().makeTranslation(gx, pieds + h / 2, gz)); me.applyMatrix4(M); };
      cote(0, -W / 2 - ep / 2, L + 2 * ep, ep); cote(0, W / 2 + ep / 2, L + 2 * ep, ep); cote(-L / 2 - ep / 2, 0, ep, W); cote(L / 2 + ep / 2, 0, ep, W);
      const sol = objet(new T.BoxGeometry(L, 0.02, W), terre, 0, 0, 0, 0, false); sol.applyMatrix4(m4().makeTranslation(0, haut - 0.04, 0)); sol.applyMatrix4(M);
      if (pieds) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const pi = objet(new T.BoxGeometry(0.07, pieds, 0.07), bois, 0, 0, 0); pi.applyMatrix4(m4().makeTranslation(a * (L / 2 - 0.04), pieds / 2, b * (W / 2 - 0.04))); pi.applyMatrix4(M); }
    }
    // Les plants, à leur place dans les cases
    const B = matrice(x, haut - 0.03, z, ry), vus = new Set(), r = hasard(String(p.nom).length * 97 + p.cols * 13 + p.rows);
    const cases = Object.entries(p.cases || {}).map(([k, id]) => [k, id, k.split(",").map(Number)]).sort((a, b) => a[2][0] - b[2][0] || a[2][1] - b[2][1]).map(([k, id]) => [k, id]);
    for (const [k, id] of cases) {
      if (vus.has(k)) continue;
      const [ri, ci] = k.split(",").map(Number), c = (typeof CULTURE !== "undefined" && CULTURE[id]) || {}, base = c.idb || id;
      const pl = c.place || [1, 1];
      // un grand légume prend un bloc de cases : on le pose une fois, au milieu du bloc
      const bloc = [];
      for (let i = 0; i < pl[1]; i++) for (let j = 0; j < pl[0]; j++) { const kk = ri + i + "," + (ci + j); if (p.cases[kk] === id && !vus.has(kk)) bloc.push(kk); }
      bloc.forEach((kk) => vus.add(kk));
      const lx = (ci + pl[0] / 2) * CASE - L / 2, lz = (ri + pl[1] / 2) * CASE - W / 2;
      if (p.rond && Math.hypot(lx, lz) > L / 2) continue;
      const s = Math.max(pl[0], pl[1]) * CASE;
      if (pl[0] === 1 && pl[1] === 1) { // petits légumes : plusieurs par case
        const n = ["radis", "carotte", "panais", "oignon", "ail", "echalote", "mache", "epinard", "roquette", "navet", "betterave"].includes(base) ? 4 : 1, d = CASE / 4;
        const pos = n === 4 ? [[-d, -d], [d, -d], [-d, d], [d, d]] : [[0, 0]];
        for (const [a, b] of pos) legume(base, m4().makeTranslation(lx + a, 0, lz + b).premultiply(B), n === 4 ? CASE / 2 : CASE, r);
      } else legume(base, m4().makeTranslation(lx, 0, lz).premultiply(B), s, r);
    }
  }

  /* ---------- Le reste du jardin ---------- */
  const SOLS = { beton: "beton", dalles: "dalles", pave: "pave", gravier: "gravier", cailloux: "gravier", sable: "gravier", pouzzolane: "terre", bois: "bois", brf: "paille", ecorce: "terre", paille: "paille", paillage: "paille", terre: "terre", herbe: null, ardoise: "ardoise" };
  const LINEAIRES = new Set(["haie", "cloture", "vigne", "petitfruit", "treillis", "portail", "portillon"]);
  // Une forme plate (liste de points en mètres, x vers la droite, y vers le bas du plan), dessus à la hauteur 0, épaisse de `ep`.
  // Les coordonnées de texture sont en mètres : une texture de répétition 0,8 fait un motif d'environ 1,2 m.
  function dalle(pts, ep) {
    const sh = new T.Shape(pts.map(([a, b]) => new T.Vector2(a, b)));
    const g = new T.ExtrudeGeometry(sh, { depth: ep, bevelEnabled: false }); g.rotateX(Math.PI / 2); return g;
  }
  function element(o) {
    let L = Math.max(0.05, (o.l || 100) / 100), W = Math.max(0.05, (o.w || 100) / 100), ry = -((o.rot || 0) * Math.PI) / 180;
    const x = o.x / 100, z = o.y / 100, r = hasard(Math.round(o.x * 7 + o.y * 13));
    if (LINEAIRES.has(o.type) && W > L && !o.pts) { [L, W] = [W, L]; ry -= Math.PI / 2; } // une clôture dessinée en hauteur sur le plan
    const M = matrice(x, 0, z, ry);
    const plat = (nom, couleur, y = 0.012) => {
      const t = nom && SOLS[nom] !== undefined ? SOLS[nom] : nom, m = t ? mat("#ffffff", { map: tex(t, 0.8) }) : mat(couleur || "#5da83a");
      const geo = o.pts ? dalle(o.pts.map(([a, b]) => [a / 100, b / 100]), 0.02) : dalle([[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]], 0.02);
      return objet(geo, m, x, y + 0.01, z, ry, false);
    };
    switch (o.type) {
      case "allee": case "terrasse": case "revetement": {
        if (o.aspect === "bache" || o.aspect === "toile") return plat(null, "#2b2b2b");
        if (o.aspect === "bacheverte") return plat(null, "#2f5d34");
        return plat(o.aspect || "beton", null, o.type === "revetement" ? 0.008 : 0.014);
      }
      case "poulailler": return poulailler(o, x, z, L, W, ry, M, r);
      case "maison": case "cabanon": {
        const mur = o.type === "maison" ? 2.6 : o.type === "cabanon" ? 2 : 1.1, toit = Math.min(L, W) * (o.aspect === "plat" ? 0 : 0.35);
        const cMur = o.type === "maison" ? (o.aspect === "brun" ? "#c9a27a" : "#efe4cf") : "#9b6b3c";
        objet(new T.BoxGeometry(L, mur, W), o.type === "maison" ? mat(cMur, { map: tex("enduit", 1), cle: "enduit" }) : mat(cMur), x, mur / 2, z, ry);
        if (toit > 0) {
          const s = new T.Shape([new T.Vector2(-W / 2 - 0.25, 0), new T.Vector2(W / 2 + 0.25, 0), new T.Vector2(0, toit + 0.1)]);
          const g = new T.ExtrudeGeometry(s, { depth: L + 0.3, bevelEnabled: false }); g.translate(0, 0, -(L + 0.3) / 2); g.rotateY(Math.PI / 2);
          const nomT = o.aspect === "ardoise" ? "ardoise" : "tuile"; objet(g, o.type === "maison" ? mat("#ffffff", { map: tex(nomT, 2) }) : mat("#7a3b26"), x, mur, z, ry);
        } else objet(new T.BoxGeometry(L + 0.2, 0.15, W + 0.2), mat("#8a8f96"), x, mur + 0.07, z, ry);
        if (o.type === "maison") { // porte et fenêtres côté jardin (en bas du plan), cheminée, soubassement
          poser(F.cube, "#6b4a2f", -L * 0.15, 1.05, W / 2 + 0.01, 0.95, 2.1, 0.04, 0, 0, 0, M);
          poser(F.cube, "#f4efe4", -L * 0.15, 2.14, W / 2 + 0.03, 1.1, 0.08, 0.06, 0, 0, 0, M);
          for (const fx of [-0.38, 0.12, 0.35]) { poser(F.cube, "#f4efe4", fx * L, 1.5, W / 2 + 0.01, 1.14, 1.24, 0.05, 0, 0, 0, M); poser(F.cube, "#7fb4cf", fx * L, 1.5, W / 2 + 0.03, 1, 1.1, 0.04, 0, 0, 0, M); poser(F.cube, "#f4efe4", fx * L, 1.5, W / 2 + 0.05, 0.05, 1.1, 0.02, 0, 0, 0, M); poser(F.cube, "#e8e1d2", fx * L, 0.92, W / 2 + 0.06, 1.25, 0.06, 0.14, 0, 0, 0, M); for (const b of [-1, 1]) poser(F.cube, "#4f6f52", fx * L + b * 0.72, 1.5, W / 2 + 0.04, 0.32, 1.2, 0.04, 0, 0, 0, M); }
          poser(F.cube, "#b8ab95", 0, 0.12, 0, L + 0.04, 0.24, W + 0.04, 0, 0, 0, M);
          if (toit > 0) poser(F.cube, "#a85a3c", L * 0.28, mur + toit * 0.75, -W * 0.12, 0.5, toit * 0.9 + 0.5, 0.5, 0, 0, 0, M);
        } else poser(F.cube, "#4a3220", 0, mur * 0.4, W / 2 + 0.01, Math.min(0.8, L * 0.4), mur * 0.75, 0.04, 0, 0, 0, M);
        return;
      }
      case "serre": {
        const h = 2.3, verre = mat("#dff3ff", { verre: true, lisse: true });
        objet(new T.BoxGeometry(L, h * 0.7, W), verre, x, h * 0.35, z, ry, false);
        const s = new T.Shape([new T.Vector2(-W / 2, 0), new T.Vector2(W / 2, 0), new T.Vector2(0, h * 0.3)]), g = new T.ExtrudeGeometry(s, { depth: L, bevelEnabled: false }); g.translate(0, 0, -L / 2); g.rotateY(Math.PI / 2);
        objet(g, verre, x, h * 0.7, z, ry, false);
        for (let i = 0; i <= Math.max(2, Math.round(L / 1.2)); i++) { const px = -L / 2 + (i * L) / Math.max(2, Math.round(L / 1.2)); for (const b of [-1, 1]) poser(F.cube, "#d9dde0", px, h * 0.35, (b * W) / 2, 0.04, h * 0.7, 0.04, 0, 0, 0, M); poser(F.cube, "#d9dde0", px, h * 0.85, 0, 0.04, 0.04, W, 0, 0, 0, M); }
        poser(F.cube, "#d9dde0", 0, h, 0, L, 0.05, 0.05, 0, 0, 0, M);
        return;
      }
      case "arbre": {
        const R = Math.min(L, W) / 2, sapin = /sapin|conif|pin|thuya/.test(o.aspect || ""), tronc = Math.max(1, R * 0.8);
        poser(F.cyl, "#7a5232", 0, tronc / 2, 0, 0.12 + R * 0.04, tronc, 0.12 + R * 0.04, 0, 0, 0, M);
        if (sapin) { for (let i = 0; i < 3; i++) poser(F.cone, "#2f6b3a", 0, tronc * 0.6 + i * R * 0.7 + R * 0.5, 0, R * 2 * (1 - i * 0.25), R * 1.2, R * 2 * (1 - i * 0.25), r() * 6, 0, 0, M); return; }
        const vert = choisir(["#4f9a37", "#5aa83f", "#468c32", "#5c9e3a"], r), fe = mat(vert, { map: tex("feuillage", 1.5), cle: "feuillage" });
        for (let i = 0; i < 2; i++) poser(F.cyl, "#6e4a2c", 0, tronc * 0.9, 0, 0.06, R * 1.1, 0.06, i * 1.6 + r(), 0.7, 0, M); // deux branches
        for (let i = 0; i < 7; i++) { const a = i * 0.9 + r(), d = i ? R * (0.4 + r() * 0.15) : 0, g = F.feuilles.clone(); g.scale(R * (1.05 + r() * 0.25), R * (0.85 + r() * 0.25), R * (1.05 + r() * 0.25)); g.translate(Math.cos(a) * d, tronc + R * (i ? 0.7 + r() * 0.15 : 1.05), Math.sin(a) * d); g.applyMatrix4(M); objet(g, fe, 0, 0, 0, 0); }
        const coul = { pommier: "#d8312b", cerisier: "#b3122e", prunier: "#6b2f7a", poirier: "#d6c247", abricotier: "#f19a2b", pecher: "#f28c5c", kaki: "#f07a12", cognassier: "#e0c23a", figuier: "#5b3b5f", olivier: "#4a5a2a", fruitier: "#d8312b" }[o.aspect];
        if (coul) for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = R * (0.78 + r() * 0.2), hh = tronc + R * (0.55 + r() * 0.4); poser(F.boule, coul, Math.cos(a) * d, hh, Math.sin(a) * d, 0.15, 0.15, 0.15, 0, 0, 0, M); }
        return;
      }
      case "arbuste": case "petitfruit": case "vigne": case "haie": {
        const haut = { haie: 1.6, vigne: 1.5, petitfruit: 1.1, arbuste: 1.1 }[o.type], n = Math.max(1, Math.round(L / Math.max(0.5, W * 0.9))), cs = o.type === "haie" ? ["#2f6b3a", "#356f3e", "#295f33"] : ["#4f9a37", "#5aa83f"];
        if (o.type === "vigne") for (let i = 0; i <= n; i++) poser(F.cyl, "#8a6a45", -L / 2 + (i * L) / n, haut / 2, 0, 0.05, haut, 0.05, 0, 0, 0, M);
        if (o.type === "haie") { // une haie taillée : un bloc feuillu aux bords adoucis
          const fe = mat("#3f7d3a", { map: tex("feuillage", 2), cle: "feuillage" }), g = new T.BoxGeometry(L, haut * 0.9, W * 0.9, Math.max(2, Math.round(L * 2)), 4, 2), p = g.attributes.position;
          for (let i = 0; i < p.count; i++) { const k = 1 + (Math.sin(p.getX(i) * 7.3) * Math.cos(p.getY(i) * 5.1) + Math.sin(p.getZ(i) * 9.7)) * 0.035; p.setXYZ(i, p.getX(i), p.getY(i) * k, p.getZ(i) * k); }
          g.computeVertexNormals(); g.translate(0, haut * 0.45, 0); g.applyMatrix4(M); objet(g, fe, 0, 0, 0, 0);
          const dessus = new T.CylinderGeometry(W * 0.45, W * 0.45, L, 10, 1).rotateZ(Math.PI / 2).scale(1, 0.45, 1); dessus.translate(0, haut * 0.9, 0); dessus.applyMatrix4(M); objet(dessus, fe, 0, 0, 0, 0);
        } else for (let i = 0; i < n; i++) { const px = -L / 2 + ((i + 0.5) * L) / n; poser(F.boule, choisir(cs, r), px, haut * 0.55, 0, (L / n) * 1.25, haut * 1.05, W * 1.1, r() * 6, 0, 0, M); }
        const baies = { framboisier: "#d6264d", groseillier: "#e3242b", cassissier: "#2b1640", myrtillier: "#3a4a8a", murier: "#2b1640", maquereau: "#9bbf3a", fraisier: "#e3242b", rosier: "#e0457b", hortensia: "#7aa0e0", lavande: "#9a7fd1", noir: "#3b2350", blanc: "#cfd56a", kiwi: "#8a6a3a", lilas: "#b48ad6" }[o.aspect];
        if (baies) for (let i = 0; i < 10 * n; i++) poser(F.petite, baies, (r() - 0.5) * L, haut * (0.3 + r() * 0.6), (r() - 0.5) * W * 1.1, 0.07, 0.07, 0.07, 0, 0, 0, M);
        return;
      }
      case "cloture": case "portail": case "portillon": case "treillis": {
        const h = o.type === "treillis" ? 1.8 : o.type === "cloture" ? 1.3 : 1.4, n = Math.max(1, Math.round(L / 1.8)), c = o.aspect === "metal" ? "#5b6268" : "#c08a55", fonce = o.aspect === "metal" ? "#3f454a" : "#8e5f33";
        for (let i = 0; i <= n; i++) poser(F.cube, fonce, -L / 2 + (i * L) / n, h / 2, 0, 0.13, h, 0.13, 0, 0, 0, M);
        const barres = o.type === "cloture" ? 3 : o.type === "treillis" ? 6 : 5;
        for (let i = 0; i < barres; i++) poser(F.cube, c, 0, (h * (i + 0.6)) / (barres + 0.2), 0, L, 0.11, 0.06, 0, 0, 0, M);
        if (o.type === "treillis") for (let i = 0; i <= n * 4; i++) poser(F.cube, c, -L / 2 + (i * L) / (n * 4), h / 2, 0, 0.03, h, 0.03, 0, 0, 0, M);
        return;
      }
      case "compost": {
        for (let i = 0; i < 4; i++) poser(F.cube, "#8a5f35", 0, 0.1 + i * 0.2, W / 2, L, 0.15, 0.04, 0, 0, 0, M), poser(F.cube, "#8a5f35", 0, 0.1 + i * 0.2, -W / 2, L, 0.15, 0.04, 0, 0, 0, M), poser(F.cube, "#8a5f35", L / 2, 0.1 + i * 0.2, 0, 0.04, 0.15, W, 0, 0, 0, M), poser(F.cube, "#8a5f35", -L / 2, 0.1 + i * 0.2, 0, 0.04, 0.15, W, 0, 0, 0, M);
        poser(F.boule, "#5b3a24", 0, 0.55, 0, L * 0.9, 0.4, W * 0.9, 0, 0, 0, M);
        return;
      }
      case "eau": { // le récupérateur vert de la vidéo, sur ses parpaings
        const R = Math.min(L, W) / 2, h = Math.max(0.9, R * 2.2);
        poser(F.cube, "#d8d2c4", 0, 0.1, 0, R * 2.1, 0.2, R * 2.1, 0, 0, 0, M);
        poser(F.cyl, "#3fa64a", 0, 0.2 + h / 2, 0, R * 2, h, R * 2, 0, 0, 0, M);
        poser(F.cyl, "#2f8a3a", 0, 0.2 + h + 0.03, 0, R * 2.1, 0.06, R * 2.1, 0, 0, 0, M);
        poser(F.cube, "#f4f1e6", 0, 0.2 + h * 0.62, R * 0.98, R * 0.9, h * 0.22, 0.02, 0, 0, 0, M);
        return;
      }
      case "puits": { const R = Math.min(L, W) / 2; poser(F.cyl, "#a8a296", 0, 0.4, 0, R * 2, 0.8, R * 2, 0, 0, 0, M); poser(F.cyl, "#2b5d7a", 0, 0.79, 0, R * 1.6, 0.02, R * 1.6, 0, 0, 0, M); for (const b of [-1, 1]) poser(F.cube, "#7a5232", b * R * 0.9, 1.2, 0, 0.08, 0.9, 0.08, 0, 0, 0, M); poser(F.cone, "#7a3b26", 0, 1.8, 0, R * 2.4, 0.5, R * 2.4, Math.PI / 4, 0, 0, M); return; }
      case "mare": if (o.pts) { objet(dalle(o.pts.map(([a, b]) => [a / 100, b / 100]), 0.02), mat("#4aa3c8", { lisse: true }), x, 0.025, z, ry, false); return; } objet(new T.CylinderGeometry(0.5, 0.5, 1, 32).scale(L, 0.02, W), mat("#4aa3c8", { lisse: true }), x, 0.015, z, ry, false); objet(new T.CylinderGeometry(0.5, 0.5, 1, 32).scale(L + 0.3, 0.015, W + 0.3), mat("#9a9183"), x, 0.008, z, ry, false); return;
      case "robinet": case "elec": poser(F.cube, o.type === "elec" ? "#e6e2d6" : "#8a6a45", 0, 0.4, 0, 0.1, 0.8, 0.1, 0, 0, 0, M); poser(F.cube, o.type === "elec" ? "#2f6fb5" : "#b8bcc0", 0, 0.75, 0.06, 0.08, 0.08, 0.06, 0, 0, 0, M); return;
      case "banc": poser(F.cube, "#9b7249", 0, 0.45, 0, L, 0.06, Math.max(0.35, W), 0, 0, 0, M); for (const b of [-1, 1]) poser(F.cube, "#6b4a2f", (b * L) / 2.4, 0.22, 0, 0.06, 0.45, Math.max(0.35, W), 0, 0, 0, M); return;
      default: poser(F.cube, "#b9b3a6", 0, 0.25, 0, L, 0.5, W, 0, 0, 0, M);
    }
  }

  /* ---------- Le poulailler (poules.js) : un parc grillagé avec son abri à la place choisie sur le plan ---------- */
  function poulailler(o, x, z, L, W, ry, M, r) {
    const bord = o.pts ? o.pts.map(([a, b]) => [a / 100, b / 100]) : [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]], H = 1.6;
    objet(dalle(bord, 0.02), mat("#ffffff", { map: tex("battue", 0.8), cle: "battue" }), x, 0.012, z, ry, false);
    const grille = (len, h) => mat("#ffffff", { map: grillage(len, h), grille: true });
    bord.forEach(([a, b], i) => {
      const [c, d] = bord[(i + 1) % bord.length], len = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(len / 2)), th = -Math.atan2(d - b, c - a);
      for (let k = 0; k < n; k++) poser(F.cyl, "#7a5a3a", a + ((c - a) * k) / n, H / 2, b + ((d - b) * k) / n, 0.08, H, 0.08, 0, 0, 0, M);
      const mil = new T.Vector3((a + c) / 2, 0, (b + d) / 2).applyMatrix4(M), pan = new T.PlaneGeometry(len, H - 0.05), me = objet(pan, grille(len, H - 0.05), mil.x, H / 2, mil.z, ry + th, false); me.receiveShadow = false;
      poser(F.cube, "#8a6a45", (a + c) / 2, H, (b + d) / 2, len, 0.04, 0.04, th, 0, 0, M);
    });
    const P = typeof cabanePoules === "function" ? cabanePoules(o) : { x: -o.l / 2 + 12, y: -o.w / 2 + 12, l: 150, w: 130 };
    const bl = P.l / 100, bw = P.w / 100, cx = (P.x + P.l / 2) / 100, cz = (P.y + P.w / 2) / 100, h = 1.05, pied = 0.3, Mc = new T.Matrix4().multiplyMatrices(M, matrice(cx, 0, cz, 0));
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) poser(F.cube, "#6e4a2c", (sx * bl) / 2.3, pied / 2, (sz * bw) / 2.3, 0.07, pied, 0.07, 0, 0, 0, Mc);
    const c0 = new T.Vector3(0, 0, 0).applyMatrix4(Mc);
    objet(new T.BoxGeometry(bl, h, bw), mat("#ffffff", { map: tex("bois", 1.5) }), c0.x, pied + h / 2, c0.z, ry);
    const s = new T.Shape([new T.Vector2(-bw / 2 - 0.12, 0), new T.Vector2(bw / 2 + 0.12, 0), new T.Vector2(0, 0.45)]), g = new T.ExtrudeGeometry(s, { depth: bl + 0.2, bevelEnabled: false }); g.translate(0, 0, -(bl + 0.2) / 2); g.rotateY(Math.PI / 2);
    objet(g, mat("#7a3b26"), c0.x, pied + h, c0.z, ry);
    poser(F.cube, "#3a2616", 0, pied + 0.3, bw / 2 + 0.01, 0.3, 0.34, 0.03, 0, 0, 0, Mc); // la trappe
    poser(F.cube, "#9b7249", 0, pied / 2, bw / 2 + 0.35, 0.28, 0.03, 0.75, 0, -0.45, 0, Mc); // la rampe
    const n = Math.min(30, typeof nbPoules === "function" ? nbPoules(o.poules) : 3) + (o.coq ? 1 : 0), dedans = polyDedans(bord);
    for (let i = 0; i < n; i++) {
      let px = 0, pz = 0; for (let k = 0; k < 40; k++) { px = (r() - 0.5) * (L - 0.6); pz = (r() - 0.5) * (W - 0.6); if (dedans(px, pz) && (Math.abs(px - cx) > bl / 2 + 0.3 || Math.abs(pz - cz) > bw / 2 + 0.6)) break; }
      const coq = o.coq && i === n - 1, plume = coq ? "#7a3a1c" : choisir(["#b5652d", "#f2ede3", "#8a4a22", "#d9a05b"], r), a = r() * 6.28, Mp = new T.Matrix4().multiplyMatrices(M, matrice(px, 0, pz, a)), k = coq ? 1.25 : 1;
      poser(F.boule, plume, 0, 0.17 * k, 0, 0.26 * k, 0.2 * k, 0.18 * k, 0, 0, 0, Mp);
      poser(F.boule, plume, 0.12 * k, 0.3 * k, 0, 0.11 * k, 0.12 * k, 0.1 * k, 0, 0, 0, Mp);
      poser(F.cube, "#d9261c", 0.13 * k, 0.37 * k, 0, 0.06 * k, 0.05 * k, 0.02, 0, 0, 0, Mp);
      poser(F.cone, "#e8a21a", 0.19 * k, 0.3 * k, 0, 0.03, 0.06, 0.03, 0, 0, -Math.PI / 2, Mp);
      poser(F.cyl, "#e8a21a", 0, 0.04, 0, 0.015, 0.08, 0.015, 0, 0, 0, Mp);
    }
  }

  /* ---------- La scène ---------- */
  let monde = null, selG = null, cadre = null, selId = null, P3 = null, edition = false, raye = null, changes = 0;
  // Les éléments du jardin et leur emprise au sol (en mètres) : pour savoir ce qu'on touche du doigt.
  function emprises(S) {
    if (!S.terrain) return [];
    const L = [];
    for (const p of S.planches || []) if (p && p.cols && Number.isFinite(p.x)) L.push({ o: p, x: p.x / 100, z: p.y / 100, L: p.cols * CASE, W: p.rows * CASE, r: ((p.rot || 0) * Math.PI) / 180 });
    for (const o of S.objets || []) if (o && Number.isFinite(o.x) && o.type !== "terrain") L.push({ o, x: o.x / 100, z: o.y / 100, L: (o.l || 100) / 100, W: (o.w || 100) / 100, r: ((o.rot || 0) * Math.PI) / 180, plat: ["allee", "terrasse", "revetement"].includes(o.type) });
    return L;
  }
  function viser(S, px, pz) { // le plus petit élément sous ce point du sol
    let mieux = null, aire = Infinity;
    for (const e of emprises(S)) {
      const dx = px - e.x, dz = pz - e.z, lx = dx * Math.cos(e.r) + dz * Math.sin(e.r), lz = -dx * Math.sin(e.r) + dz * Math.cos(e.r), m = 0.25;
      if (Math.abs(lx) > e.L / 2 + m || Math.abs(lz) > e.W / 2 + m) continue;
      const a = Math.max(0.3, e.L) * Math.max(0.3, e.W) * (e.plat ? 50 : 1);
      if (a < aire) { aire = a; mieux = e.o; }
    }
    return mieux;
  }

  // (Re)fabrique le jardin. L'élément choisi est fabriqué à part, dans son groupe, pour le faire glisser sans tout refaire.
  function batir() {
    const S = etat();
    for (const g of [monde, selG]) if (g) { const vieux = new Set(); g.traverse((m) => { if (m.geometry) { m.geometry.dispose(); vieux.add(m.geometry); } }); jeter = jeter.filter((x) => !vieux.has(x)); scene.remove(g); }
    monde = new T.Group(); selG = new T.Group(); scene.add(monde, selG); racine = monde;
    const P = (S.planches || []).filter((p) => p && p.cols);
    const places = P.map((p) => (S.terrain && Number.isFinite(p.x) && Number.isFinite(p.y) ? [p.x / 100, p.y / 100, -((p.rot || 0) * Math.PI) / 180] : P3.rangees.get(p)));
    const objets = S.terrain ? (S.objets || []).filter((o) => o && Number.isFinite(o.x) && Number.isFinite(o.y)) : [];
    const sel = selId && [...P, ...objets].find((o) => o.id === selId); if (!sel) selId = null;
    const socle = objet(dalle(P3.bord, 0.45), [mat("#ffffff", { map: tex("herbe", 0.5) }), mat("#ffffff", { map: tex("terre", 1.5) })], 0, 0, 0, 0, false); socle.castShadow = false;
    herbes(S);
    P.forEach((p, i) => p !== sel && places[i] && planche(p, places[i][0], places[i][1], places[i][2]));
    const ordre = (o) => ({ revetement: 0, terrasse: 1, allee: 2 }[o.type] ?? 9);
    objets.filter((o) => o !== sel).sort((a, b) => ordre(a) - ordre(b)).forEach(element);
    fusionner();
    if (sel) {
      racine = selG;
      if (sel.cols) { const i = P.indexOf(sel); planche(sel, places[i][0], places[i][1], places[i][2]); } else element(sel);
      fusionner(); racine = monde;
      // un cadre jaune au sol autour de l'élément choisi
      const e = emprises(S).find((x) => x.o === sel), jaune = new T.MeshBasicMaterial({ color: "#ffd23f" }); jeter.push(jaune);
      cadre = new T.Group(); cadre.position.set(e.x, 0.06, e.z); cadre.rotation.y = -e.r; const b = 0.09, Lc = e.L + 0.3, Wc = e.W + 0.3;
      for (const [x, z, l, w] of [[0, -Wc / 2, Lc + b, b], [0, Wc / 2, Lc + b, b], [-Lc / 2, 0, b, Wc], [Lc / 2, 0, b, Wc]]) { const g = new T.BoxGeometry(l, 0.05, w); jeter.push(g); const m = new T.Mesh(g, jaune); m.position.set(x, 0, z); cadre.add(m); }
      selG.add(cadre);
    }
    $("#v3Choix").hidden = !sel; $(".v3-aide").hidden = !!sel;
    if (sel) $("#v3Nom").textContent = nomDe(sel);
    $("#v3Annuler").hidden = !changes;
    if (vue) vue.sale();
  }

  // Touffes d'herbe dispersées sur la pelouse, pour qu'elle ne soit pas qu'une couleur unie.
  function herbes(S) {
    const r = hasard(21), [x1, z1, x2, z2] = P3.boite, aire = (x2 - x1) * (z2 - z1), n = Math.min(innerWidth < 820 ? 900 : 1800, Math.round(aire * 4)), dedans = polyDedans(P3.bord), occupe = emprises(S);
    for (let i = 0; i < n; i++) {
      const x = x1 + r() * (x2 - x1), z = z1 + r() * (z2 - z1); if (!dedans(x, z)) continue;
      if (occupe.some((e) => { const dx = x - e.x, dz = z - e.z, lx = dx * Math.cos(e.r) + dz * Math.sin(e.r), lz = -dx * Math.sin(e.r) + dz * Math.cos(e.r); return Math.abs(lx) < e.L / 2 + 0.1 && Math.abs(lz) < e.W / 2 + 0.1; })) continue;
      const h = 0.07 + r() * 0.07, cb = ["#4f9a30", "#5fae3c", "#6cb845", "#3f8a2a"][(r() * 4) | 0], a0 = r() * 6.28; for (let b = 0; b < 3; b++) feuille(F.etroite, cb, null, x, 0, z, h, a0 + b * 2.1, 1.1 + r() * 0.3, 0.7); // une touffe de trois brins
      if (r() < 0.04) poser(F.petite, ["#f4f1e6", "#f2d23c", "#c9a2e0"][(r() * 3) | 0], x + 0.03, h + 0.01, z, 0.04, 0.03, 0.04); // une fleur de temps en temps
    }
  }
  function polyDedans(pts) { return (x, z) => { let d = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, zi] = pts[i], [xj, zj] = pts[j]; if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) d = !d; } return d; }; }

  function construire(S) {
    formes();
    rendu = new T.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: false });
    rendu.setPixelRatio(Math.min(innerWidth < 820 ? 1.5 : 2, devicePixelRatio || 1)); rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFSoftShadowMap; rendu.outputColorSpace = T.SRGBColorSpace;
    rendu.toneMapping = T.ACESFilmicToneMapping; rendu.toneMappingExposure = 1.15;
    scene = new T.Scene(); scene.background = texture(256, (g, n, hh) => { const d = g.createLinearGradient(0, 0, 0, hh); d.addColorStop(0, "#8ec0e2"); d.addColorStop(0.55, "#d8ecf3"); d.addColorStop(1, "#f3eee2"); g.fillStyle = d; g.fillRect(0, 0, n, hh); const r = hasard(31); g.filter = "blur(10px)"; for (let i = 0; i < 9; i++) { const x = r() * n, y = hh * (0.04 + r() * 0.22), w = 50 + r() * 90; g.fillStyle = "rgba(255,255,255,.5)"; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + (k - 2) * w * 0.28, y + (r() - 0.5) * 8, w * 0.32, 12 + r() * 10, 0, 0, 7); g.fill(); } } g.filter = "none"; }, 1, 512);

    // Sans terrain dessiné, les planches sont rangées côte à côte (et ne se déplacent pas ici).
    const P = (S.planches || []).filter((p) => p && p.cols), rangees = new Map();
    let ax = 0, az = 0, rang = 0;
    if (!S.terrain) for (const p of P) { const L = p.cols * CASE, W = p.rows * CASE; if (ax > 6) { ax = 0; az += rang + 0.8; rang = 0; } rangees.set(p, [ax + L / 2, az + W / 2, 0]); ax += L + 0.8; rang = Math.max(rang, W); }
    let x1 = Infinity, x2 = -Infinity, z1 = Infinity, z2 = -Infinity;
    const voir = (x, z, d) => { x1 = Math.min(x1, x - d); x2 = Math.max(x2, x + d); z1 = Math.min(z1, z - d); z2 = Math.max(z2, z + d); };
    if (S.terrain) { voir(0, 0, 0); voir(S.terrain.l / 100, S.terrain.w / 100, 0); (S.terrain.pts || []).forEach(([a, b]) => voir(a / 100, b / 100, 0)); }
    else P.forEach((p) => { const [x, z] = rangees.get(p); voir(x, z, Math.max(p.cols, p.rows) * CASE / 2 + 0.8); });
    if (!Number.isFinite(x1)) { x1 = z1 = 0; x2 = z2 = 4; }
    const cx = (x1 + x2) / 2, cz = (z1 + z2) / 2, taille = Math.max(3, x2 - x1, z2 - z1);
    const bord = S.terrain ? (S.terrain.pts || [[0, 0], [S.terrain.l, 0], [S.terrain.l, S.terrain.w], [0, S.terrain.w]]).map(([a, b]) => [a / 100, b / 100]) : [[x1, z1], [x2, z1], [x2, z2], [x1, z2]];
    P3 = { rangees, bord, boite: [x1, z1, x2, z2] };
    edition = !!S.terrain; selId = null; changes = 0;

    // Lumière de fin d'après-midi : ciel bleuté, soleil chaud, ombres douces
    scene.add(new T.HemisphereLight("#eaf4ff", "#5d7a3a", 1.25));
    const soleil = new T.DirectionalLight("#ffe7c2", 2.9), d = taille * 0.8;
    soleil.position.set(cx - taille * 0.6, taille * 1.1, cz + taille * 0.8); soleil.target.position.set(cx, 0, cz); scene.add(soleil, soleil.target);
    soleil.castShadow = true; Object.assign(soleil.shadow.camera, { left: -d, right: d, top: d, bottom: -d, near: 0.5, far: taille * 4 }); soleil.shadow.mapSize.set(innerWidth < 820 ? 1024 : 2048, innerWidth < 820 ? 1024 : 2048); soleil.shadow.bias = -0.0005; soleil.shadow.normalBias = 0.02; soleil.shadow.radius = 3;

    batir();
    cam = new T.PerspectiveCamera(40, 1, 0.1, taille * 10);
    vue = controles({ cx, cz, lx: x2 - x1, lz: z2 - z1, taille });
    const taillage = () => { const w = toile.clientWidth, h = toile.clientHeight; if (!w || !h) return; rendu.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 50 : 40; cam.updateProjectionMatrix(); vue.cadrer(); };
    taillage(); const ro = new ResizeObserver(taillage); ro.observe(toile); jeter.push({ dispose: () => ro.disconnect() });
    const tour = () => { boucle = requestAnimationFrame(tour); if (vue.maj()) rendu.render(scene, cam); };
    tour();
  }

  /* ---------- Modifier depuis la 3D : déplacer, tourner, supprimer ----------
     Chaque changement passe par l'historique de l'app (memo) puis rendre() : il est enregistré et visible sur le plan. */
  function choisirEl(o) { if ((o ? o.id : null) === selId) return; selId = o ? o.id : null; batir(); }
  function trouverSel() { const S = etat(); return selId && [...(S.planches || []), ...(S.objets || [])].find((o) => o.id === selId); }
  function changer(f) { memo(); f(); changes++; lacher(); rendre(); batir(); }
  function poserA(o, dx, dz) {
    const t = etat().terrain; if (!t) return;
    changer(() => { o.x = Math.round(Math.max(0, Math.min(t.l, o.x + dx * 100)) / 5) * 5; o.y = Math.round(Math.max(0, Math.min(t.w, o.y + dz * 100)) / 5) * 5; });
  }
  $("#v3Tourner").addEventListener("click", () => { const o = trouverSel(); if (o) changer(() => { o.rot = (((o.rot || 0) + 45) % 360 + 360) % 360; }); });
  $("#v3Ok").addEventListener("click", () => choisirEl(null));
  $("#v3Suppr").addEventListener("click", async () => {
    const o = trouverSel(); if (!o) return;
    if (o.cols && Object.keys(o.cases || {}).length && !(await demander(`Supprimer « ${o.nom} » et ses légumes ?`))) return;
    selId = null; changer(() => { const S = etat(); S.planches = S.planches.filter((x) => x.id !== o.id); S.objets = (S.objets || []).filter((x) => x.id !== o.id); });
    info(`${nomDe(o)} supprimé. « Annuler » pour revenir en arrière.`);
  });
  $("#v3Annuler").addEventListener("click", () => { annuler(); changes = Math.max(0, changes - 1); lacher(); batir(); });

  /* ---------- Se déplacer, zoomer, tourner ----------
     Comme une carte : un doigt fait glisser le jardin, deux doigts zooment (le point pincé reste sous les doigts) et font pivoter le jardin.
     Toucher un élément le choisit ; on le fait alors glisser au doigt. Tourner et pencher : par les boutons (ou clic droit à la souris). */
  function controles({ cx, cz, lx, lz, taille }) {
    const cible = new T.Vector3(cx, 0.3, cz), but = { az: 0.4, el: 0.9, dist: taille, x: cx, z: cz };
    let az = but.az, el = but.el, dist = but.dist, touche = false, sale = true, elan = null, dernierTap = 0;
    const doigts = new Map(); let geste = null;
    const EL = [0.03, 1.5], borneD = (d) => Math.max(1, Math.min(taille * 3, d));
    // Plus la vue s'approche de l'horizontale, plus on regarde haut : au ras du sol, on est à hauteur d'yeux (1,6 m).
    const yeux = () => 0.3 + 1.3 * Math.max(0, 1 - el / 0.6);
    const borneC = () => { cible.x = Math.max(cx - lx / 2 - 3, Math.min(cx + lx / 2 + 3, cible.x)); cible.z = Math.max(cz - lz / 2 - 3, Math.min(cz + lz / 2 + 3, cible.z)); };
    const placer = () => { cible.y = yeux(); cam.position.set(cible.x + dist * Math.cos(el) * Math.sin(az), cible.y + dist * Math.sin(el), cible.z + dist * Math.cos(el) * Math.cos(az)); cam.lookAt(cible); cam.updateMatrixWorld(); };
    const fixe = () => { Object.assign(but, { az, el, dist, x: cible.x, z: cible.z }); sale = true; };
    const ensemble = (a, e) => { // la plus petite distance où tout le jardin tient à l'écran
      const coins = []; for (const x of [cx - lx / 2, cx + lx / 2]) for (const z of [cz - lz / 2, cz + lz / 2]) for (const y of [0, 2.5]) coins.push(new T.Vector3(x, y, z));
      const tient = (d) => { cam.position.set(cx + d * Math.cos(e) * Math.sin(a), 0.3 + d * Math.sin(e), cz + d * Math.cos(e) * Math.cos(a)); cam.lookAt(cx, 0.3, cz); cam.updateMatrixWorld(); return coins.every((c) => { const v = c.clone().project(cam); return Math.abs(v.x) < 0.92 && Math.abs(v.y) < 0.8 && v.z < 1; }); };
      let lo = 2, hi = taille * 3; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (tient(m)) hi = m; else lo = m; } return hi;
    };
    const cadrer = (force) => { if (touche && !force) return; Object.assign(but, { az: 0.4, el: 0.9, x: cx, z: cz }); but.dist = ensemble(but.az, but.el); if (!touche) { az = but.az; el = but.el; dist = but.dist; cible.x = cx; cible.z = cz; } sale = true; };
    const rayon = new T.Raycaster(), ndc = (px, py) => { const r = toile.getBoundingClientRect(); return new T.Vector2(((px - r.left) / r.width) * 2 - 1, -((py - r.top) / r.height) * 2 + 1); };
    const sol = (px, py, h = 0) => { rayon.setFromCamera(ndc(px, py), cam); const v = rayon.ray.direction; if (v.y > -0.03) return null; const t = (h - rayon.ray.origin.y) / v.y; return rayon.ray.origin.clone().addScaledVector(v, t); };
    const touchePoint = (px, py) => { rayon.setFromCamera(ndc(px, py), cam); const h = rayon.intersectObjects([selG, monde], true)[0]; return h ? h.point : sol(px, py); };
    // Garde le point du sol `A` sous le doigt (px, py) : c'est ce qui donne l'impression de tenir le jardin.
    const tenir = (A, px, py) => {
      placer(); const P = A && sol(px, py);
      if (P) { cible.x += A.x - P.x; cible.z += A.z - P.z; }
      else if (geste && geste.lx != null) { const dx = px - geste.lx, dy = py - geste.ly, k = (Math.max(dist, 3) * 1.4) / Math.max(320, toile.clientHeight), cA = Math.cos(az), sA = Math.sin(az); cible.x -= (dx * cA + dy * sA) * k; cible.z -= (-dx * sA + dy * cA) * k; } // pas de sol sous le doigt : glisser = avancer, reculer, se décaler
      if (geste) { geste.lx = px; geste.ly = py; }
      borneC(); placer();
    };
    const maj = () => {
      const t = performance.now();
      if (elan) { const dt = Math.min(40, t - elan.t); elan.t = t; cible.x += elan.vx * dt; cible.z += elan.vz * dt; borneC(); but.x = cible.x; but.z = cible.z; elan.vx *= Math.pow(0.992, dt); elan.vz *= Math.pow(0.992, dt); if (Math.hypot(elan.vx, elan.vz) < 0.00005) elan = null; sale = true; }
      const lisse = 0.2, avant = az + el + dist + cible.x + cible.z;
      az += (but.az - az) * lisse; el += (but.el - el) * lisse; dist += (but.dist - dist) * lisse; cible.x += (but.x - cible.x) * lisse; cible.z += (but.z - cible.z) * lisse;
      if (Math.abs(az + el + dist + cible.x + cible.z - avant) < 1e-5 && !sale) return false;
      placer(); sale = false; return true;
    };
    const centre = () => { const l = [...doigts.values()]; if (l.length === 1) return { x: l[0].x, y: l[0].y, d: 0 }; const [a, b] = l; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) }; };
    const commencer = (e, suite) => {
      if (geste && geste.mode === "objet") selG.position.set(0, 0, 0); // un nouveau geste dès que le nombre de doigts change
      const c = centre(), n = doigts.size, souris = e && e.pointerType === "mouse";
      if (n === 1 && souris && (e.button === 2 || e.shiftKey)) return (geste = { mode: "tourner", px: c.x, py: c.y });
      if (n === 1 && edition && selId && !suite) { const P = touchePoint(c.x, c.y), o = P && viser(etat(), P.x, P.z); if (o && o.id === selId) return (geste = { mode: "objet", A: sol(c.x, c.y), dx: 0, dz: 0, x0: c.x, y0: c.y, t0: performance.now() }); }
      const fs = [...doigts.values()];
      geste = { mode: n === 2 ? "pince" : "carte", A: sol(c.x, c.y), A1: n === 2 && sol(fs[0].x, fs[0].y), A2: n === 2 && sol(fs[1].x, fs[1].y), tourne: false, ang0: n === 2 ? Math.atan2(fs[1].y - fs[0].y, fs[1].x - fs[0].x) : 0, d0: c.d, dist0: dist, x0: c.x, y0: c.y, t0: performance.now(), deja: !!suite, traces: [] };
    };
    const bas = (e) => { e.preventDefault(); dlg.classList.add("v3-vu"); touche = true; elan = null; toile.setPointerCapture(e.pointerId); doigts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (doigts.size > 2) return; commencer(e, doigts.size === 2); };
    const bouge = (e) => {
      if (!doigts.has(e.pointerId) || !geste) return; doigts.set(e.pointerId, { x: e.clientX, y: e.clientY }); const c = centre();
      if (Math.hypot(c.x - geste.x0, c.y - geste.y0) > 8) { geste.bouge = true; dernierTap = 0; }
      if (geste.mode === "tourner") { az -= (c.x - geste.px) * 0.006; el = Math.max(EL[0], Math.min(EL[1], el + (c.y - geste.py) * 0.004)); geste.px = c.x; geste.py = c.y; fixe(); return; }
      if (geste.mode === "objet") { const P = sol(c.x, c.y); if (P && geste.A) { geste.dx = P.x - geste.A.x; geste.dz = P.z - geste.A.z; selG.position.set(geste.dx, 0, geste.dz); sale = true; } return; }
      if (geste.mode === "pince" && !geste.penche && !geste.tourne && Math.abs(c.y - geste.y0) > 18 && Math.abs(c.d - geste.d0) < Math.abs(c.y - geste.y0) * 0.4 && Math.abs(c.x - geste.x0) < Math.abs(c.y - geste.y0) * 0.6) { geste.penche = true; geste.el0 = el; geste.y0 = c.y; }
      if (geste.penche) { el = Math.max(EL[0], Math.min(EL[1], geste.el0 + (c.y - geste.y0) * 0.0045)); fixe(); return; } // deux doigts vers le haut : on descend vers le sol
      if (geste.mode === "pince" && geste.d0 && c.d) { dist = borneD(geste.dist0 * (geste.d0 / c.d)); tordre(); }
      tenir(geste.A, c.x, c.y);
      geste.traces.push([performance.now(), cible.x, cible.z]); if (geste.traces.length > 6) geste.traces.shift();
      fixe();
    };
    const haut = (e) => {
      if (!doigts.has(e.pointerId)) return; doigts.delete(e.pointerId); const g = geste;
      if (doigts.size) { commencer(null, true); return; } // il reste un doigt : on continue à glisser, sans à-coup
      geste = null; if (!g) return;
      if (g.mode === "objet") { const o = trouverSel(); selG.position.set(0, 0, 0); if (g.bouge && o && Math.hypot(g.dx, g.dz) > 0.02) poserA(o, g.dx, g.dz); sale = true; return; }
      if (g.mode === "carte" && g.bouge && g.traces.length > 2) { const [t0, x0, z0] = g.traces[0], [t1, x1, z1] = g.traces[g.traces.length - 1], dt = t1 - t0; if (dt > 0 && performance.now() - t1 < 80) elan = { vx: (x1 - x0) / dt, vz: (z1 - z0) / dt, t: performance.now() }; }
      if (!g.bouge && !g.deja && (g.mode === "carte" || g.mode === "objet") && performance.now() - g.t0 < 450) { // un toucher
        const t = performance.now();
        if (t - dernierTap < 320) { dernierTap = 0; zoomVers(0.55, g.x0, g.y0); return; }
        dernierTap = t;
        if (edition) { const P = touchePoint(g.x0, g.y0); choisirEl(P ? viser(etat(), P.x, P.z) : null); }
      }
    };
    // Deux doigts qui pivotent : le jardin pivote avec eux (au-delà de 15° à l'écran, pour ne pas tourner en zoomant ou en penchant).
    function tordre() {
      const g = geste; if (!g.A1 || !g.A2) return;
      const fs = [...doigts.values()], ecart = () => { placer(); const P1 = sol(fs[0].x, fs[0].y), P2 = sol(fs[1].x, fs[1].y); if (!P1 || !P2) return null; let d = Math.atan2(g.A2.z - g.A1.z, g.A2.x - g.A1.x) - Math.atan2(P2.z - P1.z, P2.x - P1.x); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
      const d = ecart(); if (d == null) return;
      if (!g.tourne) { let a = Math.atan2(fs[1].y - fs[0].y, fs[1].x - fs[0].x) - g.ang0; while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; if (Math.abs(a) < 0.26 || g.penche) return; g.tourne = true; } // un vrai pivot des doigts à l'écran (15°)
      const az0 = az; az = az0 + d; const d2 = ecart(); if (d2 == null || Math.abs(d2) > Math.abs(d)) { az = az0 - d; const d3 = ecart(); if (d3 == null || Math.abs(d3) > Math.abs(d)) az = az0; }
    }
    function zoomVers(f, px, py) { const A = px == null ? null : sol(px, py); touche = true; dist = borneD(dist * f); if (A) tenir(A, px, py); fixe(); }
    const molette = (e) => { e.preventDefault(); elan = null; zoomVers(Math.exp(e.deltaY * 0.0015), e.clientX, e.clientY); };
    const rien = (e) => e.preventDefault();
    const boutons = {
      v3Gauche: () => { but.az += Math.PI / 4; },
      v3Droite: () => { but.az -= Math.PI / 4; },
      v3Plus: () => { but.dist = borneD(but.dist * 0.65); },
      v3Moins: () => { but.dist = borneD(but.dist / 0.65); },
      v3Tout: () => { touche = false; cadrer(true); },
    };
    // Le curseur « Hauteur » : en haut, vue de dessus ; en bas, au ras du sol.
    const curseur = $("#v3Haut"), versCurseur = () => { if (!curseur.matches(":active")) curseur.value = Math.round(((but.el - EL[0]) / (EL[1] - EL[0])) * 100); };
    const surCurseur = () => { touche = true; elan = null; but.el = EL[0] + (curseur.value / 100) * (EL[1] - EL[0]); sale = true; };
    curseur.addEventListener("input", surCurseur);
    const ecoute = [["pointerdown", bas], ["pointermove", bouge], ["pointerup", haut], ["pointercancel", haut], ["wheel", molette, { passive: false }], ["contextmenu", rien]];
    ecoute.forEach(([t, f, o]) => toile.addEventListener(t, f, o));
    const pasZoom = (e) => e.preventDefault(); dlg.addEventListener("gesturestart", pasZoom); // Safari : pas de zoom de la page
    const clics = Object.entries(boutons).map(([id, f]) => { const b = $("#" + id), g = () => { touche = true; elan = null; f(); sale = true; }; b.addEventListener("click", g); return [b, g]; });
    return { maj: () => { const r = maj(); if (r) versCurseur(); return r; }, cadrer, sale: () => { sale = true; }, fin: () => { curseur.removeEventListener("input", surCurseur); ecoute.forEach(([t, f]) => toile.removeEventListener(t, f)); dlg.removeEventListener("gesturestart", pasZoom); clics.forEach(([b, g]) => b.removeEventListener("click", g)); } };
  }
}
