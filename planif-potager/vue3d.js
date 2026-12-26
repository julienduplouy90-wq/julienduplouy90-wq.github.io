/* Vue 3D du potager (demande de l'utilisateur, 2026-12-26) : le plan tel qu'il est, en volumes façon dessin animé.
   On la regarde seulement : on tourne au doigt, on zoome en pinçant ; les changements se font sur le plan.
   La bibliothèque Three.js (vendor/three.module.min.js, licence MIT) n'est chargée qu'à l'ouverture.
   Unités : 1 = 1 mètre ; le x du plan devient X, son y devient Z ; une planche garde ses cases de 25 cm. */
const V3D = ((document.currentScript && document.currentScript.src.match(/[?&]v=(\w+)/)) || [])[1] || "1";

function creerVue3d({ $, etat, info, ouvrirDlg }) {
  const dlg = $("#vue3dDlg");
  let toile = $("#vue3dToile");
  let T = null, rendu = null, scene = null, cam = null, boucle = 0, jeter = [], vue = null;

  $("#plan3d").addEventListener("click", ouvrir);
  $("#plan3dB").addEventListener("click", ouvrir);
  $("#v3Fermer").addEventListener("click", () => dlg.close());
  $("#v3Photo").addEventListener("click", photo);
  dlg.addEventListener("close", fermer);

  async function ouvrir() {
    ouvrirDlg("#vue3dDlg");
    $("#v3Charge").hidden = false;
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
    scene = cam = vue = null;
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
  function texture(taille, dessin, rep = 1) {
    const c = document.createElement("canvas"); c.width = c.height = taille; const g = c.getContext("2d"); dessin(g, taille);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; jeter.push(t); return t;
  }
  const hasard = (graine) => { let s = graine >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  function taches(g, n, couleurs, rmin, rmax, r) { for (let i = 0; i < n; i++) { g.fillStyle = couleurs[(r() * couleurs.length) | 0]; g.beginPath(); g.ellipse(r() * g.canvas.width, r() * g.canvas.height, rmin + r() * (rmax - rmin), rmin + r() * (rmax - rmin) * 0.7, r() * 3, 0, 7); g.fill(); } }
  const TEX = {
    herbe: () => texture(256, (g, n) => { const r = hasard(7); g.fillStyle = "#5da83a"; g.fillRect(0, 0, n, n); taches(g, 900, ["#4f9a30", "#69b545", "#579f36", "#77bf4f"], 1, 4, r); }),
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
  const texCache = {};
  const tex = (nom, rep = 1) => { const t = (texCache[nom] = texCache[nom] || TEX[nom]()).clone(); t.repeat.set(rep, rep); t.needsUpdate = true; jeter.push(t); return t; };

  /* ---------- Matières et formes ---------- */
  const mats = {};
  function mat(couleur, opt = {}) {
    if (opt.map) { const m = new T.MeshLambertMaterial({ color: couleur, map: opt.map }); jeter.push(m); return m; }
    const k = couleur + (opt.lisse ? "l" : "") + (opt.verre ? "v" : "");
    if (!mats[k]) { mats[k] = new T.MeshLambertMaterial({ color: couleur, flatShading: !opt.lisse, ...(opt.verre ? { transparent: true, opacity: 0.28, depthWrite: false } : {})}); jeter.push(mats[k]); }
    return mats[k];
  }
  let F = null; // formes de base, de taille 1
  function formes() {
    F = { boule: new T.IcosahedronGeometry(0.5, 1), petite: new T.IcosahedronGeometry(0.5, 0), cone: new T.ConeGeometry(0.5, 1, 6), cyl: new T.CylinderGeometry(0.5, 0.5, 1, 8), cube: new T.BoxGeometry(1, 1, 1), lame: new T.ConeGeometry(0.5, 1, 3) };
    Object.values(F).forEach((g) => jeter.push(g));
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
      const me = new T.Mesh(geo, mat(couleur)); me.castShadow = true; me.receiveShadow = true; scene.add(me);
    }
    tas.clear();
  }
  // Un objet à part (texture, verre) : il garde sa propre forme.
  function objet(geo, matiere, x, y, z, ry = 0, ombre = true) {
    const me = new T.Mesh(geo, matiere); me.position.set(x, y, z); me.rotation.y = ry; me.castShadow = ombre; me.receiveShadow = true; scene.add(me); jeter.push(geo); return me;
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
  function legume(id, M, s, r) { // s : largeur de la place en mètres
    switch (id) {
      case "tomate": tuteur(M, 1.2); for (let i = 0; i < 4; i++) poser(F.boule, choisir(VERT, r), (r() - 0.5) * 0.12, 0.25 + i * 0.24, (r() - 0.5) * 0.12, s * 0.55, 0.32, s * 0.55, r() * 6, 0, 0, M); fruits(M, r, 9, "#e53925", 0.065, 0.3, 1.0, s * 0.3); fruits(M, r, 3, "#f39c33", 0.06, 0.6, 1.0, s * 0.3); break;
      case "aubergine": for (let i = 0; i < 3; i++) poser(F.boule, choisir(FONCE, r), 0, 0.18 + i * 0.16, 0, s * 0.6, 0.3, s * 0.6, r() * 6, 0, 0, M); fruits(M, r, 4, "#4b2a6b", 0.06, 0.15, 0.4, s * 0.3, F.boule, 2.1); break;
      case "poivron": for (let i = 0; i < 2; i++) poser(F.boule, choisir(FONCE, r), 0, 0.18 + i * 0.16, 0, s * 0.6, 0.3, s * 0.6, r() * 6, 0, 0, M); fruits(M, r, 4, r() > 0.5 ? "#d62b1f" : "#3f9b2a", 0.07, 0.15, 0.35, s * 0.3, F.boule, 1.3); break;
      case "pdt": for (let i = 0; i < 5; i++) { const a = i * 1.26; poser(F.boule, choisir(FONCE, r), Math.cos(a) * s * 0.18, 0.2, Math.sin(a) * s * 0.18, s * 0.45, 0.35, s * 0.45, a, 0, 0, M); } fruits(M, r, 5, "#f4f1ea", 0.03, 0.36, 0.42, s * 0.25, F.petite); break;
      case "courgette": case "concombre": case "melon": case "courge": {
        const n = 7; for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + r(), d = s * 0.25; poser(F.boule, choisir(VERT, r), Math.cos(a) * d, 0.16, Math.sin(a) * d, s * 0.42, 0.12, s * 0.42, a, 0.3 * Math.cos(a), 0.3 * Math.sin(a), M); }
        poser(F.boule, "#4f9e33", 0, 0.22, 0, s * 0.35, 0.2, s * 0.35, 0, 0, 0, M);
        if (id === "courge") poser(F.boule, "#ef7d1a", s * 0.28, 0.13, s * 0.12, 0.3, 0.24, 0.3, 0, 0, 0, M);
        else if (id === "melon") poser(F.boule, "#d9c25a", s * 0.25, 0.09, -s * 0.1, 0.17, 0.16, 0.17, 0, 0, 0, M);
        else poser(F.cyl, id === "courgette" ? "#2f6b2a" : "#4b8f2f", s * 0.22, 0.05, s * 0.18, 0.07, 0.32, 0.07, r(), 0, Math.PI / 2, M);
        break;
      }
      case "haricot": case "pois": tuteur(M, id === "pois" ? 0.9 : 1.4); for (let i = 0; i < 9; i++) { const a = i * 2.3; poser(F.petite, choisir(VERT, r), Math.cos(a) * 0.05, 0.12 + i * (id === "pois" ? 0.09 : 0.14), Math.sin(a) * 0.05, 0.11, 0.08, 0.11, a, 0, 0, M); } fruits(M, r, 4, "#7cbf3b", 0.025, 0.3, 1.2, 0.1, F.cyl, 5); break;
      case "feve": for (let i = 0; i < 3; i++) poser(F.cyl, "#3f7d35", (r() - 0.5) * s * 0.3, 0.4, (r() - 0.5) * s * 0.3, 0.035, 0.8, 0.035, 0, 0, 0, M); fruits(M, r, 8, "#3a8a38", 0.07, 0.2, 0.75, s * 0.15); break;
      case "chou": touffe(M, r, s, 0.25, ["#6f9e8f", "#7fae9c", "#5d8c7d"], 7); poser(F.boule, "#a9cbb9", 0, 0.24, 0, s * 0.45, 0.28, s * 0.45, 0, 0, 0, M); break;
      case "brocoli": touffe(M, r, s, 0.3, ["#5d8c7d", "#4d7c6d"], 6); poser(F.boule, "#2f6b3a", 0, 0.36, 0, s * 0.38, 0.22, s * 0.38, 0, 0, 0, M); break;
      case "chou-fleur": touffe(M, r, s, 0.3, ["#5d8c7d", "#6f9e8f"], 7); poser(F.boule, "#f3efe1", 0, 0.32, 0, s * 0.35, 0.2, s * 0.35, 0, 0, 0, M); break;
      case "carotte": case "panais": fanes(M, r, s, 0.28, "#59a83a", 5); poser(F.cyl, id === "carotte" ? "#f07c1e" : "#efe3c2", 0, 0.01, 0, s * 0.22, 0.03, s * 0.22, 0, 0, 0, M); break;
      case "radis": fanes(M, r, s, 0.14, "#5aa83c", 4); poser(F.boule, "#e0315a", 0, 0.03, 0, s * 0.3, s * 0.28, s * 0.3, 0, 0, 0, M); break;
      case "navet": fanes(M, r, s, 0.2, "#5aa83c", 4); poser(F.boule, "#efe9f2", 0, 0.04, 0, s * 0.4, s * 0.35, s * 0.4, 0, 0, 0, M); poser(F.boule, "#a14f9c", 0, 0.07, 0, s * 0.3, s * 0.15, s * 0.3, 0, 0, 0, M); break;
      case "betterave": fanes(M, r, s, 0.24, "#4f7a3a", 5); poser(F.boule, "#7b1f3b", 0, 0.04, 0, s * 0.4, s * 0.35, s * 0.4, 0, 0, 0, M); break;
      case "oignon": case "echalote": case "ail": for (let i = 0; i < 4; i++) { const a = i * 1.6 + r(); poser(F.cyl, "#5c9e47", Math.cos(a) * 0.012, 0.15, Math.sin(a) * 0.012, 0.018, 0.3, 0.018, 0, Math.cos(a) * 0.2, Math.sin(a) * 0.2, M); } poser(F.boule, id === "ail" ? "#f1ece0" : id === "oignon" ? "#c99a4e" : "#b5715a", 0, 0.03, 0, s * 0.32, s * 0.3, s * 0.32, 0, 0, 0, M); break;
      case "poireau": poser(F.cyl, "#eef0e0", 0, 0.1, 0, 0.06, 0.2, 0.06, 0, 0, 0, M); for (let i = 0; i < 5; i++) { const a = i * 1.25 + r(); poser(F.lame, "#3f7f4a", Math.cos(a) * 0.04, 0.32, Math.sin(a) * 0.04, 0.07, 0.36, 0.02, a, Math.cos(a) * 0.45, Math.sin(a) * 0.45, M); } break;
      case "mais": poser(F.cyl, "#7aa83c", 0, 0.8, 0, 0.04, 1.6, 0.04, 0, 0, 0, M); for (let i = 0; i < 6; i++) { const a = i * 2.4; poser(F.lame, "#5f9a33", Math.cos(a) * 0.12, 0.4 + i * 0.2, Math.sin(a) * 0.12, 0.08, 0.6, 0.02, a, Math.cos(a) * 1, Math.sin(a) * 1, M); } poser(F.boule, "#f2cf3a", 0.06, 0.9, 0, 0.07, 0.2, 0.07, 0, 0, 0, M); break;
      case "blette": for (let i = 0; i < 5; i++) { const a = i * 1.26 + r(); poser(F.cyl, choisir(["#d8323a", "#f2c12e", "#f4f1e4"], r), Math.cos(a) * 0.03, 0.12, Math.sin(a) * 0.03, 0.02, 0.24, 0.02, 0, Math.cos(a) * 0.3, Math.sin(a) * 0.3, M); poser(F.boule, "#2f6b2b", Math.cos(a) * 0.09, 0.28, Math.sin(a) * 0.09, 0.14, 0.05, 0.2, a, 0, 0, M); } break;
      case "celeri": for (let i = 0; i < 7; i++) { const a = i * 0.9 + r(); poser(F.cyl, "#8cc152", Math.cos(a) * 0.03, 0.17, Math.sin(a) * 0.03, 0.025, 0.34, 0.025, 0, Math.cos(a) * 0.25, Math.sin(a) * 0.25, M); poser(F.petite, "#5aa03a", Math.cos(a) * 0.09, 0.35, Math.sin(a) * 0.09, 0.09, 0.07, 0.09, 0, 0, 0, M); } break;
      case "fraisier": touffe(M, r, s, 0.16, FONCE, 5); fruits(M, r, 4, "#e2252f", 0.03, 0.03, 0.08, s * 0.4, F.boule, 1.25); break;
      case "capucine": touffe(M, r, s, 0.2, ["#7cb342", "#8bc34a"], 7); fruits(M, r, 6, "#f28c1a", 0.04, 0.15, 0.25, s * 0.35, F.petite); break;
      case "persil": case "aneth": case "roquette": for (let i = 0; i < 8; i++) { const a = i * 0.8 + r(); poser(F.petite, id === "aneth" ? "#8fc74f" : id === "roquette" ? "#4c9a2a" : "#2e7d32", Math.cos(a) * s * 0.18, 0.08 + r() * 0.08, Math.sin(a) * s * 0.18, s * 0.32, 0.1, s * 0.32, a, 0, 0, M); } break;
      case "basilic": touffe(M, r, s, 0.24, ["#4caf50", "#5cbf5a"], 5); break;
      case "laitue": touffe(M, r, s, 0.2, ["#9ad35a", "#86c24a", "#b0df73"], 7); break;
      case "chicoree": touffe(M, r, s, 0.22, ["#b7dc7a", "#a5d66a", "#c9e591"], 7); break;
      case "mache": touffe(M, r, s, 0.09, ["#3f8f3a", "#4a9a40"], 5); break;
      case "epinard": touffe(M, r, s, 0.18, ["#2f7d32", "#3a8a38"], 6); break;
      default: touffe(M, r, s, 0.25, VERT, 6);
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
      case "maison": case "cabanon": case "poulailler": {
        const mur = o.type === "maison" ? 2.6 : o.type === "cabanon" ? 2 : 1.1, toit = Math.min(L, W) * (o.aspect === "plat" ? 0 : 0.35);
        const cMur = o.type === "maison" ? (o.aspect === "brun" ? "#c9a27a" : "#efe4cf") : "#9b6b3c";
        objet(new T.BoxGeometry(L, mur, W), mat(cMur), x, mur / 2, z, ry);
        if (toit > 0) {
          const s = new T.Shape([new T.Vector2(-W / 2 - 0.25, 0), new T.Vector2(W / 2 + 0.25, 0), new T.Vector2(0, toit + 0.1)]);
          const g = new T.ExtrudeGeometry(s, { depth: L + 0.3, bevelEnabled: false }); g.translate(0, 0, -(L + 0.3) / 2); g.rotateY(Math.PI / 2);
          const nomT = o.aspect === "ardoise" ? "ardoise" : "tuile"; objet(g, o.type === "maison" ? mat("#ffffff", { map: tex(nomT, 2) }) : mat("#7a3b26"), x, mur, z, ry);
        } else objet(new T.BoxGeometry(L + 0.2, 0.15, W + 0.2), mat("#8a8f96"), x, mur + 0.07, z, ry);
        if (o.type === "maison") { // porte et fenêtres côté jardin (en bas du plan)
          poser(F.cube, "#6b4a2f", -L * 0.15, 1.05, W / 2 + 0.01, 0.95, 2.1, 0.04, 0, 0, 0, M);
          for (const fx of [-0.38, 0.12, 0.35]) poser(F.cube, "#8fc3dc", fx * L, 1.5, W / 2 + 0.01, 1, 1.1, 0.04, 0, 0, 0, M);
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
        for (let i = 0; i < 6; i++) { const a = i * 1.05 + r(), d = i ? R * 0.45 : 0; poser(F.boule, choisir(["#4f9a37", "#5aa83f", "#468c32"], r), Math.cos(a) * d, tronc + R * (i ? 0.75 : 1), Math.sin(a) * d, R * 1.2, R * 1.0, R * 1.2, a, 0, 0, M); }
        const coul = { pommier: "#d8312b", cerisier: "#b3122e", prunier: "#6b2f7a", poirier: "#d6c247", abricotier: "#f19a2b", pecher: "#f28c5c", kaki: "#f07a12", cognassier: "#e0c23a", figuier: "#5b3b5f", olivier: "#4a5a2a", fruitier: "#d8312b" }[o.aspect];
        if (coul) for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = R * (0.78 + r() * 0.2), hh = tronc + R * (0.55 + r() * 0.4); poser(F.boule, coul, Math.cos(a) * d, hh, Math.sin(a) * d, 0.15, 0.15, 0.15, 0, 0, 0, M); }
        return;
      }
      case "arbuste": case "petitfruit": case "vigne": case "haie": {
        const haut = { haie: 1.6, vigne: 1.5, petitfruit: 1.1, arbuste: 1.1 }[o.type], n = Math.max(1, Math.round(L / Math.max(0.5, W * 0.9))), cs = o.type === "haie" ? ["#2f6b3a", "#356f3e", "#295f33"] : ["#4f9a37", "#5aa83f"];
        if (o.type === "vigne") for (let i = 0; i <= n; i++) poser(F.cyl, "#8a6a45", -L / 2 + (i * L) / n, haut / 2, 0, 0.05, haut, 0.05, 0, 0, 0, M);
        for (let i = 0; i < n; i++) { const px = -L / 2 + ((i + 0.5) * L) / n; poser(F.boule, choisir(cs, r), px, haut * 0.55, 0, (L / n) * 1.25, haut * 1.05, W * 1.1, r() * 6, 0, 0, M); }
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

  /* ---------- La scène ---------- */
  function construire(S) {
    formes();
    rendu = new T.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: "high-performance" });
    rendu.setPixelRatio(Math.min(innerWidth < 820 ? 1.5 : 2, devicePixelRatio || 1)); rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFSoftShadowMap; rendu.outputColorSpace = T.SRGBColorSpace;
    scene = new T.Scene(); scene.background = texture(256, (g, n) => { const d = g.createLinearGradient(0, 0, 0, n); d.addColorStop(0, "#cfe9f4"); d.addColorStop(1, "#f4efe1"); g.fillStyle = d; g.fillRect(0, 0, n, n); });

    // Où sont les planches : celles d'un jardin dessiné gardent leur place, les autres sont rangées côte à côte.
    const P = (S.planches || []).filter((p) => p && p.cols);
    let ax = 0, az = 0, rang = 0;
    const places = P.map((p) => {
      if (S.terrain && Number.isFinite(p.x) && Number.isFinite(p.y)) return [p.x / 100, p.y / 100, -((p.rot || 0) * Math.PI) / 180];
      const L = p.cols * CASE, W = p.rows * CASE;
      if (ax > 6) { ax = 0; az += rang + 0.8; rang = 0; }
      const r = [ax + L / 2, az + W / 2, 0]; ax += L + 0.8; rang = Math.max(rang, W); return r;
    });
    const objets = S.terrain ? (S.objets || []).filter((o) => o && Number.isFinite(o.x) && Number.isFinite(o.y)) : [];
    // Étendue de la scène
    let x1 = Infinity, x2 = -Infinity, z1 = Infinity, z2 = -Infinity;
    const voir = (x, z, d) => { x1 = Math.min(x1, x - d); x2 = Math.max(x2, x + d); z1 = Math.min(z1, z - d); z2 = Math.max(z2, z + d); };
    if (S.terrain) { voir(0, 0, 0); voir(S.terrain.l / 100, S.terrain.w / 100, 0); }
    if (!S.terrain) P.forEach((p, i) => voir(places[i][0], places[i][1], Math.max(p.cols, p.rows) * CASE / 2 + 0.8)); // avec un terrain, on cadre sur ses limites
    if (!Number.isFinite(x1)) { x1 = z1 = 0; x2 = z2 = 4; }
    const cx = (x1 + x2) / 2, cz = (z1 + z2) / 2, taille = Math.max(3, x2 - x1, z2 - z1);

    // Le terrain, comme une maquette : pelouse dessus, terre sur les bords ; rien autour.
    const bord = S.terrain ? (S.terrain.pts || [[0, 0], [S.terrain.l, 0], [S.terrain.l, S.terrain.w], [0, S.terrain.w]]).map(([a, b]) => [a / 100, b / 100]) : [[x1, z1], [x2, z1], [x2, z2], [x1, z2]];
    const socle = objet(dalle(bord, 0.45), [mat("#ffffff", { map: tex("herbe", 0.5) }), mat("#ffffff", { map: tex("terre", 1.5) })], 0, 0, 0, 0, false); socle.castShadow = false;

    P.forEach((p, i) => planche(p, places[i][0], places[i][1], places[i][2]));
    objets.sort((a, b) => ({ revetement: 0, terrasse: 1, allee: 2 }[a.type] ?? 9) - ({ revetement: 0, terrasse: 1, allee: 2 }[b.type] ?? 9)).forEach(element);
    fusionner();

    // Lumière chaude de fin d'après-midi, ombres douces
    scene.add(new T.HemisphereLight("#fff6e0", "#6a8f4a", 1.6));
    const soleil = new T.DirectionalLight("#fff1d6", 2.4), d = taille * 0.8;
    soleil.position.set(cx - taille * 0.6, taille * 1.2, cz + taille * 0.8); soleil.target.position.set(cx, 0, cz); scene.add(soleil, soleil.target);
    soleil.castShadow = true; Object.assign(soleil.shadow.camera, { left: -d, right: d, top: d, bottom: -d, near: 0.5, far: taille * 4 }); soleil.shadow.mapSize.set(innerWidth < 820 ? 1024 : 2048, innerWidth < 820 ? 1024 : 2048); soleil.shadow.bias = -0.0005; soleil.shadow.normalBias = 0.02;

    cam = new T.PerspectiveCamera(40, 1, 0.1, taille * 10);
    vue = controles({ cx, cz, lx: x2 - x1, lz: z2 - z1, taille });
    const taillage = () => { const w = toile.clientWidth, h = toile.clientHeight; if (!w || !h) return; rendu.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 50 : 40; cam.updateProjectionMatrix(); vue.cadrer(); };
    taillage(); const ro = new ResizeObserver(taillage); ro.observe(toile); jeter.push({ dispose: () => ro.disconnect() });
    const tour = () => { boucle = requestAnimationFrame(tour); if (vue.maj()) rendu.render(scene, cam); };
    tour();
  }

  /* ---------- Tourner, zoomer, se déplacer ----------
     Un doigt : tourner autour du jardin (et le pencher en glissant vers le haut ou le bas).
     Deux doigts : pincer pour zoomer, vers l'endroit pincé ; glisser pour se déplacer. Toucher deux fois : zoomer là.
     Boutons pour ceux qui préfèrent : tourner, zoomer, « Tout voir ». Les mouvements des boutons sont adoucis. */
  function controles({ cx, cz, lx, lz, taille }) {
    const cible = new T.Vector3(cx, 0.3, cz), but = { az: 0.4, el: 0.9, dist: taille, x: cx, z: cz };
    let az = but.az, el = but.el, dist = but.dist, touche = false, sale = true;
    const doigts = new Map(); let avant = null, dernierTap = 0;
    const borne = (o) => { o.el = Math.max(0.25, Math.min(1.45, o.el)); o.dist = Math.max(2, Math.min(taille * 3, o.dist)); };
    // La distance qui montre tout le jardin, selon l'écran (téléphone debout ou ordinateur)
    const ensemble = (a, e) => { // on cherche la plus petite distance où les coins du jardin tiennent tous à l'écran
      const coins = []; for (const x of [cx - lx / 2, cx + lx / 2]) for (const z of [cz - lz / 2, cz + lz / 2]) for (const y of [0, 2.5]) coins.push(new T.Vector3(x, y, z));
      const tient = (d) => { cam.position.set(cx + d * Math.cos(e) * Math.sin(a), 0.3 + d * Math.sin(e), cz + d * Math.cos(e) * Math.cos(a)); cam.lookAt(cx, 0.3, cz); cam.updateMatrixWorld(); return coins.every((c) => { const v = c.clone().project(cam); return Math.abs(v.x) < 0.92 && Math.abs(v.y) < 0.8 && v.z < 1; }); };
      let lo = 2, hi = taille * 3; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (tient(m)) hi = m; else lo = m; } return hi;
    };
    const cadrer = (force) => { if (touche && !force) return; but.az = 0.4; but.el = 0.9; but.x = cx; but.z = cz; but.dist = ensemble(but.az, but.el); if (!touche) { az = but.az; el = but.el; dist = but.dist; cible.x = cx; cible.z = cz; } sale = true; };
    const sol = (px, py) => { // le point du sol sous le doigt
      const r = toile.getBoundingClientRect(), v = new T.Vector3(((px - r.left) / r.width) * 2 - 1, -((py - r.top) / r.height) * 2 + 1, 0.5).unproject(cam).sub(cam.position).normalize();
      if (v.y > -0.02) return null; const t = (0.3 - cam.position.y) / v.y; return cam.position.clone().addScaledVector(v, t);
    };
    const zoomVers = (f, px, py) => { // f < 1 : on s'approche, en gardant le point pincé sous les doigts
      const p = px == null ? null : sol(px, py), d0 = dist; dist = Math.max(2, Math.min(taille * 3, dist * f)); const k = 1 - dist / d0;
      if (p) { cible.x += (p.x - cible.x) * k; cible.z += (p.z - cible.z) * k; }
      Object.assign(but, { dist, x: cible.x, z: cible.z }); sale = true;
    };
    const maj = () => {
      const lisse = 0.18, avantPos = az + el + dist + cible.x + cible.z;
      az += (but.az - az) * lisse; el += (but.el - el) * lisse; dist += (but.dist - dist) * lisse; cible.x += (but.x - cible.x) * lisse; cible.z += (but.z - cible.z) * lisse;
      const bouge = Math.abs(az + el + dist + cible.x + cible.z - avantPos) > 1e-5;
      if (!bouge && !sale) return false;
      cam.position.set(cible.x + dist * Math.cos(el) * Math.sin(az), cible.y + dist * Math.sin(el), cible.z + dist * Math.cos(el) * Math.cos(az)); cam.lookAt(cible);
      sale = false; return true;
    };
    const etat = () => { const l = [...doigts.values()]; if (l.length === 1) return { x: l[0].x, y: l[0].y, n: 1 }; const [a, b] = l; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y), n: 2 }; };
    const bas = (e) => {
      touche = true; toile.setPointerCapture(e.pointerId); doigts.set(e.pointerId, { x: e.clientX, y: e.clientY, bouton: e.button }); avant = etat();
      if (doigts.size === 1) { const t = performance.now(); if (t - dernierTap < 300) zoomVers(0.55, e.clientX, e.clientY); dernierTap = t; }
    };
    const bouge = (e) => {
      if (!doigts.has(e.pointerId)) return; doigts.set(e.pointerId, { ...doigts.get(e.pointerId), x: e.clientX, y: e.clientY }); const n = etat();
      if (!avant || n.n !== avant.n) { avant = n; return; }
      const dx = n.x - avant.x, dy = n.y - avant.y, k = 3.2 / Math.max(320, toile.clientWidth);
      if (Math.abs(dx) + Math.abs(dy) > 3) dernierTap = 0;
      if (n.n === 2 || [...doigts.values()][0].bouton === 2) { // se déplacer (et zoomer en pinçant)
        if (n.n === 2 && avant.d && n.d) zoomVers(avant.d / n.d, n.x, n.y);
        const s = (dist * 1.6) / Math.max(320, toile.clientHeight), cA = Math.cos(az), sA = Math.sin(az);
        cible.x -= (dx * cA + dy * sA) * s; cible.z -= (-dx * sA + dy * cA) * s;
      } else { az -= dx * k; el += dy * k * 0.5; } // tourner surtout ; pencher doucement
      but.az = az; but.el = el; but.dist = dist; but.x = cible.x; but.z = cible.z; borne(but); el = but.el; dist = but.dist; sale = true; avant = n;
    };
    const haut = (e) => { doigts.delete(e.pointerId); avant = doigts.size ? etat() : null; };
    const molette = (e) => { e.preventDefault(); touche = true; zoomVers(Math.exp(e.deltaY * 0.0015), e.clientX, e.clientY); };
    const rien = (e) => e.preventDefault();
    const boutons = {
      v3Gauche: () => { touche = true; but.az += Math.PI / 4; },
      v3Droite: () => { touche = true; but.az -= Math.PI / 4; },
      v3Plus: () => { touche = true; but.dist = Math.max(2, but.dist * 0.65); },
      v3Moins: () => { touche = true; but.dist = Math.min(taille * 3, but.dist / 0.65); },
      v3Tout: () => { touche = false; cadrer(true); touche = true; sale = true; },
    };
    const ecoute = [["pointerdown", bas], ["pointermove", bouge], ["pointerup", haut], ["pointercancel", haut], ["wheel", molette, { passive: false }], ["contextmenu", rien]];
    ecoute.forEach(([t, f, o]) => toile.addEventListener(t, f, o));
    const geste = (e) => e.preventDefault(); dlg.addEventListener("gesturestart", geste); // Safari : pas de zoom de la page
    const clics = Object.entries(boutons).map(([id, f]) => { const b = $("#" + id), g = () => { f(); sale = true; }; b.addEventListener("click", g); return [b, g]; });
    return { maj, cadrer, fin: () => { ecoute.forEach(([t, f]) => toile.removeEventListener(t, f)); dlg.removeEventListener("gesturestart", geste); clics.forEach(([b, g]) => b.removeEventListener("click", g)); } };
  }
}
