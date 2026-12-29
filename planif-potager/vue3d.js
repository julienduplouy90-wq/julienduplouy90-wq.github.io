/* Vue 3D du potager (demande de l'utilisateur, 2026-12-26) : le plan tel qu'il est, en volumes façon dessin animé.
   On s'y déplace comme sur une carte ; toucher un élément dit ce que c'est ou ce qui y est planté ; on n'y modifie rien, tout se change sur le plan.
   La bibliothèque Three.js (vendor/three.module.min.js, licence MIT) n'est chargée qu'à l'ouverture.
   Le jardin vit au temps de la commune (meteo.js) : vent, pluie, neige, brume, gel, chaleur ; les poules se promènent et rentrent s'il pleut.
   Unités : 1 = 1 mètre ; le x du plan devient X, son y devient Z ; une planche garde ses cases de 25 cm. */
const V3D = ((document.currentScript && document.currentScript.src.match(/[?&]v=(\w+)/)) || [])[1] || "1";

function creerVue3d({ $, etat, info, ouvrirDlg, plants, plantsAn, fiche, meteo, pousse, recolte, kgMois, gestes }) {
  const dlg = $("#vue3dDlg");
  let toile = $("#vue3dToile");
  const R3 = creerRealisme({ jeter: (x) => jeter.push(x) }); let affine = null; // realisme.js : vraies matières, vrai horizon, image qui s'affine
  let T = null, rendu = null, scene = null, cam = null, boucle = 0, jeter = [], vue = null, racine = null;

  $("#plan3d").addEventListener("click", ouvrir);
  $("#plan3dB").addEventListener("click", ouvrir);
  $("#v3Fermer").addEventListener("click", () => dlg.close());
  // Figer : plus rien ne bouge, et l'image passe en pleine netteté. Le choix est gardé d'une fois sur l'autre.
  const FIGE = "planif-potager-3d-fige"; let fige = matchMedia("(prefers-reduced-motion: reduce)").matches, net = null; try { const g = localStorage.getItem(FIGE); if (g) fige = g === "1"; } catch {}
  const direFige = () => { const b = $("#v3Figer"); b.textContent = fige ? "Animer" : "Figer"; b.title = fige ? "Remettre le jardin en mouvement" : "Arrêter le mouvement et passer en pleine netteté"; };
  $("#v3Figer").addEventListener("click", () => { fige = !fige; try { localStorage.setItem(FIGE, fige ? "1" : "0"); } catch {} direFige(); if (vue) vue.sale(); }); direFige();
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) $(".v3-aide").textContent = "Cliquez sur un légume pour savoir ce que c'est · Glisser : se déplacer · Molette : zoomer · Clic droit : tourner";
  $("#v3Meteo").addEventListener("click", () => meteo.choisirLieu());
  $("#lieuDlg").addEventListener("close", () => { if (dlg.open) actualiser(); });
  dlg.addEventListener("close", () => { if (!dlg.open) fermer(); }); // rouverte aussitôt : ouvrir() a déjà rangé la vue d'avant

  // L'attente : une graine lève et donne ses tomates (pousse.js), jouée en entier, puis le jardin apparaît.
  /* Son petit bruit, à chaque ouverture : la terre craque, les feuilles s'ouvrent une à une, une note quand les tomates rougissent ; derrière, un merle une fois, des feuilles la fois suivante (vrais enregistrements mêlés, 3 s, docs/pousse-son.py). Il suit l'image : arrivé en retard, il reprend au bon moment.
     Le son se prépare dans le geste même, sinon l'iPhone le refuse ; il suit le bouton silencieux et ne coupe pas la musique en cours. Réglages, « Son de la vue 3D : oui / non », gardé sur l'appareil ; le remettre sur « oui » le fait entendre. */
  const SON = "planif-potager-son"; let son = null, volume = null, avecSon = true; try { avecSon = localStorage.getItem(SON) !== "0"; } catch { /* rien */ }
  const direSon = () => { $("#v3Son").textContent = `Son de la vue 3D : ${avecSon ? "oui" : "non"}`; $("#v3Son").setAttribute("aria-pressed", avecSon); };
  $("#v3Son").addEventListener("click", () => { avecSon = !avecSon; try { localStorage.setItem(SON, avecSon ? "1" : "0"); } catch { /* rien */ } direSon(); taire(); if (avecSon) bruiter().then((f) => f()); }); direSon();
  // Rend une promesse tenue quand le son est prêt (ou n'aura pas lieu) : elle donne de quoi le lancer, à la seconde t de l'animation.
  async function bruiter() {
    const rien = () => {}, C = window.AudioContext || window.webkitAudioContext; if (!C || !avecSon || (window.DEMO3D && DEMO3D.cadre)) return rien;
    taire(); let s;
    try {
      if (navigator.audioSession) navigator.audioSession.type = "ambient";
      s = son = new C(); const marche = s.resume().catch(rien); volume = s.createGain(); volume.gain.value = 1; volume.connect(s.destination); const sortie = volume;
      const vide = s.createBufferSource(); vide.buffer = s.createBuffer(1, 1, 22050); vide.connect(s.destination); vide.start(0); // un son vide joué dans le geste : l'iPhone laisse passer la suite
      let tour = 0; try { tour = localStorage.getItem(SON + "-tour") === "1" ? 1 : 0; localStorage.setItem(SON + "-tour", 1 - tour); } catch { /* rien */ }
      const r = await fetch(`img/${["pousse-merle", "pousse-feuilles"][tour]}.mp3?v=${V3D}`); if (!r.ok) throw 0; const o = await r.arrayBuffer(), b = await new Promise((f, g) => s.decodeAudioData(o, f, g));
      await Promise.race([marche, new Promise((f) => setTimeout(f, 400))]);
      return (temps) => {
        if (son !== s) return; if (s.state !== "running") s.resume().catch(rien);
        const t = temps ? temps() : 0; if (t > b.duration - 0.3) return taire(); // vue fermée, ou réseau si lent que le son n'aurait plus de sens
        const n = s.createBufferSource(); n.buffer = b; n.connect(sortie); n.onended = () => { if (son === s) taire(); }; n.start(0, Math.max(0, t));
      };
    } catch { if (s && son === s) taire(); return rien; }
  }
  function taire() { if (!son) return; const s = son; if (volume) volume.gain.setTargetAtTime(0, s.currentTime, 0.08); son = volume = null; setTimeout(() => s.close().catch(() => {}), 500); }

  // Les images de la pousse se préparent dès que l'appli est ouverte et au repos : elles sont là quand on touche « 3D », même avec un réseau lent.
  const preparer = () => (window.DEMO3D && DEMO3D.cadre ? Promise.resolve(false) : POUSSE.preparer("?v=" + V3D));
  const bientot = () => setTimeout(() => { if (!navigator.connection?.saveData) (window.requestIdleCallback || setTimeout)(preparer); }, 2500);
  if (document.readyState === "complete") bientot(); else addEventListener("load", bientot, { once: true });
  const attendre = (ms) => new Promise((f) => setTimeout(f, ms));
  // L'image et le son partent ensemble ; si le son se fait attendre, l'image part et il la rattrape. Rend de quoi suivre l'animation, ou null (images pas arrivées).
  async function pousser() {
    const bruit = bruiter(), ok = await Promise.race([preparer(), attendre(1500)]); await Promise.race([bruit, attendre(450)]); if (!ok || !dlg.open || $("#v3Charge").hidden) { bruit.then((f) => f()); return null; }
    const p = POUSSE.jouer($("#v3Charge"), matchMedia("(prefers-reduced-motion: reduce)").matches); bruit.then((f) => f(p.temps)); return p;
  }

  async function ouvrir() {
    ouvrirDlg("#vue3dDlg");
    $("#v3Charge").hidden = false; const part = pousser(); let pousse = null; part.then((p) => { pousse = p; }); R3.preparer("beau", 0); dlg.classList.remove("v3-vu"); clearTimeout(ouvrir.t); ouvrir.t = setTimeout(() => dlg.classList.add("v3-vu"), 9000); // l'aide s'efface au premier geste (ou après quelques secondes)
    try { T = T || (await import(`./vendor/three.module.min.js?v=${V3D}`)); }
    catch { dlg.close(); info("La vue 3D n'a pas pu se charger. Réessayez avec du réseau."); return; }
    if (!dlg.open) return;
    fermer(); // s'il reste une vue précédente
    // Un canvas neuf à chaque ouverture : celui d'avant a perdu son contexte graphique à la fermeture (sinon la 2e ouverture échoue).
    const neuve = toile.cloneNode(false); toile.replaceWith(neuve); toile = neuve;
    if (window.DEMO3D && DEMO3D.film) { await Promise.all(["beau", "nuages", "gris"].map((g) => R3.preparer(g, 20000))); construire(etat()); $("#v3Charge").hidden = true; return; } // page de simulation : le film est dessiné image par image
    temps = null; temps = await Promise.race([meteo.maintenant().catch(() => null), new Promise((f) => setTimeout(f, 1500))]) || null; // le temps qu'il fait, s'il arrive vite ; sinon il s'installe ensuite
    if (!dlg.open || neuve !== toile) return;
    await R3.preparer(lire(temps).genre, 7000); // les vraies matières, si le réseau suit
    await part; if (pousse) await Promise.race([pousse.jusqua(2.85), attendre(4000)]); if (!dlg.open || neuve !== toile) return; // toute la pousse d'abord : construire le jardin occupe l'appareil et la ferait saccader
    try { construire(etat()); }
    catch (e) { dlg.close(); info("La vue 3D n'a pas pu s'afficher sur cet appareil."); console.warn(e); return; }
    await new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f))); if (!dlg.open || neuve !== toile) return; // le jardin est dessiné : il apparaît en fondu
    $("#v3Charge").hidden = true; setTimeout(() => { if ($("#v3Charge").hidden) POUSSE.arreter(); }, 700); actualiser();
  }

  function fermer() {
    cancelAnimationFrame(boucle); boucle = 0; if (!dlg.open) taire();
    if (vue) vue.fin(); R3.fermer(); affine = null;
    jeter.forEach((x) => x.dispose()); jeter = [];
    if (rendu) { rendu.dispose(); rendu.forceContextLoss(); rendu = null; }
    for (const c of [mats, texCache]) for (const k in c) delete c[k];
    scene = cam = vue = racine = repere = horizon = null; limbes = []; cieux.clear(); bandes = []; precip = null; lumieres = null; net = null; annee = null; jour = null; pieds = [null]; carnet = null; herbeM = []; $("#v3Annee").hidden = true; $("#v3Quand").hidden = false; $("#v3Repos").hidden = true; dlg.classList.remove("v3-annee"); cielPose = ""; plante = null; $("#v3Fiche").hidden = true;
  }

  /* ---------- Textures dessinées (pas d'image à télécharger) ---------- */
  function texture(taille, dessin, rep = 1, haut = taille) {
    const c = document.createElement("canvas"); c.width = taille; c.height = haut; const g = c.getContext("2d"); dessin(g, taille, haut);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; jeter.push(t); return t;
  }
  const hasard = (graine) => { let s = graine >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  function taches(g, n, couleurs, rmin, rmax, r) { for (let i = 0; i < n; i++) { g.fillStyle = couleurs[(r() * couleurs.length) | 0]; g.beginPath(); g.ellipse(r() * g.canvas.width, r() * g.canvas.height, rmin + r() * (rmax - rmin), rmin + r() * (rmax - rmin) * 0.7, r() * 3, 0, 7); g.fill(); } }
  // Bruit doux et raccordable (0 à 1), en plusieurs finesses : la base de toutes les matières naturelles.
  function bruit(l, h, mailles, octaves, graine) {
    const out = new Float32Array(l * h); let amp = 0.5, tot = 0;
    for (let o = 0; o < octaves; o++) {
      const nx = mailles << o, ny = Math.max(1, Math.round((nx * h) / l)), r = hasard(graine + o * 101), T0 = Float32Array.from({ length: nx * ny }, r);
      for (let y = 0; y < h; y++) {
        const fy = (y / h) * ny, y0 = fy | 0, y1 = (y0 + 1) % ny, ty = fy - y0, wy = ty * ty * (3 - 2 * ty);
        for (let x = 0; x < l; x++) { const fx = (x / l) * nx, x0 = fx | 0, x1 = (x0 + 1) % nx, tx = fx - x0, wx = tx * tx * (3 - 2 * tx), a = T0[y0 * nx + x0], b = T0[y0 * nx + x1], c = T0[y1 * nx + x0], d = T0[y1 * nx + x1]; out[y * l + x] += amp * (a + (b - a) * wx + (c + (d - c) * wx - a - (b - a) * wx) * wy); }
      }
      tot += amp; amp *= 0.55;
    }
    for (let i = 0; i < out.length; i++) out[i] /= tot; return out;
  }
  const rvb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  // Peint une matière : du ton sombre au ton clair selon le bruit, plus un grain fin.
  function matiere(g, l, h, sombre, clair, { mailles = 4, octaves = 5, graine = 1, grain = 14, force = 1.6 } = {}) {
    const B = bruit(l, h, mailles, octaves, graine), a = rvb(sombre), b = rvb(clair), r = hasard(graine + 7), im = g.createImageData(l, h), d = im.data;
    for (let i = 0; i < B.length; i++) { const t = Math.max(0, Math.min(1, (B[i] - 0.5) * force + 0.5)), k = (r() - 0.5) * grain; for (let c = 0; c < 3; c++) d[i * 4 + c] = a[c] + (b[c] - a[c]) * t + k; d[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
  }
  const ombrer = (g, x, y, l, h, noir, blanc) => { const d = g.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, `rgba(255,255,255,${blanc})`); d.addColorStop(0.35, "rgba(0,0,0,0)"); d.addColorStop(1, `rgba(0,0,0,${noir})`); g.fillStyle = d; g.fillRect(x, y, l, h); };
  const TEX = {
    herbe: () => texture(512, (g, n) => { matiere(g, n, n, "#4c6a2b", "#6d8c3f", { mailles: 5, graine: 7, grain: 26, force: 1.1 }); const r = hasard(8); for (let i = 0; i < 5200; i++) { const x = r() * n, y = r() * n, a = r() * 6.28, l = 3 + r() * 6; g.strokeStyle = ["rgba(58,86,32,.5)", "rgba(139,166,82,.45)", "rgba(104,134,58,.5)", "rgba(160,160,96,.25)"][(r() * 4) | 0]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }),
    enduit: () => texture(256, (g, n) => matiere(g, n, n, "#dcdcd8", "#fbfbf8", { mailles: 6, octaves: 6, graine: 19, grain: 12 })),
    battue: () => texture(256, (g, n) => { matiere(g, n, n, "#6d5439", "#a58a66", { graine: 23, grain: 20 }); const r = hasard(24); taches(g, 60, ["rgba(96,122,56,.55)", "rgba(120,104,72,.6)"], 1, 4, r); }),
    terre: () => texture(512, (g, n) => { matiere(g, n, n, "#2c1d13", "#6e4f38", { mailles: 9, octaves: 6, graine: 3, grain: 24, force: 2.2 }); const r = hasard(4); taches(g, 420, ["#241710", "#7b5c44", "#4a3323", "#5d4330"], 1, 5, r); taches(g, 60, ["#8f8376", "#a3977f"], 1, 2.5, r); }),
    bois: () => texture(512, (g, n) => { // quatre planches veinées
      matiere(g, n, n, "#7d5a3a", "#a98458", { mailles: 3, graine: 5, grain: 12 }); const r = hasard(6), p = n / 4;
      for (let k = 0; k < 4; k++) {
        g.save(); g.beginPath(); g.rect(0, k * p, n, p); g.clip(); g.fillStyle = `rgba(${r() > 0.5 ? "60,36,16" : "214,178,130"},${0.05 + r() * 0.13})`; g.fillRect(0, k * p, n, p);
        for (let i = 0; i < 26; i++) { const y = k * p + r() * p, a = 1 + r() * 4, f = r() * 6; g.strokeStyle = `rgba(64,38,18,${0.1 + r() * 0.22})`; g.lineWidth = 0.6 + r() * 1.4; g.beginPath(); for (let x = 0; x <= n; x += 16) g.lineTo(x, y + Math.sin((x / n) * 6.283 + f) * a); g.stroke(); }
        for (let i = 0; i < 2; i++) { const x = r() * n, y = k * p + p * (0.25 + r() * 0.5); g.fillStyle = "rgba(58,32,14,.6)"; g.beginPath(); g.ellipse(x, y, 7, 4, 0, 0, 7); g.fill(); g.strokeStyle = "rgba(64,38,18,.35)"; for (let q0 = 1; q0 < 4; q0++) { g.beginPath(); g.ellipse(x, y, 7 + q0 * 6, 4 + q0 * 3, 0, 0, 7); g.stroke(); } }
        g.fillStyle = "rgba(28,15,6,.75)"; g.fillRect(0, k * p, n, 4); g.restore();
      }
    }),
    dalles: () => texture(512, (g, n) => { matiere(g, n, n, "#a79a84", "#d6cab4", { mailles: 5, octaves: 6, graine: 27, grain: 16 }); const r = hasard(28), p = n / 2; for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = `rgba(${r() > 0.5 ? "70,56,36" : "255,248,230"},${r() * 0.12})`; g.fillRect(x * p, y * p, p, p); } g.fillStyle = "#6f6655"; for (let k = 0; k < 2; k++) { g.fillRect(k * p, 0, 7, n); g.fillRect(0, k * p, n, 7); } }),
    pave: () => texture(512, (g, n) => { matiere(g, n, n, "#7d746a", "#b5aa9b", { mailles: 8, graine: 29, grain: 18 }); const r = hasard(30), p = n / 8; for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) { const X = x * p * 2 + (y % 2) * p, Y = y * p; g.fillStyle = `rgba(${r() > 0.5 ? "50,40,30" : "240,226,204"},${r() * 0.2})`; g.fillRect(X, Y, p * 2, p); g.strokeStyle = "#544c42"; g.lineWidth = 6; g.strokeRect(X, Y, p * 2, p); } }),
    beton: () => texture(256, (g, n) => { matiere(g, n, n, "#a39e94", "#c6c1b6", { mailles: 3, octaves: 6, graine: 9, grain: 16 }); }),
    gravier: () => texture(512, (g, n) => { g.fillStyle = "#6e6454"; g.fillRect(0, 0, n, n); const r = hasard(11); for (let i = 0; i < 5200; i++) { const x = r() * n, y = r() * n, a = 2 + r() * 5, v = 120 + r() * 110; g.fillStyle = `rgb(${v},${v * 0.94},${v * 0.82})`; g.beginPath(); g.ellipse(x, y, a, a * 0.7, r() * 3, 0, 7); g.fill(); g.fillStyle = "rgba(40,32,20,.25)"; g.beginPath(); g.ellipse(x + 1, y + a * 0.45, a * 0.8, a * 0.3, 0, 0, 7); g.fill(); } }),
    paille: () => texture(512, (g, n) => { matiere(g, n, n, "#8a6b36", "#b8955a", { graine: 13 }); const r = hasard(14); for (let i = 0; i < 3600; i++) { g.strokeStyle = ["#d3b674", "#a98548", "#e6d096", "#8f6f3a"][(r() * 4) | 0]; g.lineWidth = 1 + r() * 1.6; const x = r() * n, y = r() * n, a = r() * 6.28, l = 12 + r() * 30; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }),
    tuile: () => texture(512, (g, n) => { // huit tuiles de large, six rangs, chacune de sa nuance
      matiere(g, n, n, "#8a4a33", "#b87355", { mailles: 6, graine: 33, grain: 16 }); const r = hasard(34), p = n / 8, q0 = n / 6;
      for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `rgba(${["60,24,14", "214,140,100", "120,60,40", "90,70,56"][(r() * 4) | 0]},${0.08 + r() * 0.24})`; g.fillRect(x * p, y * q0, p, q0); const d = g.createLinearGradient(x * p, 0, (x + 1) * p, 0); d.addColorStop(0, "rgba(20,6,2,.6)"); d.addColorStop(0.3, "rgba(255,220,190,.2)"); d.addColorStop(0.6, "rgba(0,0,0,0)"); d.addColorStop(1, "rgba(20,6,2,.45)"); g.fillStyle = d; g.fillRect(x * p, y * q0, p, q0); }
      for (let y = 0; y < 6; y++) ombrer(g, 0, y * q0, n, q0, 0.5, 0.1);
    }),
    ardoise: () => texture(512, (g, n) => { matiere(g, n, n, "#3c434b", "#626b75", { mailles: 6, graine: 35, grain: 14 }); const r = hasard(36), p = n / 8, q0 = n / 10; for (let y = 0; y < 10; y++) { for (let x = -1; x < 8; x++) { const X = x * p + (y % 2) * (p / 2); g.fillStyle = `rgba(${r() > 0.5 ? "14,18,24" : "160,172,186"},${r() * 0.2})`; g.fillRect(X, y * q0, p, q0); g.fillStyle = "rgba(10,12,16,.8)"; g.fillRect(X, y * q0, 2, q0); } ombrer(g, 0, y * q0, n, q0, 0.45, 0.08); } }),
    // Un bouquet de feuilles sur fond transparent : c'est lui qui habille arbres, haies et arbustes.
    bouquet: () => texture(256, (g, n) => {
      const r = hasard(41); g.clearRect(0, 0, n, n);
      for (let i = 0; i < 46; i++) {
        const a = r() * 6.28, d = Math.sqrt(r()) * n * 0.36, l = n * (0.1 + r() * 0.05), w = l * 0.46, v = 120 + (i / 46) * 95 + r() * 30;
        g.save(); g.translate(n / 2 + Math.cos(a) * d, n / 2 + Math.sin(a) * d); g.rotate(a + (r() - 0.5) * 1.8);
        g.fillStyle = `rgb(${v * 0.94},${v},${v * 0.86})`; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -w * 1.5, l, 0); g.quadraticCurveTo(0, w * 1.5, -l, 0); g.fill();
        g.fillStyle = "rgba(20,30,10,.16)"; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, w * 1.5, l, 0); g.fill();
        g.strokeStyle = "rgba(255,255,220,.35)"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-l, 0); g.lineTo(l * 0.9, 0); g.stroke(); g.restore();
      }
    }),
    contact: () => texture(128, (g, n) => { g.clearRect(0, 0, n, n); g.filter = "blur(9px)"; g.fillStyle = "#000"; g.fillRect(24, 24, n - 48, n - 48); g.filter = "none"; }),
  };
  // Le ciel tout autour : bleu, nuages, et au loin des collines dans la brume.
  const CIELS = { // haut, bas, brume, sol, nuages (0 à 1), teinte des nuages
    beau: [[82, 138, 196], [206, 224, 234], [203, 217, 214], [142, 186, 216], 0.9, 255], nuages: [[104, 142, 182], [208, 218, 224], [203, 212, 212], [152, 178, 196], 1, 244],
    gris: [[138, 148, 158], [198, 204, 206], [192, 200, 200], [160, 172, 178], 0.6, 206], brume: [[196, 203, 206], [214, 219, 219], [212, 217, 216], [200, 206, 207], 0.15, 226],
  };
  function ciel(genre = "beau") {
    const [haut, bas, brume, sol, voile, blanc] = CIELS[genre];
    const l = 1024, h = 512, t = texture(l, (g) => {
      const B = bruit(l, h, 5, 6, 51), C = bruit(l, h, 7, 3, 53), im = g.createImageData(l, h), d = im.data;
      for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) {
        const e = 1 - y / (h / 2), i = (y * l + x) * 4; let c; // e : 1 au zénith, 0 à l'horizon, négatif dessous
        if (e >= 0) {
          const k = Math.pow(e, 0.55), n = Math.max(0, Math.min(1, (B[y * l + x] - 0.52) * 5)) * Math.min(1, e * 5) * voile, o = blanc - Math.max(0, B[y * l + x] - 0.62) * 170;
          c = bas.map((b, j) => { const f = b + (haut[j] - b) * k; return f + ((j === 2 ? o + 4 : o) - f) * n; });
          const col = 0.008 + C[(h >> 1) * l + x] * 0.05, f = Math.max(0, Math.min(1, (col - e) * 60)) * 0.28 * Math.min(1, e * 90); if (f) { c = c.map((b, j) => b + ([126, 150, 138][j] - b) * f); }
        } else { const k = Math.min(1, -e * 1.35); c = brume.map((b, j) => b + (sol[j] - b) * k); }
        d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
      }
      g.putImageData(im, 0, 0);
    }, 1, h);
    t.mapping = T.EquirectangularReflectionMapping; t.wrapT = T.ClampToEdgeWrapping; return t;
  }
  function grillage(L, H) { // mailles de 5 cm, transparentes entre les fils
    if (!texCache.grille) texCache.grille = texture(64, (g, n) => { g.clearRect(0, 0, n, n); g.fillStyle = "rgba(90,104,92,.12)"; g.fillRect(0, 0, n, n); g.strokeStyle = "#56645a"; g.lineWidth = 8; g.beginPath(); g.moveTo(0, n / 2); g.lineTo(n / 2, 0); g.lineTo(n, n / 2); g.lineTo(n / 2, n); g.closePath(); g.stroke(); });
    const t = texCache.grille.clone(); t.repeat.set(L / 0.08, H / 0.08); t.needsUpdate = true; jeter.push(t); return t;
  }
  const texCache = {};
  const tex = (nom, rep = 1) => {
    const im = nom !== "contact" && R3.image(nom); if (im) { const t = (texCache["p" + nom] = texCache["p" + nom] || R3.texture(im)).clone(), k = rep * (R3.ECHELLE[nom] || 1); t.repeat.set(k, k); t.needsUpdate = true; t.photo = nom; jeter.push(t); return t; }
    const t = (texCache[nom] = texCache[nom] || TEX[nom]()).clone(); t.repeat.set(rep, rep); t.needsUpdate = true; jeter.push(t); return t; };

  /* ---------- Le vent, le gel, la chaleur sur les plantes ----------
     Chaque sommet d'une plante porte aVent = [hauteur souple / 2 m, phase de la plante, distance le long de la feuille (m), phase de la feuille]. Zéro partout = rien ne bouge (mur, piquet, serre). */
  const U = { uT: { value: 0 }, uDir: { value: [1, 0] }, uForce: { value: 0 }, uFrisson: { value: 0 }, uMou: { value: 0 }, uGel: { value: 0 }, uPl: { value: null } };
  const SOUFFLE = `uniform float uT, uForce, uFrisson, uMou; uniform vec2 uDir; varying float vGivre;
    float rafale(vec2 p) { float a = uT * 0.8 - dot(p, uDir) * 0.45; return 0.55 + 0.3 * sin(a) + 0.2 * sin(a * 2.3 + 1.7); }`;
  const PLIER = `float hs = aVent.x * 2.0 * taille; if (hs > 0.0) {
      float ra = rafale(position.xz), d = uForce * hs * (hs / (hs + 0.2)) * (ra + 0.45 * sin(uT * 2.1 + aVent.y * 6.283) * ra);
      transformed.xz += uDir * d; transformed.y -= min(hs * 0.5, d * d / (hs + 0.3) * 0.5);
      transformed.y += min(hs * 0.7, aVent.z) * (uFrisson * ra * sin(uT * 6.5 + aVent.w * 6.283) - uMou * (0.45 + 0.4 * aVent.z));
      vGivre = 0.1 + 0.66 * smoothstep(0.05, 0.75, abs(normal.y)); }`;
  /* Au fil de l'année, les plantes poussent dans la carte graphique : rien n'est reconstruit.
     aPl = [numéro du pied (0 = ne change pas), ce que montre ce sommet], aCen = centre de la pièce depuis le pied (1 = 16 m) ; pour une feuille d'arbre, son tour de sortir (0 à 1).
     uPl : trois points par pied = [x, y, z, taille], [fruits, présence, feuilles, fleurs], [automne]. */
  const TOUT = 0, FRUIT = 1, PIQUET = 2, MASSE = 3, FLEUR = 4, BOUQUET = 5, LARGE = 1536;
  const PIEDS = `attribute vec2 aPl; attribute vec4 aCen; uniform highp sampler2D uPl;
    vec4 lirePied(int k) { int i = int(aPl.x + 0.5) * 3 + k; return texelFetch(uPl, ivec2(i % ${LARGE}, i / ${LARGE}), 0); }`;
  const POUSSER = `float taille = 1.0, roux = 0.0;
    if (aPl.x > 0.5) {
      vec4 pa = lirePied(0), pb = lirePied(1); int quoi = int(aPl.y + 0.5); taille = quoi == ${PIQUET} ? pb.y : pa.w; roux = quoi == ${MASSE} || quoi == ${BOUQUET} ? lirePied(2).x : 0.0;
      float part = quoi == ${FRUIT} ? pb.x : quoi == ${MASSE} ? pb.z : quoi == ${FLEUR} ? pb.w : 1.0; vec3 centre = pa.xyz + aCen.xyz * 16.0;
      if (quoi == ${BOUQUET}) { if (aCen.x >= pb.z) transformed = pa.xyz; } else transformed = centre + (transformed - centre) * part;
      transformed = pa.xyz + (transformed - pa.xyz) * taille;
    }`;
  function ombrePousse(s) { s.uniforms.uPl = U.uPl; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aVent; " + PIEDS).replace("#include <begin_vertex>", "#include <begin_vertex>\n" + POUSSER); }
  function matOmbre(cle) { const k = "ombre" + cle; if (!mats[k]) { mats[k] = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); mats[k].onBeforeCompile = ombrePousse; jeter.push(mats[k]); } return mats[k]; }
  function auVent(s) {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aVent; " + SOUFFLE + PIEDS).replace("#include <begin_vertex>", "#include <begin_vertex>\nvGivre = 0.0; " + POUSSER + "\nif (roux > 0.0) vColor.rgb *= mix(vec3(1.0), mix(vec3(1.55, 0.95, 0.35), vec3(1.6, 0.62, 0.3), fract(aVent.y * 7.0)), roux);\n" + PLIER);
    givrer(s);
  }
  // Sols, toits, planches : la neige se pose sur ce qui regarde le ciel.
  function enneiger(s) { Object.assign(s.uniforms, { uGel: U.uGel }); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vGivre;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvGivre = smoothstep(0.35, 0.8, normal.y);"); givrer(s); }
  function givrer(s) { s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uGel; varying float vGivre;").replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.84, 0.9, 0.95), uGel * vGivre);"); }

  /* ---------- Matières et formes ---------- */
  const mats = {};
  function relief(opt) { // une photo a son vrai relief quand on l'a ; sinon ses clairs et ses sombres en tiennent lieu
    const p = opt.map.photo, im = p && R3.image(p + "-n"); if (!im) return { bumpMap: opt.map, bumpScale: p ? (opt.relief ?? 2) * 0.7 : (opt.relief ?? 2) };
    const n = (texCache["n" + p] = texCache["n" + p] || R3.texture(im, false)).clone(); n.repeat.copy(opt.map.repeat); n.needsUpdate = true; jeter.push(n); return { normalMap: n, normalScale: new T.Vector2(1.25, 1.25) };
  }
  function mat(couleur, opt = {}) {
    if (opt.map) {
      const k = opt.cle && opt.cle + couleur; if (k && mats[k]) return mats[k];
      const m = new T.MeshStandardMaterial({ color: couleur, map: opt.map, roughness: opt.rug ?? 0.92, ...(opt.grille ? { transparent: true, opacity: 0.9, depthWrite: false, side: T.DoubleSide } : relief(opt)) }); // la texture sert aussi de relief
      if (!opt.grille) m.onBeforeCompile = enneiger;
      jeter.push(m); if (k) mats[k] = m; return m;
    }
    const k = couleur + (opt.verre ? "v" : "") + (opt.brille ? "b" : "") + (opt.feuille ? "f" : "") + (opt.teinte ? "t" : "");
    if (!mats[k]) {
      mats[k] = new T.MeshStandardMaterial({ color: couleur, roughness: opt.brille ? 0.4 : opt.feuille ? 0.75 : 0.85, vertexColors: !!opt.teinte, side: opt.feuille ? T.DoubleSide : T.FrontSide, ...(opt.verre ? { transparent: true, opacity: 0.16, depthWrite: false, roughness: 0.05, side: T.DoubleSide, envMapIntensity: 2 } : {}) });
      if (opt.teinte) mats[k].onBeforeCompile = auVent;
      if (opt.feuille) mats[k].color.offsetHSL(-0.022, -0.17, 0.015); // des verts de jardin, moins vifs
      jeter.push(mats[k]);
    }
    return mats[k];
  }
  // Coordonnées de texture en mètres, face par face : la matière garde sa taille quelle que soit la pièce.
  function cubique(g) {
    const p = g.attributes.position, n = g.attributes.normal, u = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { const x = Math.abs(n.getX(i)), y = Math.abs(n.getY(i)), z = Math.abs(n.getZ(i)); if (y >= x && y >= z) { u[i * 2] = p.getX(i); u[i * 2 + 1] = p.getZ(i); } else if (x >= z) { u[i * 2] = p.getZ(i); u[i * 2 + 1] = p.getY(i); } else { u[i * 2] = p.getX(i); u[i * 2 + 1] = p.getY(i); } }
    g.setAttribute("uv", new T.BufferAttribute(u, 2)); return g;
  }
  let F = null; // formes de base, de taille 1
  function formes() {
    F = { boule: new T.IcosahedronGeometry(0.5, 2), petite: new T.IcosahedronGeometry(0.5, 0), fleur: corolle(), cone: new T.ConeGeometry(0.5, 1, 6), cyl: new T.CylinderGeometry(0.5, 0.5, 1, 7), tube: new T.CylinderGeometry(0.5, 0.5, 1, 32), cube: new T.BoxGeometry(1, 1, 1), lame: new T.ConeGeometry(0.5, 1, 3) };
    Object.values(F).forEach((g) => jeter.push(g));
    formesFeuilles();
  }
  // Les végétaux sont regroupés par couleur en un seul objet : des centaines de plants restent fluides sur téléphone.
  const tas = new Map(); let brille = false, courant = null, pied = 0, montre = 0, pieds = [null], carnet = null, plante = null; // plante : { y, souple, ph } tant qu'on dessine un végétal
  // Un pied qui change dans l'année : { x, y, z, etat(t) } ; ce qui est dessiné ensuite lui appartient, jusqu'à pied = 0.
  const planter = (M, etat) => { const e = M.elements; pieds.push({ x: e[12], y: e[13], z: e[14], etat }); montre = TOUT; return (pied = pieds.length - 1); };
  const m4 = () => new T.Matrix4(), q = () => new T.Quaternion(), e3 = () => new T.Euler();
  function poser(forme, couleur, x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0, parent = null) {
    const m = m4().compose(new T.Vector3(x, y, z), q().setFromEuler(e3().set(rx, ry, rz)), new T.Vector3(sx, sy, sz));
    if (parent) m.premultiply(parent);
    if (forme.photo) { limbes.push([forme, m, plante, pied, montre, couleur.split("|")[0]]); return; }
    if (brille && (forme === F.boule || forme.fruit)) couleur += "|b"; // la peau des légumes accroche la lumière
    if (!tas.has(couleur)) tas.set(couleur, []);
    tas.get(couleur).push([forme, m, plante, pied, montre]);
  }
  let limbes = [];
  // Toutes les vraies feuilles du jardin en un seul objet : une seule matière, la couleur du légume est donnée à chaque feuille.
  function tisser() {
    if (!limbes.length) return; const r = hasard(63), couleurs = new Map(), nv = limbes.reduce((a, [f]) => a + f.attributes.position.count, 0), ni = limbes.reduce((a, [f]) => a + f.index.count, 0);
    const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), col = new Uint16Array(nv * 4), uv = new Uint16Array(nv * 2), ven = new Uint8Array(nv * 4), apl = new Uint16Array(nv * 2), cen = new Int16Array(nv * 4), idx = new Uint32Array(ni), v = new T.Vector3(), nm = new T.Matrix3(); let o = 0, q0 = 0;
    for (const [f, m, pl, pi, mo, hex] of limbes) {
      if (!couleurs.has(hex)) couleurs.set(hex, new T.Color(hex).offsetHSL(-0.012, -0.12, 0.01)); const C = couleurs.get(hex), P = f.attributes.position, N = f.attributes.normal, K = f.attributes.color, UV = f.attributes.uv, e = m.elements, L = Math.min(0.6, Math.hypot(e[0], e[1], e[2])), ph = r() * 255, k = 0.78 + r() * 0.42, j = (r() - 0.42) * 0.26, sec = r() < 0.04 ? 0.35 : 0; nm.getNormalMatrix(m);
      const ce = pi ? [12, 13, 14].map((a, i) => Math.round(((e[a] - pieds[pi]["xyz"[i]]) / 16) * 32767)) : null;
      for (let i = 0; i < P.count; i++) {
        const a = o + i, u = P.getX(i); v.fromBufferAttribute(P, i).applyMatrix4(m); const y = v.y; pos[a * 3] = v.x; pos[a * 3 + 1] = y; pos[a * 3 + 2] = v.z; v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor[a * 4] = v.x * 127; nor[a * 4 + 1] = v.y * 127; nor[a * 4 + 2] = v.z * 127;
        const c = k * K.getX(i); col[a * 4] = Math.min(1, C.r * c * (1 + j + sec)) * 65535; col[a * 4 + 1] = Math.min(1, C.g * c * (1 - sec * 0.2)) * 65535; col[a * 4 + 2] = Math.min(1, C.b * c * (1 - j)) * 65535; col[a * 4 + 3] = 65535; uv[a * 2] = UV.getX(i) * 65535; uv[a * 2 + 1] = UV.getY(i) * 65535;
        if (pl) { ven[a * 4] = Math.max(1, Math.min(1, ((y - pl.y) * pl.souple) / 2) * 255); ven[a * 4 + 1] = pl.ph; ven[a * 4 + 2] = Math.max(0, Math.min(1, u)) * L * 255; ven[a * 4 + 3] = ph; }
        if (pi) { apl[a * 2] = pi; apl[a * 2 + 1] = mo; cen[a * 4] = ce[0]; cen[a * 4 + 1] = ce[1]; cen[a * 4 + 2] = ce[2]; }
      }
      const I = f.index; for (let i = 0; i < I.count; i++) idx[q0 + i] = I.getX(i) + o; q0 += I.count; o += P.count;
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("normal", new T.BufferAttribute(nor, 4, true)); g.setAttribute("color", new T.BufferAttribute(col, 4, true)); g.setAttribute("uv", new T.BufferAttribute(uv, 2, true)); g.setAttribute("aVent", new T.BufferAttribute(ven, 4, true)); g.setAttribute("aPl", new T.BufferAttribute(apl, 2)); g.setAttribute("aCen", new T.BufferAttribute(cen, 4, true)); g.setIndex(new T.BufferAttribute(idx, 1)); jeter.push(g);
    const me = new T.Mesh(g, matFeuille()); me.castShadow = me.receiveShadow = true; vivant(me, "limbe"); racine.add(me); limbes = [];
  }
  function matFeuille() {
    if (!mats.limbe) { const t = tex("feuilles"); mats.limbe = new T.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 1.6, alphaTest: 0.42, alphaToCoverage: true, side: T.DoubleSide, vertexColors: true, roughness: 0.58, envMapIntensity: 0.9 }); mats.limbe.color.setScalar(1 / R3.CLARTE); mats.limbe.onBeforeCompile = (s) => { auVent(s); R3.translucide(s); /* feuilles */ }; jeter.push(mats.limbe); }
    return mats.limbe;
  }
  function fusionner() {
    tisser();
    const r = hasard(61), r2 = hasard(62);
    for (const [cle, liste] of tas) {
      const [couleur, genre] = cle.split("|"), feuille = genre === "d";
      let n = 0; const parts = liste.map(([f, m, pl, pi, mo]) => {
        const g = f.index ? f.toNonIndexed() : f.clone(), p = g.attributes.position, v = new Uint8Array(p.count * 4), lame = feuille && pl, L = lame ? Math.min(0.6, Math.hypot(m.elements[0], m.elements[1], m.elements[2])) : 0, ph = r2() * 255;
        if (lame) for (let i = 0; i < p.count; i++) { v[i * 4 + 2] = Math.max(0, Math.min(1, p.getX(i))) * L * 255; v[i * 4 + 3] = ph; }
        g.applyMatrix4(m); if (pl) for (let i = 0; i < p.count; i++) { v[i * 4] = Math.max(1, Math.min(1, ((p.getY(i) - pl.y) * pl.souple) / 2) * 255); v[i * 4 + 1] = pl.ph; }
        g.userData = { v, pi, mo, c: pi ? [12, 13, 14].map((j, i) => Math.round(((m.elements[j] - pieds[pi]["xyz"[i]]) / 16) * 32767)) : null }; n += p.count; return g;
      });
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), ven = new Uint8Array(n * 4), apl = new Uint16Array(n * 2), cen = new Int16Array(n * 4); let o = 0;
      for (const g of parts) {
        const p = g.attributes.position, c = g.attributes.color; pos.set(p.array, o * 3); ven.set(g.userData.v, o * 4); nor.set(g.attributes.normal.array, o * 3);
        const k = feuille ? 0.8 + r() * 0.4 : 0.93 + r() * 0.14, j = feuille ? (r() - 0.4) * 0.3 : 0; // chaque feuille a sa nuance
        for (let i = 0; i < p.count; i++) { const v = k * (c ? c.getX(i) : 1) * (feuille ? 0.6 + 0.4 * Math.min(1, Math.max(0, p.getY(i) - 0.1) / 0.3) : 1), q0 = (o + i) * 3; col[q0] = v * (1 + j); col[q0 + 1] = v; col[q0 + 2] = v * (1 - j); } // plus sombre au pied
        const { pi, mo, c: ce } = g.userData; if (pi) for (let i = o; i < o + p.count; i++) { apl[i * 2] = pi; apl[i * 2 + 1] = mo; cen[i * 4] = ce[0]; cen[i * 4 + 1] = ce[1]; cen[i * 4 + 2] = ce[2]; }
        o += p.count; g.dispose();
      }
      const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.BufferAttribute(pos, 3)); geo.setAttribute("normal", new T.BufferAttribute(nor, 3)); geo.setAttribute("color", new T.BufferAttribute(col, 3)); geo.setAttribute("aVent", new T.BufferAttribute(ven, 4, true)); const vif = apl.some((x) => x); if (vif) { geo.setAttribute("aPl", new T.BufferAttribute(apl, 2)); geo.setAttribute("aCen", new T.BufferAttribute(cen, 4, true)); } jeter.push(geo);
      const me = new T.Mesh(geo, mat(couleur, { teinte: true, feuille, brille: genre === "b" })); me.castShadow = true; me.receiveShadow = true; if (vif) vivant(me, "plante"); racine.add(me);
    }
    tas.clear();
  }
  // Son ombre suit sa taille ; et au fil de l'année, le doigt passe à travers (une plante pas encore sortie ne se touche pas).
  function vivant(me, cle) { me.customDepthMaterial = matOmbre(cle); me.raycast = function (a, b) { if (moment() === null) T.Mesh.prototype.raycast.call(this, a, b); }; }
  // Un objet à part (texture, verre) : il garde sa propre forme.
  function objet(geo, matiere, x, y, z, ry = 0, ombre = true) {
    const me = new T.Mesh(geo, matiere); me.position.set(x, y, z); me.rotation.y = ry; me.castShadow = ombre; me.receiveShadow = true; me.userData.o = courant; if (matiere.transparent) me.raycast = () => {}; racine.add(me); jeter.push(geo); return me;
  }
  // Une pièce texturée posée dans le repère M d'un élément.
  const piece = (geo, m, M, ombre = true) => objet(geo.applyMatrix4(M), m, 0, 0, 0, 0, ombre);
  // Une pièce debout (poteau) : le fil du bois monte, sinon elle a l'air de cubes empilés.
  const debout = (g) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i), u.getX(i)); return g; };
  const boite = (L, H, W, x, y, z) => { const g = cubique(new T.BoxGeometry(L, H, W)); return (H > 2 * L && H > 2 * W ? debout(g) : g).translate(x, y, z); };
  // L'ombre douce au pied de ce qui est posé sur le sol.
  function contact(M, L, W, y = 0.012) {
    const m = mats.contact || (mats.contact = new T.MeshBasicMaterial({ map: tex("contact"), transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); if (!jeter.includes(m)) jeter.push(m);
    const e = Math.min(L, W) < 0.8 ? 0.1 : 0.2, g = new T.PlaneGeometry(1, 1, 3, 3).rotateX(-Math.PI / 2), p = g.attributes.position, u = g.attributes.uv, bord = (i, l) => [-l / 2 - e, -l / 2 + e, l / 2 - e, l / 2 + e][i], U = [0, 0.38, 0.62, 1]; // seul le bord est flou, quelle que soit la taille
    for (let i = 0; i < 16; i++) { const a = i % 4, b = (i / 4) | 0; p.setXYZ(i, bord(a, L), y, bord(b, W)); u.setXY(i, U[a], U[b]); }
    piece(g, m, M, false).receiveShadow = false;
  }
  /* Le feuillage des arbres, haies et arbustes : des centaines de bouquets de feuilles tournés vers l'extérieur, autour d'un cœur sombre.
     semer(r) donne un point { p, n } du contour, dans le repère de l'élément. */
  function feuillage(M, r, couleur, nb, taille, semer) {
    const voulu = Math.max(20, Math.round(nb)); nb = Math.round(Math.min((innerWidth < 820 ? 1400 : 2200) * (voulu > 7000 ? 1.4 : 1), voulu)); taille *= Math.min(voulu > 7000 ? 2.3 : 1.6, Math.sqrt(voulu / nb)); // un grand arbre : moins de feuilles, mais plus larges, pour ne pas laisser de trou
    const photo = !!R3.image("feuilles"), pos = [], nor = [], uv = [], col = [], ven = [], X = new T.Vector3(), Y = new T.Vector3(), N = new T.Vector3();
    for (let i = 0; i < nb; i++) {
      const { p, n } = semer(r); N.set(n[0] + (r() - 0.5) * 1.1, n[1] + (r() - 0.5) * 1.1, n[2] + (r() - 0.5) * 1.1).normalize();
      X.set(r() - 0.5, r() - 0.5, r() - 0.5).cross(N).normalize(); Y.crossVectors(N, X);
      const t = (taille * (0.75 + r() * 0.5)) / 2, v = (0.8 + r() * 0.45) * (0.92 + 0.3 * Math.max(-0.6, n[1])), j = (r() - 0.5) * 0.14, ph = i * 0.618 - Math.floor(i * 0.618);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { pos.push(p[0] + (X.x * a + Y.x * b) * t, Math.max(0.03, p[1] + (X.y * a + Y.y * b) * t), p[2] + (X.z * a + Y.z * b) * t); nor.push(n[0], n[1] + 0.25, n[2]); uv.push(...(photo ? R3.coin(R3.CASES.bouquet[0], (a + 1) / 2, (b + 1) / 2) : [(a + 1) / 2, (b + 1) / 2])); col.push(v * (1 + j), v, v * (1 - j)); ven.push(Math.max(0.01, Math.min(1, p[1] * 0.09)), ph, b > 0 ? taille * 0.45 : 0, ph); }
    }
    const g = new T.BufferGeometry(); for (const [k, l, d] of [["position", pos, 3], ["normal", nor, 3], ["uv", uv, 2], ["color", col, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(l, d)); g.setAttribute("aVent", new T.Float32BufferAttribute(ven, 4)); g.normalizeNormals();
    const cle = "bouquet" + couleur; let m = mats[cle];
    if (!m) {
      m = mats[cle] = new T.MeshStandardMaterial({ color: couleur, map: tex(photo ? "feuilles" : "bouquet"), alphaTest: 0.4, alphaToCoverage: photo, side: T.DoubleSide, vertexColors: true, roughness: photo ? 0.62 : 0.8 }); jeter.push(m); if (photo) { m.color.offsetHSL(0.012, 0.1, -0.2).multiplyScalar(1 / R3.CLARTE); m.bumpMap = m.map; m.bumpScale = 1.5; }
      m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", T.ShaderChunk.normal_fragment_begin.replace("gl_FrontFacing ? 1.0 : - 1.0", "1.0")); auVent(s); if (photo) R3.translucide(s); }; // éclairé comme un volume, des deux côtés
    }
    if (pied) g.setAttribute("aPl", new T.Uint16BufferAttribute(Array.from({ length: nb * 12 }, (_, i) => (i % 2 ? BOUQUET : pied)), 2));
    if (pied) { const h = hasard(nb + pied), a = new Float32Array(nb * 6); for (let i = 0; i < nb; i++) a.fill(h(), i * 6, i * 6 + 6); g.setAttribute("aCen", new T.BufferAttribute(a, 1)); } // l'ordre où les feuilles sortent et tombent
    const me = piece(g, m, M); if (pied) vivant(me, "bouquet");
  }
  // Un point au hasard sur l'une des boules (x, y, z, rayons) d'un feuillage
  // (suite bien répartie plutôt que hasard pur, et jamais à l'intérieur d'une boule voisine : le feuillage n'a pas de trou)
  const suite = (k, a) => (0.5 + k * a) % 1;
  const surBoules = (B) => { let k = 0; return (r) => {
    for (let essai = 0; ; essai++) {
      const j = k++, [x, y, z, a, b, c] = B[j % B.length], i = Math.floor(j / B.length), u = suite(i, 0.7548776662) * 2 - 1, t = suite(i, 0.5698402910) * 6.283, s = Math.sqrt(1 - u * u), n = [s * Math.cos(t), u, s * Math.sin(t)], e = F.povale ? 0.8 + r() * 0.36 : 0.9 + r() * 0.14, p = [x + n[0] * a * e, y + n[1] * b * e, z + n[2] * c * e];
      if (essai > 30 || !B.some((q0) => q0[0] !== x && ((p[0] - q0[0]) / q0[3]) ** 2 + ((p[1] - q0[1]) / q0[4]) ** 2 + ((p[2] - q0[2]) / q0[5]) ** 2 < 0.72)) return { p, n };
    }
  }; };
  const coeur = (B, M, c = F.povale ? "#2f4420" : "#46632f") => { montre = MASSE; const k = F.povale ? 1.3 : 1.5; B.forEach(([x, y, z, a, b, d]) => poser(F.boule, c, x, y, z, a * k, b * k, d * k, 0, 0, 0, M)); montre = TOUT; }; // de la couleur du feuillage à l'ombre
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
    montre = FRUIT; for (let i = 0; i < n; i++) { const a = r() * 6.28, d = ecart * (0.5 + r() * 0.5); poser(forme, couleur, Math.cos(a) * d, hmin + r() * (hmax - hmin), Math.sin(a) * d, rayon, rayon * long, rayon, 0, 0, 0, M); }
    montre = TOUT;
  }
  const tuteur = (M, h) => { montre = PIQUET; poser(F.cyl, "#b08a5a", 0, h / 2, 0, 0.025, h, 0.025, 0, 0, 0, M); montre = TOUT; };
  /* Les feuilles : de vraies feuilles courbées (une petite grille pliée), à plat dans le plan XZ, la tige en 0 et la pointe en x = 1.
     poser(F.xxx, couleur + "|d", x, y, z, longueur, longueur, longueur, orientation, 0, inclinaison, M) : « |d » = visible des deux faces. */
  function grilleFeuille(largeur, pli, nu = 6, nv = 2, veines = 0) {
    const pos = [], idx = [], col = [];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = (j / nv) * 2 - 1, w = largeur(u); pos.push(u, pli(u, v, w), v * w * 0.5); const c = (Math.abs(v) < 0.01 ? 1.32 : 0.86 + 0.1 * Math.abs(v)) * (0.8 + 0.25 * u) * (veines && Math.abs(v) > 0.01 ? 0.92 + 0.26 * Math.pow(Math.abs(Math.sin((u - Math.abs(v) * 0.45) * 13)), 6) : 1); col.push(c, c, c); } // nervure claire
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  function formesFeuilles() {
    const ovale = (k, e = 0.8) => (u) => k * Math.pow(Math.sin(Math.PI * Math.min(0.999, Math.max(0.001, u))), e) * (1 - 0.25 * u);
    Object.assign(F, {
      large: grilleFeuille(ovale(0.85, 0.6), (u, v, w) => 0.12 * u - 0.22 * u * u + 0.35 * v * v * w + 0.025 * Math.sin(v * 7 + u * 9) * u),
      frisee: grilleFeuille((u) => 0.98 * Math.pow(Math.sin(Math.PI * Math.min(0.995, Math.max(0.004, Math.pow(u, 1.25)))), 0.42) * (1 + 0.05 * Math.sin(u * 31)), (u, v, w) => 0.1 * u - 0.2 * u * u + 0.3 * v * v * w + 0.07 * Math.sin(v * 11 + u * 14) * u * Math.abs(v), 9, 4),
      ronde: grilleFeuille((u) => 1.02 * Math.pow(Math.sin(Math.PI * Math.min(0.995, Math.max(0.004, Math.pow(u, 1.3)))), 0.45), (u, v, w) => 0.16 * u - 0.34 * u * u * u + 0.42 * v * v * w + 0.035 * Math.sin(v * 8 + u * 11) * u, 9, 4, 1), // feuille de chou : large, arrondie, en coupe
      etroite: grilleFeuille((u) => 0.1 * Math.pow(1 - u, 0.5), (u) => -0.18 * u * u, 5, 1),
      foliole: grilleFeuille(ovale(0.55), (u, v, w) => -0.12 * u * u + 0.15 * v * v * w, 4, 2),
      lobee: grilleFeuille((u) => 1.05 * Math.pow(Math.sin(Math.PI * Math.min(0.999, Math.pow(u, 0.75))), 0.55) * (1 + 0.16 * Math.sin(u * 20)), (u, v, w) => 0.1 * u - 0.24 * u * u + 0.2 * v * v * w + 0.03 * Math.sin(v * 9 + u * 6) * u, 12, 8, 1),
    });
    for (const k of ["large", "frisee", "etroite", "foliole", "lobee", "ronde"]) jeter.push(F[k]);
    // Les vraies feuilles : une petite nappe pliée qui porte la photo (sa découpe fait le contour).
    if (R3.image("feuilles")) {
      const S = Math.sin, plis = {
        plat: (u, v, w) => 0.08 * u - 0.24 * u * u + 0.3 * v * v * w * 0.5 + 0.02 * S(v * 7 + u * 9) * u, creux: (u, v, w) => 0.16 * u - 0.34 * u * u * u + 0.26 * v * v * w + 0.03 * S(v * 8 + u * 11) * u, large: (u, v, w) => 0.1 * u - 0.26 * u * u + 0.14 * Math.abs(v) * w + 0.03 * S(v * 9 + u * 6) * u,
        frise: (u, v, w) => 0.14 * u - 0.26 * u * u + 0.2 * v * v * w + (0.07 * S(v * 13 + u * 17) + 0.05 * S(v * 23 - u * 19)) * u * v * v, lame: (u) => 0.06 * u - 0.3 * u * u * u, compo: (u, v, w) => -0.16 * u * u - 0.16 * Math.abs(v) * w * 0.6 + 0.02 * S(u * 12 + v * 5),
      }, F0 = { blette: ["plat", 7, 4], epinard: ["plat", 5, 2], ovale: ["plat", 4, 2], ovale2: ["plat", 5, 2], pissenlit: ["plat", 6, 2], radis: ["plat", 5, 2], ortie: ["plat", 4, 2], courge: ["large", 7, 6], chou: ["creux", 7, 6], laitue: ["frise", 8, 8], tomate: ["compo", 6, 4], pdt: ["compo", 5, 2], haricot: ["compo", 4, 4], fanes: ["compo", 5, 2], lame: ["lame", 7, 2] };
      for (const [nom, [pli, nu, nv]] of Object.entries(F0)) {
        const [n, rap] = R3.CASES[nom], g = grilleFeuille(() => rap, plis[pli], nu, nv), P = g.attributes.position, uv = new Float32Array(P.count * 2), c = g.attributes.color;
        for (let i = 0; i < P.count; i++) { const u = P.getX(i), v = (P.getZ(i) / rap + 0.5), [a, b] = R3.coin(n, u, v); uv[i * 2] = a; uv[i * 2 + 1] = b; const k = 0.72 + 0.3 * Math.min(1, u * 1.6); c.setXYZ(i, k, k, k); }
        g.setAttribute("uv", new T.BufferAttribute(uv, 2)); g.photo = nom; F["p" + nom] = g; jeter.push(g);
      }
    }
    // Les fruits, à leur vraie forme.
    const tourne = (nom, prof, cotes = 0, force = 0, seg = 18) => { const g = new T.LatheGeometry(prof.map(([x, y]) => new T.Vector2(x, y)), seg), p = g.attributes.position; if (cotes) { for (let i = 0; i < p.count; i++) { const k = 1 - force * Math.pow(Math.abs(Math.cos((Math.atan2(p.getZ(i), p.getX(i)) * cotes) / 2)), 4); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); } g.deleteAttribute("uv"); g.fruit = true; F[nom] = g; jeter.push(g); };
    const arc = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
    tourne("citrouille", arc(14, (t) => { const a = -Math.PI / 2 + t * Math.PI; return [Math.max(0.001, 0.5 * Math.cos(a)), 0.5 * Math.sin(a) * (1 - 0.22 * Math.exp(-Math.pow(Math.cos(a) / 0.3, 2)))]; }), 11, 0.13, 66);
    tourne("tomate", arc(10, (t) => { const a = -Math.PI / 2 + t * Math.PI; return [Math.max(0.001, 0.5 * Math.cos(a)), 0.44 * Math.sin(a) * (1 - (t > 0.5 ? 0.2 : 0.05) * Math.exp(-Math.pow(Math.cos(a) / 0.3, 2)))]; }), 6, 0.035, 18);
    tourne("aubergine", arc(12, (t) => [Math.max(0.001, 0.5 * Math.pow(Math.sin(Math.PI * Math.min(0.999, Math.pow(t, 0.72))), 0.55) * (1 - 0.42 * t)), t - 0.5]), 0, 0, 14);
    tourne("poivron", arc(12, (t) => [Math.max(0.001, 0.5 * Math.pow(Math.sin(Math.PI * Math.min(0.999, 0.06 + t * 0.9)), 0.42) * (0.78 + 0.22 * t)), (t - 0.5) * (1 - 0.1 * Math.exp(-Math.pow((1 - t) / 0.1, 2)))]), 4, 0.14, 24);
    tourne("courgette", arc(12, (t) => [Math.max(0.001, 0.5 * Math.pow(Math.sin(Math.PI * Math.min(0.999, Math.max(0.001, t))), 0.28) * (0.8 + 0.2 * (1 - t))), t - 0.5]), 9, 0.05, 27);
  }
  // Une fleur de fruitier : cinq pétales en coupe.
  function corolle() { const p = []; for (let i = 0; i < 5; i++) { const a = i * 1.2566, P = (r, d, y) => [Math.cos(a + d) * r, y, Math.sin(a + d) * r], c = [0, -0.06, 0], g = P(0.34, -0.55, 0.06), d = P(0.34, 0.55, 0.06), b = P(0.56, 0, 0.14); p.push(...c, ...d, ...g, ...g, ...d, ...b, ...c, ...g, ...d, ...g, ...b, ...d); } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; }
  // Pour chaque légume, la vraie feuille qui remplace la feuille dessinée.
  const VRAIES = { aubergine: { large: "ovale2" }, poivron: { large: "ovale" }, piment: { large: "ovale" }, courgette: { lobee: "courge" }, concombre: { lobee: "courge" }, melon: { lobee: "courge" }, courge: { lobee: "courge" }, potiron: { lobee: "courge" }, haricot: { foliole: "haricot" }, pois: { foliole: "pdt" }, feve: { foliole: "pdt" }, chou: { ronde: "chou" }, brocoli: { ronde: "chou" }, "chou-fleur": { ronde: "chou" }, betterave: { large: "blette" }, radis: { foliole: "radis" }, navet: { foliole: "radis" }, carotte: { etroite: "fanes" }, panais: { etroite: "pdt" }, poireau: { etroite: "lame" }, mais: { etroite: "lame" }, blette: { frisee: "blette" }, celeri: { foliole: "ortie" }, fraisier: { foliole: "ortie" }, persil: { frisee: "ortie" }, basilic: { foliole: "ovale" }, aneth: { etroite: "fanes" }, roquette: { large: "radis" }, ciboulette: { etroite: "lame" }, laitue: { frisee: "laitue" }, chicoree: { frisee: "pissenlit" }, mache: { foliole: "ovale2" }, epinard: { large: "epinard" } };
  const formesDe = (id) => { if (!F.ptomate) return F; const G = { ...F }, V = VRAIES[id] || { large: "epinard" }; for (const k in V) G[k] = F["p" + V[k]]; return G; };
  const D = "|d"; // couleur d'une feuille vue des deux côtés
  const feuille = (f, c, M, x, y, z, L, a, inc, larg = 1) => poser(f, c + D, x, y, z, L, L, L * larg, a, 0, inc, M);
  // une rosette : les feuilles du dehors couchées, celles du cœur dressées
  function rosette(M, r, n, couleurs, Lext, Lint, incExt, incInt, f = F.large, larg = 1) {
    for (let i = 0; i < n; i++) { const t = i / Math.max(1, n - 1), a = i * 2.4 + r() * 0.4, L = Lext + (Lint - Lext) * t; feuille(f, couleurs[Math.min(couleurs.length - 1, Math.floor(t * couleurs.length))], M, Math.cos(a) * 0.005, 0.01 + t * 0.02, -Math.sin(a) * 0.005, L * (0.9 + r() * 0.2), a, incExt + (incInt - incExt) * t + (r() - 0.5) * 0.15, larg); }
  }
  // une feuille composée (tomate, pomme de terre) : des folioles de part et d'autre d'un pétiole
  function composee(M, r, x, y, z, L, a, inc, couleur, vraie = "ptomate") {
    if (F[vraie]) return feuille(F[vraie], couleur, M, x, y, z, L * 1.3, a, inc + 0.05, 0.9 + r() * 0.25);
    const ca = Math.cos(a), sa = -Math.sin(a), ci = Math.cos(inc);
    for (let k = 0; k < 3; k++) { const d = L * (0.25 + k * 0.3), px = x + ca * d * ci, pz = z + sa * d * ci, py = y + Math.sin(inc) * d - 0.04 * k * k * L; for (const c of [-1, 1]) feuille(F.foliole, couleur, M, px, py, pz, L * 0.38, a + c * 1.1, inc - 0.2); }
    feuille(F.foliole, couleur, M, x + ca * L * ci, y + Math.sin(inc) * L - 0.06 * L, z + sa * L * ci, L * 0.42, a, inc - 0.3);
  }
  const tige = (M, x1, y1, z1, x2, y2, z2, e, c) => { const dx = x2 - x1, dy = y2 - y1, dz = z2 - z1, l = Math.hypot(dx, dy, dz), m = m4().compose(new T.Vector3((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2), q().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(dx / l, dy / l, dz / l)), new T.Vector3(e, l, e)); m.premultiply(M); if (!tas.has(c)) tas.set(c, []); tas.get(c).push([F.cyl, m, plante, pied, montre]); };
  function grappe(M, r, x, y, z, n, c, rf) { for (let i = 0; i < n; i++) { const X = x + (r() - 0.5) * rf * 2.2, Y = y - i * rf * 0.9, Z = z + (r() - 0.5) * rf * 2.2; poser(F.tomate, c, X, Y, Z, rf * 2.1, rf * 2.05, rf * 2.1, r() * 6, (r() - 0.5) * 0.5, (r() - 0.5) * 0.5, M); if (F.povale) for (let k = 0; k < 5; k++) feuille(F.plame, "#4f8a33", M, X, Y + rf * 0.86, Z, rf * 1.1, k * 1.257 + i, 0.1, 2.4); } }

  function legume(id, M, s, r) { // s : largeur de la place en mètres
    const G = formesDe(id), vrai = G !== F; // les vraies feuilles, si elles sont là
    const k = Math.max(0.6, Math.min(2.2, s / 0.25)); // taille de la plante selon sa place (une case = 25 cm)
    const VF = ["#3f8a32", "#4a9a3a", "#3a7f2e"], VC = ["#6cb846", "#7cc455", "#8fd062"];
    switch (id) {
      case "tomate": {
        tuteur(M, 1.3); tige(M, 0.02, 0, 0, 0.03, 1.15, 0.01, 0.022, "#5b8a34");
        for (let i = 0, n = vrai ? 17 : 11; i < n; i++) { const y = 0.12 + (i * 1.12) / n, a = i * 2.3 + r(); composee(M, r, 0.03, y, 0, 0.3 - (i * 0.11) / n, a, 0.3 - (i * 0.33) / n, choisir(VF, r)); }
        montre = FRUIT; for (let i = 0; i < 4; i++) { const a = i * 1.7 + r(), y = 0.35 + i * 0.18; grappe(M, r, Math.cos(a) * 0.1, y, -Math.sin(a) * 0.1, 3 + ((r() * 2) | 0), i < 2 ? "#d8261b" : choisir(["#e5521f", "#f08c2a", "#8cb83a"], r), 0.035); }
        break;
      }
      case "aubergine": case "poivron": case "piment": { // un petit buisson ramifié, les fruits pendus sous les feuilles
        const e = Math.min(1.35, 0.8 + k * 0.25), au = id === "aubergine", c = au ? "#3e1f5c" : id === "piment" ? "#d0231a" : choisir(["#d62b1f", "#2f8a2a", "#f2b51e"], r); tige(M, 0, 0, 0, 0, 0.2 * e, 0, 0.022, "#4f7a32");
        for (let i = 0; i < 5; i++) { const a = i * 1.257 + r() * 0.5, X = Math.cos(a) * 0.13 * e, Z = -Math.sin(a) * 0.13 * e, Y = (0.42 + r() * 0.12) * e; tige(M, 0, 0.16 * e, 0, X, Y, Z, 0.012, "#4f7a32");
          for (let j = 0; j < 6; j++) { const t = 0.35 + j * 0.13; feuille(G.large, choisir(VF, r), M, X * t, 0.16 * e + (Y - 0.16 * e) * t, Z * t, (au ? 0.2 : 0.15) * e * (0.8 + r() * 0.3), a + (j % 2 ? 1 : -1) * (0.5 + r() * 0.7), 0.25 + r() * 0.35, 0.85); }
          if (i < 4) { const h = au ? 0.17 : id === "piment" ? 0.1 : 0.09, y = Y * 0.72; montre = FRUIT; poser(au ? G.aubergine : id === "piment" ? G.boule : G.poivron, c, X * 1.05, y - h * 0.5, Z * 1.05, au ? 0.07 : id === "piment" ? 0.028 : 0.075, h, au ? 0.07 : id === "piment" ? 0.028 : 0.075, 0, 0, 0, M); poser(G.cyl, "#5b8a34", X * 1.05, y + 0.01, Z * 1.05, 0.022, 0.03, 0.022, 0, 0, 0, M); montre = TOUT; } }
        break;
      }
      case "pdt": for (let i = 0; i < 13; i++) { const a = i * 2.4 + r(), d = 0.05 + (i % 3) * 0.05, y = 0.22 + r() * 0.2; tige(M, 0, 0, 0, Math.cos(a) * d, y, -Math.sin(a) * d, 0.012, "#4f7a32"); composee(M, r, Math.cos(a) * d, y, -Math.sin(a) * d, 0.2, a, 0.12, choisir(VF, r), "ppdt"); montre = FLEUR; if (i % 4 === 0) for (let j = 0; j < 4; j++) poser(G.petite, "#f4f1ea", Math.cos(a) * d + (r() - 0.5) * 0.04, y + 0.045 + r() * 0.015, -Math.sin(a) * d + (r() - 0.5) * 0.04, 0.024, 0.016, 0.024, 0, 0, 0, M); montre = TOUT; } break;
      case "courgette": case "concombre": case "melon": case "courge": case "potiron": {
        const n = id === "concombre" || id === "melon" ? 12 : 11, L = (id === "courgette" || id === "courge" || id === "potiron" ? 0.24 : 0.16) * Math.min(1.6, k / 1.4);
        for (let i = 0; i < n; i++) { const a = i * 2.4 + r(), d = L * 0.9, h = 0.1 + r() * 0.26; tige(M, 0, 0.02, 0, Math.cos(a) * d * 0.6, h, -Math.sin(a) * d * 0.6, 0.012, "#6f9e3a"); feuille(G.lobee, choisir(VF, r), M, Math.cos(a) * d * 0.6, h, -Math.sin(a) * d * 0.6, L, a, 0.15 + r() * 0.25); }
        montre = FLEUR; if (r() < 0.8) poser(G.boule, "#f3c623", 0, 0.16, 0, 0.06, 0.04, 0.06, 0, 0, 0, M); // une fleur
        montre = FRUIT; if (id === "courge" || id === "potiron") poser(G.citrouille, "#e07a1f", s * 0.3, 0.13, s * 0.1, 0.32, 0.25, 0.32, 0, 0, 0, M);
        else if (id === "melon") poser(G.boule, "#c9b25a", s * 0.25, 0.08, -s * 0.1, 0.16, 0.15, 0.16, 0, 0, 0, M);
        else { const a = r() * 6.28, l = id === "courgette" ? 0.3 : 0.22; poser(G.courgette, id === "courgette" ? "#2f5e26" : "#3f7a2c", s * 0.24, 0.045, s * 0.18, 0.062, l * 0.85, 0.062, a, 0, Math.PI / 2, M); }
        break;
      }
      case "haricot": case "pois": {
        const h = id === "pois" ? 0.9 : 1.5; tuteur(M, h);
        for (let i = 0; i < 26; i++) { const y = 0.06 + (i / 26) * (h - 0.08), a = i * 1.9 + r(); feuille(G.foliole, choisir(VF, r), M, Math.cos(a) * 0.025, y, -Math.sin(a) * 0.025, (id === "pois" ? 0.08 : 0.13) * (vrai ? 1.7 : 1), a, 0.15, 1.2); }
        montre = FRUIT; for (let i = 0; i < 6; i++) { const a = r() * 6.28; poser(G.cyl, id === "pois" ? "#8cc152" : "#6aa83a", Math.cos(a) * 0.06, 0.2 + r() * (h - 0.4), -Math.sin(a) * 0.06, 0.014, 0.13, 0.02, 0, 0.15, 0, M); }
        break;
      }
      case "feve": for (let i = 0; i < 3; i++) { const x = (r() - 0.5) * 0.08, z = (r() - 0.5) * 0.08; tige(M, x, 0, z, x, 0.75, z, 0.016, "#4f7a32"); for (let j = 0; j < 6; j++) feuille(G.foliole, choisir(VF, r), M, x, 0.15 + j * 0.1, z, vrai ? 0.15 : 0.08, j * 2.2 + r(), 0.3); } fruits(M, r, 6, "#3f7f35", 0.025, 0.2, 0.6, 0.06, G.cyl, 3.5); break;
      case "chou": case "brocoli": case "chou-fleur": {
        const bleu = id === "chou" ? ["#6a9180", "#789f8b", "#5b8272"] : ["#5d8c72", "#6b9a7e"];
        rosette(M, r, 13, bleu, 0.25 * Math.min(1.4, k / 1.5), 0.17, 0.28, 1.15, G.ronde, 1);
        if (id === "chou") { poser(G.boule, "#a3c29a", 0, 0.14, 0, 0.22, 0.2, 0.22, 0, 0, 0, M); for (let i = 0; i < 4; i++) feuille(G.ronde, "#9cc4ae", M, 0, 0.04, 0, 0.2, i * 1.57 + r(), 1.2, 1.15); }
        else for (let i = 0; i < 9; i++) { montre = FRUIT; const a = i * 2.4, d = i ? 0.04 : 0; poser(G.boule, id === "brocoli" ? choisir(["#2f5e3a", "#38693f"], r) : choisir(["#f3efe1", "#ece5cf"], r), Math.cos(a) * d, 0.24, -Math.sin(a) * d, 0.07, 0.06, 0.07, 0, 0, 0, M); }
        break;
      }
      case "carotte": case "panais": case "radis": case "navet": case "betterave": {
        const h = { carotte: 0.26, panais: 0.3, radis: 0.13, navet: 0.2, betterave: 0.24 }[id];
        if (id === "betterave") { rosette(M, r, 7, ["#3f6b34", "#4a7a3a"], h, h * 0.8, 0.9, 1.3, G.large, 0.8); for (let i = 0; i < 4; i++) { const a = i * 1.6; tige(M, 0, 0.03, 0, Math.cos(a) * 0.03, 0.1, -Math.sin(a) * 0.03, 0.008, "#9b1f3f"); } }
        else for (let i = 0; i < (id === "radis" ? 6 : 10); i++) { const a = i * 2.4 + r(); feuille(id === "radis" || id === "navet" ? G.foliole : G.etroite, choisir(id === "carotte" || id === "panais" ? ["#4f9e33", "#5aab3a"] : VF, r), M, 0, 0.02, 0, h * (0.8 + r() * 0.3), a, 1.05 + r() * 0.3, id === "carotte" || id === "panais" ? 1.6 : 1); }
        const c = { carotte: "#ee7a1c", panais: "#efe3c2", radis: "#d8285a", navet: "#efe9f2", betterave: "#6e1834" }[id], R = { carotte: 0.022, panais: 0.025, radis: 0.028, navet: 0.045, betterave: 0.045 }[id];
        poser(G.boule, c, 0, R * 0.4, 0, R * 2, R * 1.6, R * 2, 0, 0, 0, M);
        if (id === "navet") poser(G.boule, "#a14f9c", 0, R * 0.9, 0, R * 1.6, R * 0.6, R * 1.6, 0, 0, 0, M);
        break;
      }
      case "oignon": case "echalote": case "ail": for (let i = 0; i < 5; i++) { const a = i * 2.4 + r(); tige(M, 0, 0.03, 0, Math.cos(a) * 0.05, 0.28 + r() * 0.08, -Math.sin(a) * 0.05, 0.009, "#5c9478"); } poser(G.boule, id === "ail" ? "#f1ece0" : id === "oignon" ? "#c99a4e" : "#b5715a", 0, 0.03, 0, s * 0.3, s * 0.28, s * 0.3, 0, 0, 0, M); break;
      case "poireau": poser(G.cyl, "#e6ead2", 0, 0.05, 0, 0.042, 0.1, 0.042, 0, 0, 0, M); poser(G.cyl, "#9dbb86", 0, 0.13, 0, 0.042, 0.1, 0.042, 0, 0, 0, M); for (let i = 0; i < 6; i++) feuille(G.etroite, "#4f7f63", M, 0, 0.15 + i * 0.02, 0, 0.32, (i % 2) * Math.PI + r() * 0.3, 1.0 + i * 0.05, 2.2); break;
      case "mais": tige(M, 0, 0, 0, 0, 1.7, 0, 0.03, "#7aa83c"); for (let i = 0; i < 9; i++) feuille(G.etroite, choisir(["#5f9a33", "#6aa83a"], r), M, 0, 0.25 + i * 0.15, 0, 0.6, i * 2.6 + r(), 0.7, 2); montre = FRUIT; poser(G.boule, "#8fb04e", 0.06, 0.9, 0, 0.075, 0.24, 0.075, 0, 0, -0.3, M); poser(G.boule, "#e8c95a", 0.09, 1, 0, 0.055, 0.12, 0.055, 0, 0, -0.3, M); poser(G.cone, "#8a5a34", 0.115, 1.075, 0, 0.03, 0.07, 0.03, 0, 0, -0.3, M); montre = TOUT; for (let i = 0; i < 5; i++) tige(M, 0, 1.7, 0, Math.cos(i * 1.3) * 0.1, 1.9, Math.sin(i * 1.3) * 0.1, 0.006, "#d9c46a"); break;
      case "blette": for (let i = 0; i < 7; i++) { const a = i * 2.4 + r(), c = choisir(["#d8323a", "#f2c12e", "#f4f1e4"], r); tige(M, 0, 0, 0, Math.cos(a) * 0.05, 0.18, -Math.sin(a) * 0.05, 0.01, c); feuille(G.frisee, "#2f6b2b", M, Math.cos(a) * 0.05, 0.18, -Math.sin(a) * 0.05, 0.2, a, 0.6 + r() * 0.3, 0.9); } break;
      case "celeri": for (let i = 0; i < 14; i++) { const a = i * 2.4 + r(), d = 0.03 + (i % 3) * 0.03, y = 0.26 + r() * 0.09; tige(M, Math.cos(a) * 0.02, 0, -Math.sin(a) * 0.02, Math.cos(a) * d, y, -Math.sin(a) * d, 0.013, "#a5cc66"); for (const c of [-0.9, 0, 0.9]) feuille(G.foliole, choisir(["#5aa03a", "#4c9234"], r), M, Math.cos(a) * d, y, -Math.sin(a) * d, 0.09, a + c, 0.35, 1.3); } break;
      case "fraisier": for (let i = 0; i < 7; i++) { const a = i * 2.4 + r(), d = 0.06; tige(M, 0, 0, 0, Math.cos(a) * d, 0.1, -Math.sin(a) * d, 0.005, "#5b8a34"); for (const c of [-0.7, 0, 0.7]) feuille(G.foliole, "#2f7d32", M, Math.cos(a) * d, 0.1, -Math.sin(a) * d, 0.06, a + c, 0.2); } fruits(M, r, 4, "#d8202c", 0.022, 0.02, 0.05, 0.09, G.boule, 1.3); break;
      case "capucine": for (let i = 0; i < 22; i++) { // des feuilles rondes sur leur tige, les fleurs juste au-dessus
        const a = i * 2.4 + r(), d = 0.03 + Math.sqrt(i / 22) * Math.min(0.24, s * 0.42), y = 0.07 + r() * 0.07, X = Math.cos(a) * d, Z = -Math.sin(a) * d; tige(M, X * 0.3, 0, Z * 0.3, X, y, Z, 0.005, "#8fb85a"); poser(G.tube, choisir(["#6fa83e", "#7fb84a", "#8bc34a"], r), X, y, Z, 0.075, 0.004, 0.075, 0, (r() - 0.5) * 0.7, (r() - 0.5) * 0.7, M);
        if (i % 3 === 0) { montre = FLEUR; const c = choisir(["#f28c1a", "#e8561c", "#f5b72a"], r); tige(M, X, 0, Z, X * 1.05, y + 0.05, Z * 1.05, 0.004, "#8fb85a"); for (let j = 0; j < 5; j++) poser(G.petite, c, X * 1.05 + Math.cos(j * 1.257) * 0.018, y + 0.058, Z * 1.05 + Math.sin(j * 1.257) * 0.018, 0.03, 0.014, 0.03, 0, 0, 0, M); montre = TOUT; }
      } break;
      case "basilic": for (let i = 0; i < 4; i++) { const a = i * 1.6; tige(M, 0, 0, 0, Math.cos(a) * 0.03, 0.22, -Math.sin(a) * 0.03, 0.006, "#5b9a3a"); for (let j = 0; j < 4; j++) feuille(G.foliole, "#4caf50", M, Math.cos(a) * 0.03, 0.08 + j * 0.05, -Math.sin(a) * 0.03, 0.06, j * 1.6 + a, 0.3); } break;
      case "persil": for (let i = 0; i < 16; i++) { const a = i * 2.4 + r(), d = 0.02 + (i % 4) * 0.02, y = 0.08 + r() * 0.09; tige(M, 0, 0, 0, Math.cos(a) * d, y, -Math.sin(a) * d, 0.004, "#5b9a3a"); for (const c of [-1, 0, 1]) feuille(G.frisee, choisir(["#2e7d32", "#388a3a", "#2a6f2d"], r), M, Math.cos(a) * d, y, -Math.sin(a) * d, 0.05, a + c, 0.3 + r() * 0.3, 0.8); } break;
      case "aneth": case "roquette": case "ciboulette": for (let i = 0; i < 10; i++) { const a = i * 2.4 + r(); feuille(id === "roquette" ? G.large : G.etroite, id === "aneth" ? "#8fc74f" : id === "roquette" ? "#4c9a2a" : "#4d8f45", M, 0, 0.01, 0, 0.13 + r() * 0.05, a, 1.0 + r() * 0.3, id === "roquette" ? 0.5 : 1.3); } break;
      case "laitue": rosette(M, r, 16, ["#86c24a", "#9ad35a", "#b0df73"], 0.17 * Math.min(1.3, k), 0.09, 0.25, 1.15, G.frisee); break;
      case "chicoree": rosette(M, r, 16, ["#93c95a", "#b7dc7a", "#d4ea9e"], 0.14, 0.07, 0.3, 1.2, G.frisee, 0.8); break;
      case "mache": rosette(M, r, 8, ["#3f8f3a", "#4a9a40"], 0.06, 0.04, 0.2, 0.6, G.foliole, 1.2); break;
      case "epinard": rosette(M, r, 10, ["#2f7d32", "#3a8a38"], 0.13, 0.08, 0.3, 0.9, G.large, 0.9); break;
      default: rosette(M, r, 10, VC, 0.13 * Math.min(1.4, k), 0.08, 0.3, 1.0, G.large, 0.9);
    }
  }


  /* ---------- Planches et bacs ---------- */
  const CASE = 0.25, TUTEURE = { tomate: 0.4, haricot: 0.35, pois: 0.5 }; // attachés à un piquet : ils plient moins
  function planche(p, x, z, ry) {
    const L = p.cols * CASE, W = p.rows * CASE, bac = !!(p.bac || p.rond);
    const h = bac ? Math.max(0.15, Math.min(0.8, (p.prof || 35) / 100)) : 0.14, pieds = bac && p.pieds ? 0.6 : 0, haut = h + pieds, ep = 0.045;
    const bois = mat("#ffffff", { map: tex("bois", 1.4), cle: "planches" }), terre = mat("#ffffff", { map: tex("terre", 0.9), cle: "terreau", relief: 5, rug: 1 }), M = matrice(x, 0, z, ry), r = hasard(String(p.nom).length * 97 + p.cols * 13 + p.rows);
    contact(M, L, W);
    // la terre : une surface grumeleuse, un peu bombée
    const sol = p.rond ? new T.CircleGeometry(L / 2, 40).rotateX(-Math.PI / 2) : new T.PlaneGeometry(L, W, Math.min(80, p.cols * 3), Math.min(40, p.rows * 3)).rotateX(-Math.PI / 2);
    if (!p.rond) { const q0 = sol.attributes.position; for (let i = 0; i < q0.count; i++) { const a = q0.getX(i), b = q0.getZ(i), bord = Math.min(1, (L / 2 - Math.abs(a)) * 8, (W / 2 - Math.abs(b)) * 8); q0.setY(i, bord * (0.012 + 0.014 * Math.sin(a * 9.1 + b * 4.3) * Math.cos(b * 11.7 - a * 3.1) + (r() - 0.5) * 0.016)); } sol.computeVertexNormals(); }
    cubique(sol).translate(0, haut - 0.035, 0); piece(sol, terre, M, false);
    if (p.rond) piece(new T.CylinderGeometry(L / 2 + ep, L / 2 + ep, h, 40, 1, true).translate(0, pieds + h / 2, 0), mats.rond || (mats.rond = mat("#ffffff", { map: tex("bois", 3) })), M).material.side = T.DoubleSide;
    else {
      for (const [gx, gz, lx, lz] of [[0, -W / 2 - ep / 2, L + 2 * ep, ep], [0, W / 2 + ep / 2, L + 2 * ep, ep], [-L / 2 - ep / 2, 0, ep, W], [L / 2 + ep / 2, 0, ep, W]]) { const g = boite(lx, h, lz, gx, pieds + h / 2, gz), u = g.attributes.uv, dec = r(); for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) + dec, u.getY(i) + 0.18 * Math.floor(dec * 4)); piece(g, bois, M); }
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { piece(boite(0.06, haut + 0.02, 0.06, a * (L / 2 - 0.03), (haut + 0.02) / 2, b * (W / 2 - 0.03)), bois, M); }
    }
    // Les plants, exactement ceux du plan (légumes associés compris)
    const B = matrice(x, haut - 0.03, z, ry), ecart = hasard(p.cols * 31 + p.rows * 7 + Math.round(x * 100)); brille = true;
    for (const t of plantsAn(p)) { // la suite de l'année aussi : visible seulement quand on fait défiler les mois
      const c = CULTURE[t.id], base = c.idb || t.id, lx = (t.c + t.w / 2) * CASE - L / 2, lz = (t.r + t.h / 2) * CASE - W / 2;
      const place = (dx, dz, s) => {
        plante = p.serre ? null : { y: haut - 0.03, souple: TUTEURE[base] || 1, ph: r() * 255 };
        const Mp = m4().makeRotationY(r() * 6.28).setPosition(lx + dx, 0, lz + dz).scale(new T.Vector3(1, 1, 1).multiplyScalar(0.88 + r() * 0.24)).premultiply(B);
        planter(Mp, Object.assign(legumeA(t.id, !!p.serre, ecart()), { suite: !!t.suite })); legume(base, Mp, s, r);
      };
      if (t.w === 1 && t.h === 1) { // petits légumes : plusieurs par carré
        const n = ["radis", "carotte", "panais", "oignon", "ail", "echalote", "mache", "epinard", "roquette", "navet", "betterave"].includes(base) ? 4 : 1, d = CASE / 4;
        for (const [a, b] of n === 4 ? [[-d, -d], [d, -d], [-d, d], [d, d]] : [[0, 0]]) place(a + (r() - 0.5) * 0.02, b + (r() - 0.5) * 0.02, n === 4 ? CASE / 2 : CASE);
      } else place(0, 0, Math.max(t.w, t.h) * CASE);
    }
    brille = false; plante = null; pied = 0; montre = TOUT;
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
  // Le grillage : une petite image répétée, percée (alphaTest), à 2 répétitions par mètre.
  const grilleM = (genre) => mats["grille" + genre] || (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); g.strokeStyle = genre === "carre" ? "#2f5442" : "#7d9486"; g.lineWidth = genre === "carre" ? 3.4 : 2.6; g.beginPath();
    if (genre === "carre") { for (let i = 0; i < 9; i++) { g.moveTo(i * 14.22 + 7, 0); g.lineTo(i * 14.22 + 7, 128); } for (const y of [32, 96]) { g.moveTo(0, y); g.lineTo(128, y); } } else for (let i = -8; i <= 16; i++) { g.moveTo(i * 16, 0); g.lineTo(i * 16 + 128, 128); g.moveTo(i * 16, 0); g.lineTo(i * 16 - 128, 128); }
    g.stroke(); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.colorSpace = T.SRGBColorSpace; const m = new T.MeshStandardMaterial({ map: t, transparent: true, side: T.DoubleSide, roughness: 0.6, depthWrite: false }); jeter.push(t, m); return (mats["grille" + genre] = m);
  })();
  const eauM = () => { if (!mats.eau) { mats.eau = new T.MeshStandardMaterial({ color: "#2c4a4a", roughness: 0.06, metalness: 0.1, envMapIntensity: 1.6 }); jeter.push(mats.eau); } return mats.eau; }; // sombre et lisse : elle reflète le ciel
  /* ---------- Maison, cabanon ----------
     Une forme à coins libres est découpée en corps rectangulaires : le grand, puis ses ailes. Chacun a son toit ; une aile plus étroite entre dans le grand toit, une bande le long d'un mur devient un appentis. */
  function corpsDe(pts) { // [{ x1, x2, z1, z2 }] en mètres, du plus grand au plus petit ; null si la forme n'est pas à angles droits
    const X = pts.map((p) => p[0]), Z = pts.map((p) => p[1]), x0 = Math.min(...X), z0 = Math.min(...Z), q = 0.2, l = Math.ceil((Math.max(...X) - x0) / q), h = Math.ceil((Math.max(...Z) - z0) / q); if (l * h > 90000 || l < 3 || h < 3) return null;
    const G = new Uint8Array(l * h); let tot = 0; for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) if (dansForme(pts, x0 + (i + 0.5) * q, z0 + (j + 0.5) * q, 0.02)) { G[j * l + i] = 1; tot++; }
    const R = []; let fait = 0;
    for (let n = 0; n < 6; n++) { // le plus grand rectangle encore libre
      const H = new Int32Array(l + 1); let m = null;
      for (let j = 0; j < h; j++) { const P = []; for (let i = 0; i <= l; i++) { H[i] = i < l && G[j * l + i] ? H[i] + 1 : 0; let d = i; while (P.length && P[P.length - 1][1] >= H[i]) { const [a, b] = P.pop(), s = b * (i - a); if (!m || s > m.s) m = { s, i1: a, i2: i, j1: j - b + 1, j2: j + 1 }; d = a; } P.push([d, H[i]]); } }
      if (!m || m.s * q * q < 2.5 || Math.min(m.i2 - m.i1, m.j2 - m.j1) * q < 0.9) break;
      for (let j = m.j1; j < m.j2; j++) for (let i = m.i1; i < m.i2; i++) G[j * l + i] = 0; fait += m.s; R.push({ x1: x0 + m.i1 * q, x2: x0 + m.i2 * q, z1: z0 + m.j1 * q, z2: z0 + m.j2 * q });
    }
    return R.length && fait > tot * 0.86 ? R : null;
  }
  function batiment(o, M, L, W) {
    const maison = o.type === "maison", tuile = o.aspect === "tuile" || o.aspect === "brun" || !o.aspect, ardoise = o.aspect === "ardoise", tole = o.aspect === "tole", brun = o.aspect === "brun", plat = o.aspect === "plat", P = o.pts && o.pts.map(([a, b]) => [a / 100, b / 100]);
    const boisN = mat("#ffffff", { map: tex("bois", 0.9), cle: "bardage" }), mMur = maison ? mat(brun ? "#c4a07c" : "#ece2cf", { map: tex("enduit", 0.7), cle: "enduit", relief: 1.5 }) : boisN, nomT = ardoise ? "ardoise" : "tuile", mT = tole ? mat("#8d9ba3") : mat(brun ? "#acc8b8" : "#ffffff", { map: tex(nomT, 0.55), cle: "toit" + nomT, relief: 6, rug: nomT === "tuile" ? 0.9 : 0.6 }), faitiere = tole ? "#7c8a92" : brun ? "#6d4f37" : tuile ? "#96604a" : "#4a525b"; void tuile;
    const R = (P ? corpsDe(P) : null) || (P ? null : [{ x1: -L / 2, x2: L / 2, z1: -W / 2, z2: W / 2 }]), g0 = R ? R[0] : { x1: -L / 2, x2: L / 2, z1: -W / 2, z2: W / 2 }, demi = Math.min(g0.x2 - g0.x1, g0.z2 - g0.z1) / 2, defaut = maison ? 2.6 : 2;
    // Hauteurs : mesurées vu du ciel (o.haut au faîte, o.mur aux murs), réglées à la main, ou habituelles.
    const H = o.haut ? Math.max(1.4, o.haut / 100) : 0, pente = plat ? 0 : H && o.mur ? Math.max(0.22, Math.min(1.25, (H - Math.max(o.mur / 100, H * 0.42)) / demi)) : 0.64, mur = H ? Math.max(maison ? 2.1 : 1.3, plat ? H - 0.2 : H - pente * demi) : defaut;
    const gouttiere = (Mg, l, y, z) => { poser(F.tube, "#8b9094", 0, y + 0.02, z, 0.12, l, 0.12, 0, 0, Math.PI / 2, Mg); };
    if (!R) { // forme libre : quatre pans et plus, qui montent vers un faîte au milieu
      const n = P.length, tourne = P.reduce((t, a, i) => { const b = P[(i + 1) % n]; return t + a[0] * b[1] - b[0] * a[1]; }, 0) > 0, Q = tourne ? P : [...P].reverse(), u = [Q.reduce((t, p) => t + p[0], 0) / n, Q.reduce((t, p) => t + p[1], 0) / n], a = Math.max(0, (L - W) / 2), a2 = Math.max(0, (W - L) / 2), T0 = [], V = [], ht = plat ? 0.18 : Math.min(pente * demi, 3.2), haut = ([x, z]) => [Math.max(u[0] - a, Math.min(u[0] + a, x)), mur + ht, Math.max(u[1] - a2, Math.min(u[1] + a2, z))];
      const mg = dalle(P, mur); mg.translate(0, mur, 0); piece(cubique(mg.index ? mg.toNonIndexed() : mg), mMur, M);
      if (plat) { const g = dalle(P, 0.2); g.translate(0, mur + 0.2, 0); piece(g, mat("#a9abac", { map: tex("beton", 0.5), cle: "toitplat" }), M); return; }
      Q.forEach((p, i) => { const q = Q[(i + 1) % n], ep = [p[0], mur, p[1]], eq = [q[0], mur, q[1]], hp = haut(p), hq = haut(q), lg = Math.hypot(q[0] - p[0], q[1] - p[1]), mt = Math.hypot(hp[0] - p[0], ht, hp[2] - p[1]); T0.push(...ep, ...hp, ...eq); V.push(0, 0, 0, mt, lg, 0); if (Math.hypot(hp[0] - hq[0], hp[2] - hq[2]) > 0.05) { T0.push(...eq, ...hp, ...hq); V.push(lg, 0, 0, mt, lg, mt); } });
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(T0, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(V, 2)); g.computeVertexNormals(); piece(g, mT, M); return;
    }
    const touche = (c, x, z) => R.some((q) => q !== c && x > q.x1 - 0.05 && x < q.x2 + 0.05 && z > q.z1 - 0.05 && z < q.z2 + 0.05), F4 = []; // les façades libres, pour la porte et les fenêtres
    R.forEach((c, k) => {
      let l = c.x2 - c.x1, w = c.z2 - c.z1, cx = (c.x1 + c.x2) / 2, cz = (c.z1 + c.z2) / 2, droit = l >= w, hm = mur, appentis = null, plus = [0, 0];
      if (k) { // quel côté touche le grand corps ?
        const cote = [["x", c.x1 - 0.3, cz, -1], ["x", c.x2 + 0.3, cz, 1], ["z", cx, c.z1 - 0.3, -1], ["z", cx, c.z2 + 0.3, 1]].map((q) => ({ axe: q[0], s: q[3], n: q[0] === "x" ? w : l, prof: q[0] === "x" ? l : w, ok: [0.2, 0.5, 0.8].filter((f) => R.slice(0, k).some((r) => { const X = q[0] === "x" ? q[1] : c.x1 + l * f, Z = q[0] === "z" ? q[2] : c.z1 + w * f; return X > r.x1 && X < r.x2 && Z > r.z1 && Z < r.z2; })).length })).sort((a, b) => b.ok - a.ok)[0];
        if (cote.ok) { if (cote.prof < Math.min(3.2, cote.n * 0.55) && !plat) { appentis = cote; hm = Math.max(1.9, mur - cote.prof * 0.22); } else { droit = cote.axe === "x"; const e = Math.min(cote.n / 2 + 0.2, demi); plus = cote.s < 0 ? [e, 0] : [0, e]; } }
      }
      const Mc = m4().multiplyMatrices(M, m4().makeTranslation(cx, 0, cz)), Mr = droit ? Mc : m4().multiplyMatrices(Mc, m4().makeRotationY(Math.PI / 2)); piece(boite(l, hm, w, 0, hm / 2, 0), mMur, Mc);
      if (maison) piece(boite(l + 0.05, 0.3, w + 0.05, 0, 0.15, 0), mat("#b3a893", { map: tex("beton", 0.8), cle: "socle" }), Mc);
      if (plat) { piece(boite(l + 0.3, 0.18, w + 0.3, 0, mur + 0.09, 0), mat("#a9abac", { map: tex("beton", 0.5), cle: "toitplat" }), Mc); }
      else if (appentis) { // un seul pan, qui descend en s'éloignant du mur
        const { axe, s, n, prof } = appentis, a = Math.atan(0.22), pan = (prof + 0.35) / Math.cos(a), ry = axe === "z" ? (s < 0 ? 0 : Math.PI) : s < 0 ? Math.PI / 2 : -Math.PI / 2, Ma = m4().multiplyMatrices(Mc, m4().makeRotationY(ry)), hh = hm + prof * 0.22;
        const cale = new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-prof / 2, 0), new T.Vector2(prof / 2, 0), new T.Vector2(prof / 2, prof * 0.22)]), { depth: n, bevelEnabled: false }).translate(0, 0, -n / 2).rotateY(Math.PI / 2).translate(0, hm, 0); piece(cubique(cale), mMur, Ma);
        piece(boite(n + 0.2, 0.1, pan, 0, 0.05, pan / 2).rotateX(a).translate(0, hh, -prof / 2), mT, Ma); gouttiere(Ma, n + 0.2, hh - Math.sin(a) * pan, prof / 2 + 0.38);
      } else {
        const lg = droit ? l : w, lr = droit ? w : l, toit = Math.min(pente * lr / 2, k ? pente * demi : 99), [e1, e2] = droit ? plus : [plus[1], plus[0]], long = lg + e1 + e2, mx = (e2 - e1) / 2, deb = maison ? 0.32 : 0.2, dep = [e1 ? 0 : 0.25, e2 ? 0 : 0.25], a = Math.atan2(toit, lr / 2), pan = (lr / 2 + deb) / Math.cos(a), ep = 0.11, lt = long + dep[0] + dep[1], xt = mx + (dep[1] - dep[0]) / 2;
        const pignon = new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-lr / 2, 0), new T.Vector2(lr / 2, 0), new T.Vector2(0, toit)]), { depth: long, bevelEnabled: false }).translate(0, 0, -long / 2).rotateY(Math.PI / 2).translate(mx, mur, 0); piece(cubique(pignon), mMur, Mr);
        for (const s of [-1, 1]) {
          const g = boite(lt, ep, pan, s < 0 ? -xt : xt, ep / 2, pan / 2).rotateX(a).translate(0, mur + toit, 0); if (s < 0) g.rotateY(Math.PI); piece(g, mT, Mr); if (tole) for (let i = 0, nt = Math.round(lt / 0.18); i <= nt; i++) poser(F.cube, "#a3b0b7", xt - lt / 2 + (i * lt) / nt, mur + toit - Math.sin(a) * pan * 0.5 + ep, s * Math.cos(a) * pan * 0.5, 0.05, 0.05, pan, 0, s * a, 0, Mr); // les ondes
          const zb = s * (lr / 2 + deb), yb = mur + toit - Math.sin(a) * pan, lib = lg + (e1 ? 0 : 0.25) + (e2 ? 0 : 0.25); poser(F.tube, "#8b9094", (dep[1] - dep[0]) / 2, yb + 0.02, zb + s * 0.05, 0.12, lib, 0.12, 0, 0, Math.PI / 2, Mr); // la gouttière
          if (!k) poser(F.cyl, "#8b9094", s * (lg / 2 - 0.1), yb / 2, s * (lr / 2 + 0.06), 0.08, yb, 0.08, 0, 0, 0, Mr);
        }
        for (let i = 0, n = Math.max(1, Math.round(lt / 0.4)); i < n; i++) poser(F.tube, faitiere, xt - lt / 2 + (i + 0.5) * (lt / n), mur + toit + ep * 0.9, 0, 0.2 + (i % 2) * 0.015, lt / n + 0.03, 0.26, 0, 0, Math.PI / 2, Mr); // les faîtières
        if (maison && !k) { const hc = toit * 0.9 + 0.5, yc = mur + toit * 0.75; piece(boite(0.55, hc, 0.55, lg * 0.28, yc, -lr * 0.12), mat("#c08b72", { map: tex("pave", 1.2), cle: "cheminee" }), Mr); poser(F.cube, "#b9b1a2", lg * 0.28, yc + hc / 2, -lr * 0.12, 0.68, 0.08, 0.68, 0, 0, 0, Mr); poser(F.tube, "#a5603f", lg * 0.28, yc + hc / 2 + 0.15, -lr * 0.12, 0.2, 0.26, 0.2, 0, 0, 0, Mr); }
      }
      // Les façades : on garde les bouts de mur que rien ne touche.
      for (const [n, prof, ry] of [[l, w, 0], [w, l, Math.PI / 2], [l, w, Math.PI], [w, l, -Math.PI / 2]]) {
        const c0 = Math.cos(ry), s0 = Math.sin(ry), monde = (u) => [cx + u * c0 + (prof / 2 + 0.4) * s0, cz - u * s0 + (prof / 2 + 0.4) * c0]; let d = null; const N = Math.max(4, Math.round(n / 0.25)), sm = m4().multiplyMatrices(Mc, m4().makeRotationY(ry));
        for (let i = 0; i <= N; i++) { const u = -n / 2 + ((i + 0.5) * n) / N, libre = i < N && !touche(c, ...monde(u)); if (libre) d ??= i; else if (d !== null) { const a = -n / 2 + (d * n) / N, b = -n / 2 + (i * n) / N; if (b - a > 0.9) F4.push({ a, b, f: prof / 2, M: sm, h: hm, ry, k, m: monde((a + b) / 2) }); d = null; } }
      }
    });
    if (!F4.length) return; const vitre = "#3d5566|b";
    // La porte : sur la façade principale, celle du bas du plan si elle est libre.
    const S1 = etat().terrain, sens = (q) => { const d = -((o.rot || 0) * Math.PI) / 180, [x, z] = q.m, X = o.x / 100 + x * Math.cos(d) + z * Math.sin(d), Z = o.y / 100 - x * Math.sin(d) + z * Math.cos(d); return S1 ? Math.hypot(X - S1.l / 200, Z - S1.w / 200) : 0; }, facade = !P && F4.find((q) => q.ry === 0) || [...F4].sort((p, q) => Math.min(9, q.b - q.a) - sens(q) * 0.35 - (Math.min(9, p.b - p.a) - sens(p) * 0.35))[0];
    if (!maison) { const { a, b, f, M: Mf, h } = facade, x = (a + b) / 2, lp = Math.min(0.8, (b - a) * 0.4), hp = Math.min(1.95, h * 0.78); poser(F.cube, "#5d4630", x, hp / 2 + 0.02, f + 0.01, lp, hp, 0.05, 0, 0, 0, Mf); for (const y of [0.3, 0.75]) poser(F.cube, "#4a3724", x, hp * y, f + 0.045, lp, 0.09, 0.02, 0, 0, 0, Mf); poser(F.boule, "#b8bcc0|b", x + lp * 0.38, hp * 0.52, f + 0.06, 0.05, 0.05, 0.05, 0, 0, 0, Mf); return; }
    const fenetre = (X, y0, f, volets, Mf) => {
      poser(F.cube, "#efeade", X, y0, f + 0.01, 1.16, 1.26, 0.07, 0, 0, 0, Mf); poser(F.cube, vitre, X, y0, f + 0.035, 1, 1.1, 0.04, 0, 0, 0, Mf);
      poser(F.cube, "#efeade", X, y0, f + 0.06, 0.07, 1.1, 0.03, 0, 0, 0, Mf); for (const y of [-0.18, 0.18]) poser(F.cube, "#efeade", X, y0 + y, f + 0.055, 1, 0.03, 0.02, 0, 0, 0, Mf);
      poser(F.cube, "#d8d0c0", X, y0 - 0.64, f + 0.07, 1.3, 0.07, 0.18, 0, 0, 0, Mf);
      if (volets) for (const b of [-1, 1]) { const v = X + b * 0.79; poser(F.cube, "#5f7a68", v, y0, f + 0.03, 0.4, 1.24, 0.04, 0, 0, 0, Mf); for (let i = 0; i < 9; i++) poser(F.cube, "#6d8876", v, y0 - 0.5 + i * 0.125, f + 0.055, 0.32, 0.07, 0.02, 0, 0.5, 0, Mf); } // volets à lames
    };
    // Autant de fenêtres qu'il en tient entre a et b, bien espacées ; sans volets si la place manque.
    const rang = (a, b, y, q) => { const v = b - a >= 2.1, k = Math.min(4, Math.floor((b - a) / (v ? 2.5 : 1.4)) || (v ? 1 : 0)); for (let i = 0; i < k; i++) fenetre(a + ((i + 0.5) * (b - a)) / k, y, q.f, v, q.M); };
    for (const q of F4) {
      const l = q.b - q.a, seul = !P && !o.haut, long = q.ry === 0 || Math.abs(q.ry) > 3; if (seul && !long) continue; // la maison simple garde ses pignons pleins
      if (q === facade) {
        const m = (q.a + q.b) / 2, porte = l > 6 ? Math.max(m - l * 0.15, Math.min(m, q.a + 3.05)) : m - l * 0.15, f = q.f, Mf = q.M;
        poser(F.cube, "#e9e2d2", porte, 1.09, f + 0.01, 1.12, 2.18, 0.07, 0, 0, 0, Mf); poser(F.cube, "#5b4431", porte, 1.05, f + 0.03, 0.94, 2.06, 0.07, 0, 0, 0, Mf);
        for (const py of [0.5, 1.22]) for (const px of [-0.21, 0.21]) poser(F.cube, "#4a3626", porte + px, py, f + 0.07, 0.32, 0.56, 0.02, 0, 0, 0, Mf);
        poser(F.cube, vitre, porte, 1.8, f + 0.07, 0.7, 0.34, 0.015, 0, 0, 0, Mf); poser(F.boule, "#c9b26a|b", porte + 0.38, 1.02, f + 0.1, 0.06, 0.06, 0.06, 0, 0, 0, Mf);
        poser(F.cube, "#b9b1a2", porte, 0.06, f + 0.2, 1.3, 0.12, 0.4, 0, 0, 0, Mf); rang(q.a + 0.25, porte - 0.65, 1.5, q); rang(porte + 0.65, q.b - 0.25, 1.5, q);
      } else if (q.h > 2.2) rang(q.a + 0.4, q.b - 0.4, 1.5, q);
      if (q.h > 4.7) rang(q.a + 0.3, q.b - 0.3, 4.15, q); // l'étage
    }
  }
  function element(o) {
    courant = o;
    let L = Math.max(0.05, (o.l || 100) / 100), W = Math.max(0.05, (o.w || 100) / 100), ry = -((o.rot || 0) * Math.PI) / 180;
    const x = o.x / 100, z = o.y / 100, r = hasard(Math.round(o.x * 7 + o.y * 13));
    if (LINEAIRES.has(o.type) && W > L && !o.pts && !(o.type === "treillis" && o.aspect && o.aspect !== "droit")) { [L, W] = [W, L]; ry -= Math.PI / 2; } // une clôture dessinée en hauteur sur le plan
    const M = matrice(x, 0, z, ry);
    if (!["allee", "terrasse", "revetement", "mare", "poulailler", "serre"].includes(o.type)) { const k = o.type === "arbre" ? 0 : o.type === "arbuste" ? 0.55 : 1; contact(M, k ? L * k : 0.4, k ? W * k : 0.4); }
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
      case "maison": case "cabanon": return batiment(o, M, L, W);
      case "serre": {
        const h = 2.3, he = h * 0.72, verre = mat("#eaf6fb", { verre: true }), n = Math.max(2, Math.round(L / 1.2)), alu = "#c3c9cc", a = Math.atan2(h - he, W / 2), pan = Math.hypot(h - he, W / 2);
        for (const c of [-1, 1]) { piece(new T.PlaneGeometry(L, he).translate(0, he / 2, (c * W) / 2), verre, M, false); piece(new T.PlaneGeometry(W, he).rotateY(Math.PI / 2).translate((c * L) / 2, he / 2, 0), verre, M, false); piece(new T.PlaneGeometry(L, pan).rotateX(-Math.PI / 2 + c * a).translate(0, (h + he) / 2, (c * W) / 4), verre, M, false); }
        for (const c of [-1, 1]) piece(new T.ShapeGeometry(new T.Shape([new T.Vector2(-W / 2, 0), new T.Vector2(W / 2, 0), new T.Vector2(0, h - he)])).rotateY(Math.PI / 2).translate((c * L) / 2, he, 0), verre, M, false);
        for (let i = 0; i <= n; i++) for (const b of [-1, 1]) { const px = -L / 2 + (i * L) / n; poser(F.cube, alu, px, he / 2, (b * W) / 2, 0.035, he, 0.045, 0, 0, 0, M); poser(F.cube, alu, px, (h + he) / 2, (b * W) / 4, 0.03, 0.04, pan, 0, b * a, 0, M); }
        for (const b of [-1, 1]) { for (const y of [0.05, he * 0.5, he]) poser(F.cube, alu, 0, y, (b * W) / 2, L, y < 0.1 ? 0.1 : 0.035, 0.045, 0, 0, 0, M); for (const y of [0.05, he * 0.5, he]) poser(F.cube, alu, (b * L) / 2, y, 0, 0.045, y < 0.1 ? 0.1 : 0.035, W, 0, 0, 0, M); for (const zz of [-0.45, 0.45]) poser(F.cube, alu, (b * L) / 2, he / 2 + 0.1, zz, 0.045, he + 0.2, 0.035, 0, 0, 0, M); }
        poser(F.cube, alu, 0, h, 0, L + 0.04, 0.06, 0.06, 0, 0, 0, M);
        return;
      }
      case "arbre": {
        const R = Math.min(L, W) / 2, sapin = /sapin|conif|pin|thuya/.test(o.aspect || ""), tronc = Math.max(1, R * 0.85), e = 0.12 + R * 0.05, ecorce = mat("#8b7a68", { map: tex("bois", 1.6), cle: "ecorce", relief: 6 });
        if (o.haut) M.scale(new T.Vector3(1, Math.max(0.55, Math.min(2.2, o.haut / 100 / (sapin ? tronc * 0.35 + R * 2.9 : tronc + R * 1.75))), 1)); // sa hauteur mesurée vu du ciel
        { // le tronc : écorce dans le sens de la montée, pied évasé
          const g = new T.CylinderGeometry(e * 0.42, e * 0.7, tronc * 1.35, 14, 8), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const t = (p.getY(i) / (tronc * 1.35)) + 0.5, k = 1 + 0.55 * Math.pow(1 - t, 7) + 0.05 * Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 5 + t * 3); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); u.setXY(i, t * tronc * 0.7, u.getX(i) * 1.25); }
          g.computeVertexNormals(); piece(g.translate(0, tronc * 0.67, 0), ecorce, M);
        }
        if (sapin) {
          const y0 = tronc * 0.35, H = R * 3; poser(F.cone, "#1d3220", 0, y0 + H / 2, 0, R * 1.5, H * 0.96, R * 1.5, 0, 0, 0, M);
          return feuillage(M, r, F.povale ? "#8ea985" : "#6a8f66", 620 * R * R, 0.4, (r) => { const t = 1 - Math.sqrt(r()), a = r() * 6.28, d = R * (1 - t) * (0.72 + r() * 0.3); return { p: [Math.cos(a) * d, y0 + t * H, Math.sin(a) * d], n: [Math.cos(a) * 0.9, 0.25, Math.sin(a) * 0.9] }; });
        }
        const verger = arbreA(o.aspect); if (verger) { planter(M, verger); pieds[pied].fleurs0 = true; }
        const B = []; for (let i = 0; i < 9; i++) { const a = i * 2.4 + r(), d = i ? R * (0.42 + r() * 0.16) : 0, q0 = R * (i ? 0.42 + r() * 0.14 : 0.6); B.push([Math.cos(a) * d, tronc + R * (i ? 0.45 + (i % 3) * 0.28 + r() * 0.12 : 0.95), Math.sin(a) * d, q0, q0 * 0.85, q0]); }
        if (F.povale) for (let i = 0; i < 9; i++) { const a = i * 2.4 + 1.1, h = -0.1 + (i / 9) * 1.05, d = R * (0.86 - 0.42 * Math.max(0, h - 0.3)) * (0.85 + r() * 0.3), q0 = R * (0.2 + r() * 0.12); B.push([Math.cos(a) * d, tronc + R * (0.45 + h * 0.75), Math.sin(a) * d, q0, q0 * 0.8, q0]); } // des bouts de branches qui dépassent : un arbre n'est pas une boule
        for (let i = 0; i < 9; i++) { // les charpentières et leurs rameaux : on les voit l'hiver
          const [bx, by, bz, ra] = B[i], y0 = tronc * (0.85 + (i % 4) * 0.14), c = "#6b5846"; tige(M, 0, y0, 0, bx, by, bz, e * 0.36, c);
          for (let k = 0; k < 7; k++) { const a = k * 2.4 + i, h = 0.75 - k * 0.2, d = ra * 0.86 * Math.sqrt(1 - h * h * 0.8), t0 = 0.45 + k * 0.09, sx = bx * t0, sy = y0 + (by - y0) * t0, sz = bz * t0, fx = bx + Math.cos(a) * d, fy = by + ra * h * 0.8, fz = bz + Math.sin(a) * d; tige(M, sx, sy, sz, fx, fy, fz, e * 0.13, c); if (R > 0.7) tige(M, (sx + fx) / 2, (sy + fy) / 2, (sz + fz) / 2, fx + Math.cos(a + 1) * ra * 0.3, fy + ra * 0.25, fz + Math.sin(a + 1) * ra * 0.3, e * 0.07, c); }
        }
        coeur(B, M);
        const surface = surBoules(B); feuillage(M, r, o.aspect === "olivier" ? "#93a183" : choisir(["#a3c56c", "#aecb74", "#98bc66"], r), 760 * R * R, 0.36, surface);
        const coul = { pommier: "#c23a2e", cerisier: "#a3142c", prunier: "#5b2f6b", poirier: "#c3b64c", abricotier: "#e09236", pecher: "#e0805a", kaki: "#e0721c", cognassier: "#d2b440", figuier: "#4b3350", olivier: "#3f4a28", fruitier: "#c23a2e" }[o.aspect];
        const bouton = FLORAISON[o.aspect]; if (bouton) { montre = FLEUR; for (let i = 0; i < 620; i++) { const { p } = surface(r), t = 0.07 + r() * 0.05, k = 0.95 + r() * 0.13; poser(F.fleur, bouton[2], p[0] * k, tronc + (p[1] - tronc) * k, p[2] * k, t * 1.25, t * 1.25, t * 1.25, r() * 3, r() * 3, 0, M); } }
        montre = FRUIT; if (coul) for (let i = 0; i < 26; i++) { const { p } = surface(r), f = o.aspect === "cerisier" || o.aspect === "olivier" ? 0.045 : 0.085; poser(F.boule, coul + "|b", p[0] * 1.02, p[1] - 0.03, p[2] * 1.02, f, f, f, 0, 0, 0, M); }
        pied = 0; montre = TOUT; return;
      }
      case "arbuste": case "petitfruit": case "vigne": case "haie": {
        const haut = o.type === "haie" && o.haut ? Math.max(0.4, Math.min(6, o.haut / 100)) : o.type === "arbuste" && o.haut ? Math.max(0.5, Math.min(3, o.haut / 100)) : { haie: 1.6, vigne: 1.5, petitfruit: 1.1, arbuste: 1.1 }[o.type], n = Math.max(1, Math.round(L / Math.max(0.5, W * 0.9)));
        if (o.type === "vigne") { // un cep par pied, à l'écart choisi sur le plan ; des piquets et trois fils
          const X = (typeof piedsVigne === "function" ? piedsVigne(o) : [0]).map((v) => v / 100), e = X.length > 1 ? X[1] - X[0] : L, np = Math.max(1, Math.round(L / 2.5)), B = [], bras = Math.min(e / 2, L / 2, 1.6), feuilles = Math.min(e, 2.4);
          for (let i = 0; i <= np; i++) poser(F.cyl, "#7d684c", -L / 2 + 0.04 + (i * (L - 0.08)) / np, haut * 0.52, 0, 0.07, haut * 1.04, 0.07, 0, 0, 0, M); for (const y of [0.6, 1, 1.4]) poser(F.cube, "#8d9296", 0, y, 0, L, 0.008, 0.008, 0, 0, 0, M);
          const verger = arbreA(o.aspect); if (verger) planter(M, verger);
          for (const px of X) { tige(M, px, 0, 0, px + 0.05, 0.62, 0, 0.055, "#5a4430"); for (const s of [-1, 1]) { const bout = Math.max(-L / 2, Math.min(L / 2, px + s * bras * 0.92)); tige(M, px + 0.05, 0.6, 0, bout, 0.66, 0, 0.026, "#5a4430"); for (let k = 1; k <= 3; k++) { const a = px + ((bout - px) * k) / 3.4; tige(M, a, 0.64, 0, a + (r() - 0.5) * 0.12, 1.25 + r() * 0.2, (r() - 0.5) * 0.12, 0.009, "#6e5236"); } }
            B.push([px, haut * 0.7, 0, Math.min(feuilles * 0.55, L / 2), haut * 0.3, Math.min(0.32, W * 0.35)]); }
          coeur(B, M); const surface = surBoules(B); feuillage(M, r, "#a2c36f", 330 * X.length * Math.max(0.5, feuilles * haut), 0.24, surface);
          const baies = { noir: "#3b2350", blanc: "#c9cf76", kiwi: "#7d6440" }[o.aspect] || "#3b2350"; montre = FRUIT; for (let i = 0; i < Math.round(16 * Math.max(1, feuilles / 1.2)) * X.length; i++) { const { p } = surface(r); if (o.aspect === "kiwi") poser(F.boule, baies, p[0], p[1] - 0.03, p[2] * 1.05, 0.05, 0.065, 0.05, 0, 0, 0, M); else grappe(M, r, p[0], p[1], p[2], 5, baies + "|b", 0.014); }
          pied = 0; montre = TOUT; return;
        }
        if (o.type === "haie") { // une haie taillée : ses quatre faces et son dessus, couverts de feuilles
          let pas = 0; const w = W * 0.86, S0 = [L * haut, L * haut, L * w, w * haut, w * haut], tot = S0.reduce((a, b) => a + b); poser(F.cube, "#46632f", 0, haut * 0.47, 0, L * 0.985, haut * 0.92, w * 0.82, 0, 0, 0, M);
          for (let m = 0, morceaux = Math.ceil(L / 4); m < morceaux; m++) feuillage(M, r, F.povale ? "#9cbb6c" : "#86a860", (tot * 95) / morceaux, 0.29, (r) => {
            const j = pas++; let k = r() * tot, f = 0; while (f < 4 && k > S0[f]) k -= S0[f++]; const lx = -L / 2 + ((m + suite(j, 0.7548776662)) * L) / morceaux, ly = suite(j, 0.5698402910) * haut, lz = (suite(j, f > 2 ? 0.7548776662 : 0.5698402910) - 0.5) * w, dx = (r() - 0.5) * 0.07;
            return f < 2 ? { p: [lx, ly, (f ? 1 : -1) * (w / 2 + dx)], n: [0, 0.1, f ? 1 : -1] } : f === 2 ? { p: [lx, haut + dx, lz], n: [0, 1, 0] } : { p: [(f === 3 ? 1 : -1) * (L / 2 + dx), ly, lz], n: [f === 3 ? 1 : -1, 0.1, 0] };
          });
        } else {
          const B = [];
          const verger = arbreA(o.aspect); if (verger) planter(M, verger);
          for (let i = 0; i < n; i++) { const px = -L / 2 + ((i + 0.5) * L) / n; for (let k = 0; k < 9; k++) { const a = k * 2.4, d = 0.35 + 0.5 * (k / 9), X = Math.cos(a) * (L / n) * 0.5 * d, Z = Math.sin(a) * W * 0.42 * d, h = haut * (0.55 + (k % 3) * 0.15); tige(M, px, 0, 0, px + X, h, Z, 0.018, "#6a5138"); tige(M, px + X * 0.6, h * 0.6, Z * 0.6, px + X * 1.25 + 0.05, h * 0.92, Z * 1.2, 0.01, "#6a5138"); } B.push([px, haut * 0.5, 0, (L / n) * 0.55, haut * 0.5, W * 0.48]); }
          coeur(B, M); const surface = surBoules(B); feuillage(M, r, o.aspect === "lavande" ? "#a8b69c" : "#a2c36f", 330 * n * Math.max(0.5, (L / n) * haut), 0.24, surface);
          const baies = { framboisier: "#c22a50", groseillier: "#cf2a30", cassissier: "#2b1a3a", myrtillier: "#3d4a80", murier: "#2b1a3a", maquereau: "#9bb54a", fraisier: "#cf2a30", rosier: "#d2557f", hortensia: "#8aa6d6", lavande: "#8a74bf", lilas: "#ab88c9", forsythia: "#e8c62e", romarin: "#8ea4dc", laurierrose: "#d97a9c" }[o.aspect]; montre = ESPECES[o.aspect] && ESPECES[o.aspect].fl ? FLEUR : FRUIT;
          if (baies) for (let i = 0, m0 = o.type === "arbuste" ? 45 : 16; i < m0 * n; i++) { const { p } = surface(r), f = 0.04; if (["rosier", "hortensia", "lilas", "laurierrose"].includes(o.aspect)) { if (p[1] < 0.25) continue; const g = o.aspect === "rosier" ? 0.03 : 0.045; for (let k = 0; k < 7; k++) { const a = k * 1.05, d = k ? g * 0.75 : 0, l = Math.hypot(p[0], p[2]) || 1; poser(F.petite, baies, p[0] * 1.05 + Math.cos(a) * d * (-p[2] / l), p[1] + Math.sin(a) * d, p[2] * 1.05 + Math.cos(a) * d * (p[0] / l), g * 1.3, g * 1.3, g * 1.3, a, a, 0, M); } } // une fleur : six pétales autour d'un cœur
            else poser(F.boule, baies + "|b", p[0] * 1.02, p[1], p[2] * 1.05, f, f, f, 0, 0, 0, M); }
          pied = 0; montre = TOUT;
        }
        return;
      }
      case "cloture": case "portail": case "portillon": case "treillis": {
        const clo = o.type === "cloture", modele = clo ? o.aspect || "lisses" : o.type === "portail" ? o.modele || "barreaux" : { metal: "barreaux" }[o.aspect] || o.aspect || "bois", h = o.type === "treillis" ? 1.8 : clo ? Math.max(0.3, Math.min(4, (o.haut || HAUT_CLOTURE[modele]) / 100)) : 1.4, n = Math.max(1, Math.round(L / 1.8)), metal = !clo && o.type !== "treillis" && modele !== "bois", barres = o.type === "cloture" ? 3 : o.type === "treillis" ? 6 : 5;
        if (o.type === "treillis" && o.aspect !== "droit" && o.aspect) { // une arche : des arceaux et des fils, on passe dessous
          const bois = o.aspect === "arche", c = bois ? "#a87a4d" : "#6f8a7c", H = bois ? 2.1 : Math.max(1.5, Math.min(2.1, L * 0.9)), nk = 16, na = Math.max(2, Math.round(W / 0.35)), P = Array.from({ length: nk + 1 }, (_, i) => { const a = Math.PI * (1 - i / nk); return [(Math.cos(a) * L) / 2, Math.sin(a) ** 0.7 * H]; });
          for (let k = 0; k <= na; k++) { const e = k === 0 || k === na ? 0.05 : 0.018; for (let i = 0; i < nk; i++) { const [a, b] = P[i], [d, f] = P[i + 1]; poser(F.cube, c, (a + d) / 2, (b + f) / 2, -W / 2 + (k * W) / na, Math.hypot(d - a, f - b) + e * 0.6, e, e, 0, 0, Math.atan2(f - b, d - a), M); } }
          for (const [a, b] of P) poser(F.cube, c, a, Math.max(0.02, b), 0, 0.018, 0.018, W, 0, 0, 0, M); return;
        }
        const portail = o.type === "portail" || o.type === "portillon";
        // Un grillage dessiné fil par fil coûterait trop : c'est une image transparente sur un plan.
        const mailles = (l, hh, c, y0, z0, genre) => { const g = new T.PlaneGeometry(l, hh).translate(c, y0 + hh / 2, z0), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * l * 2, u.getY(i) * hh * 2); piece(g, grilleM(genre), M, false); };
        if (clo && modele !== "lisses") {
          const poteaux = (pas, e, c, hp = h + 0.05) => { const k = Math.max(1, Math.round(L / pas)); for (let i = 0; i <= k; i++) poser(F.cube, c, -L / 2 + e / 2 + (i * (L - e)) / k, hp / 2, 0, e, hp, e, 0, 0, 0, M); return k; };
          if (modele === "mur") { const e = Math.max(0.12, Math.min(0.6, W)); piece(boite(L, h, e, 0, h / 2, 0), mat("#efe6d4", { map: tex("enduit", 0.7), cle: "murjardin", relief: 1.5 }), M); piece(boite(L + 0.04, 0.06, e + 0.08, 0, h + 0.03, 0), mat("#cfc8ba", { map: tex("beton", 0.8), cle: "socle" }), M); return; }
          if (modele === "grillage") { poteaux(2.5, 0.05, "#3f5f4e", h + 0.06); for (const y of [0.05, h * 0.5, h]) poser(F.cube, "#6d8578", 0, y, 0, L, 0.008, 0.008, 0, 0, 0, M); mailles(L, h, 0, 0.02, 0, "losange"); return; }
          if (modele === "rigide") { poteaux(2.5, 0.06, "#2c4a3b"); mailles(L, h - 0.05, 0, 0.05, 0.02, "carre"); for (let y = 0.12; y < h; y += h > 1 ? (h - 0.24) / 3 : h) poser(F.cube, "#2f5442", 0, y, 0.04, L, 0.012, 0.03, 0, 0, 0, M); return; }
          if (modele === "lames") { poteaux(1.8, 0.08, "#2b3134"); const k = Math.max(3, Math.round(h / 0.16)); for (let i = 0; i < k; i++) poser(F.cube, i % 2 ? "#525c61" : "#495257", 0, 0.05 + ((i + 0.5) * (h - 0.05)) / k, 0, L - 0.04, (h - 0.05) / k - 0.012, 0.03, 0, 0, 0, M); return; }
          const bp = mat("#ffffff", { map: tex("bois", 1.4), cle: "planches" });
          if (modele === "ganivelle") { const k = Math.round(L / 0.085); for (let i = 0; i < k; i++) poser(F.cube, ["#a98a63", "#97794f", "#b59770"][i % 3], -L / 2 + ((i + 0.5) * L) / k, (h - 0.06 * r()) / 2, 0, 0.042, h - 0.06 * r(), 0.018, 0, 0, (r() - 0.5) * 0.05, M); for (const y of [h * 0.25, h * 0.75]) for (const z0 of [-0.013, 0.013]) poser(F.cube, "#8d9296", 0, y, z0, L, 0.007, 0.007, 0, 0, 0, M); poteaux(1.6, 0.07, "#7c6243", h + 0.1); return; }
          const k = Math.max(1, Math.round(L / 1.8)); for (let i = 0; i <= k; i++) piece(boite(0.09, h + 0.06, 0.09, -L / 2 + 0.045 + (i * (L - 0.09)) / k, (h + 0.06) / 2, 0), bp, M); // panneaux de bois : des planches debout entre les poteaux
          const np = Math.round(L / 0.13); for (let i = 0; i < np; i++) piece(boite((L / np) * 0.97, h - 0.08, 0.02, -L / 2 + ((i + 0.5) * L) / np, 0.05 + (h - 0.08) / 2, i % 2 ? 0.012 : -0.012), bp, M); for (const y of [0.3, h - 0.25]) piece(boite(L, 0.08, 0.05, 0, y, -0.035), bp, M); return;
        }
        const pi = (a, b, c, x0, y0, z0) => (metal ? poser(F.cube, "#4d5459", x0, y0, z0, a, b, c, 0, 0, 0, M) : piece(boite(a, b, c, x0, y0, z0), mat("#ffffff", { map: tex("bois", 1.4), cle: "planches" }), M));
        if (portail) { // deux gros poteaux, un ou deux battants à lattes debout, avec leur écharpe et leur poignée
          for (const b of [-1, 1]) { pi(0.15, h + 0.15, 0.15, b * (L / 2 - 0.075), (h + 0.15) / 2, 0); pi(0.2, 0.04, 0.2, b * (L / 2 - 0.075), h + 0.17, 0); }
          const nb = o.type === "portail" && L > 1.6 && o.aspect !== "coulissant" ? 2 : 1, l = (L - 0.32) / nb;
          for (let k = 0; k < nb; k++) {
            const c = -L / 2 + 0.16 + (k + 0.5) * l, lb = l - 0.03, hb = h - 0.12, yb = hb / 2 + 0.08, sens = k ? -1 : 1, nl = Math.max(3, Math.round(lb / 0.14)), inc = Math.atan2(hb - 0.4, lb);
            if (modele === "plein" || modele === "grille") { // un cadre, rempli de lames ou de grillage
              const cd = modele === "plein" ? "#3a4448" : "#2f5442"; for (const y of [0.1, h - 0.06]) poser(F.cube, cd, c, y, 0, lb, 0.06, 0.05, 0, 0, 0, M); for (const s of [-1, 1]) poser(F.cube, cd, c + s * (lb / 2 - 0.03), hb / 2 + 0.08, 0, 0.06, hb, 0.05, 0, 0, 0, M);
              if (modele === "grille") mailles(lb - 0.08, hb - 0.08, c, 0.12, 0, "carre"); else for (let i = 0, k2 = Math.round(hb / 0.15); i < k2; i++) poser(F.cube, i % 2 ? "#5d6b72" : "#54626a", c, 0.12 + ((i + 0.5) * (hb - 0.08)) / k2, 0, lb - 0.1, (hb - 0.08) / k2 - 0.01, 0.028, 0, 0, 0, M);
              poser(F.cube, "#c9cdd0|b", nb > 1 ? c + sens * (lb / 2 - 0.1) : c + lb / 2 - 0.1, 0.95, 0.045, 0.03, 0.14, 0.04, 0, 0, 0, M); continue;
            }
            for (const y of [0.26, h - 0.24]) pi(lb, 0.09, 0.04, c, y, -0.025);
            for (let i = 0; i < nl; i++) pi(metal ? 0.025 : (lb / nl) * 0.72, hb, 0.025, c + ((i + 0.5) / nl - 0.5) * lb, yb, 0.01);
            const e = boite(Math.hypot(lb, hb - 0.4), 0.08, 0.03, 0, 0, 0).rotateZ(sens * inc).translate(c, (h + 0.02) / 2, -0.03); if (metal) { piece(e, mat("#4d5459"), M); } else piece(e, mat("#ffffff", { map: tex("bois", 1.4), cle: "planches" }), M);
            poser(F.cube, "#3a3f42", nb > 1 ? c + sens * (lb / 2 - 0.08) : c + lb / 2 - 0.08, 0.95, 0.045, 0.03, 0.14, 0.04, 0, 0, 0, M);
          }
          return;
        }
        for (let i = 0; i <= n; i++) pi(metal ? 0.07 : 0.11, h, metal ? 0.07 : 0.11, -L / 2 + (i * L) / n, h / 2, 0);
        for (let i = 0; i < barres; i++) pi(L, metal ? 0.04 : 0.11, metal ? 0.04 : 0.035, 0, (h * (i + 0.6)) / (barres + 0.2), metal ? 0 : 0.06); // clouées devant les poteaux
        if (o.type === "treillis") for (let i = 0; i <= n * 4; i++) poser(F.cube, "#9a7a55", -L / 2 + (i * L) / (n * 4), h / 2, 0, 0.03, h, 0.03, 0, 0, 0, M);
        return;
      }
      case "compost": {
        const bois = mat("#ffffff", { map: tex("bois", 1.4), cle: "planches" });
        for (let i = 0; i < 4; i++) for (const c of [-1, 1]) { piece(boite(L, 0.15, 0.03, 0, 0.1 + i * 0.2, (c * W) / 2), bois, M); piece(boite(0.03, 0.15, W, (c * L) / 2, 0.1 + i * 0.2, 0), bois, M); }
        const tasC = new T.SphereGeometry(0.5, 28, 16).scale(L * 0.95, 0.5, W * 0.95).translate(0, 0.5, 0), q0 = tasC.attributes.position; for (let i = 0; i < q0.count; i++) q0.setY(i, q0.getY(i) + 0.03 * Math.sin(q0.getX(i) * 23) * Math.cos(q0.getZ(i) * 19)); tasC.computeVertexNormals();
        piece(cubique(tasC), mat("#ffffff", { map: tex("terre", 1.3), cle: "compost", relief: 6, rug: 1 }), M);
        for (let i = 0; i < 40; i++) feuille(F.foliole, choisir(["#8a7a3a", "#6f8a3e", "#a8823e", "#5d4a2c"], r), M, (r() - 0.5) * L * 0.7, 0.72 - r() * 0.04, (r() - 0.5) * W * 0.7, 0.09, r() * 6.28, (r() - 0.5) * 0.5);
        return;
      }
      case "eau": { // le récupérateur vert de la vidéo, sur ses parpaings
        const R = Math.min(L, W) / 2, h = Math.max(0.9, R * 2.2);
        if (o.aspect === "carree") { const hc = Math.max(0.8, Math.min(1.3, Math.max(L, W))); poser(F.cube, "#d8d2c4", 0, 0.08, 0, L, 0.16, W, 0, 0, 0, M); poser(F.cube, "#4b7a52", 0, 0.16 + hc / 2, 0, L * 0.94, hc, W * 0.94, 0, 0, 0, M); for (let i = 1; i < 5; i++) poser(F.cube, "#456f4b", 0, 0.16 + (hc * i) / 5, 0, L * 0.97, 0.04, W * 0.97, 0, 0, 0, M); poser(F.cube, "#3b6242", 0, 0.18 + hc, 0, L, 0.06, W, 0, 0, 0, M); poser(F.cyl, "#8b9094", 0, 0.3, W * 0.5, 0.04, 0.1, 0.04, 0, Math.PI / 2, 0, M); return; }
        poser(F.cube, "#d8d2c4", 0, 0.1, 0, R * 2.1, 0.2, R * 2.1, 0, 0, 0, M);
        poser(F.tube, "#4b7a52", 0, 0.2 + h / 2, 0, R * 1.94, h, R * 1.94, 0, 0, 0, M); for (let i = 1; i < 5; i++) poser(F.tube, "#456f4b", 0, 0.2 + (h * i) / 5, 0, R * 2, 0.035, R * 2, 0, 0, 0, M);
        poser(F.tube, "#3b6242", 0, 0.2 + h + 0.03, 0, R * 2.06, 0.06, R * 2.06, 0, 0, 0, M); poser(F.cyl, "#8b9094", 0, 0.34, R * 1.02, 0.04, 0.1, 0.04, 0, Math.PI / 2, 0, M);
        return;
      }
      case "puits": { // une margelle de pierre creuse, l'eau au fond, un treuil sous le toit
        const R = Math.min(L, W) / 2, pierre = mat("#d8d0c2", { map: tex("pave", 1.1), cle: "margelle", relief: 5 }), prof = [[R * 0.74, 0.3], [R * 0.74, 0.8], [R * 1.04, 0.8], [R * 1.04, 0.7], [R * 0.98, 0.7], [R * 0.98, 0]].map(([a, b]) => new T.Vector2(a, b));
        const g = new T.LatheGeometry(prof.reverse(), 36); { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) { const q0 = g.attributes.position; u.setXY(i, u.getX(i) * 6.28 * R, q0.getY(i) + Math.hypot(q0.getX(i), q0.getZ(i))); } } piece(g.toNonIndexed(), pierre, M).geometry.computeVertexNormals();
        piece(new T.CircleGeometry(R * 0.76, 32).rotateX(-Math.PI / 2).translate(0, 0.42, 0), eauM(), M, false);
        for (const b of [-1, 1]) piece(boite(0.09, 1.15, 0.09, b * R * 0.86, 1.3, 0), mat("#ffffff", { map: tex("bois", 1.4), cle: "planches" }), M);
        poser(F.tube, "#7a5a3a", 0, 1.45, 0, 0.13, R * 1.6, 0.13, 0, 0, Math.PI / 2, M); poser(F.tube, "#c9b48a", 0, 1.45, 0, 0.16, R * 0.5, 0.16, 0, 0, Math.PI / 2, M); poser(F.cyl, "#c9b48a", 0, 1.15, 0.07, 0.015, 0.6, 0.015, 0, 0, 0, M); poser(F.tube, "#8d9296", 0, 0.8, 0.07, 0.2, 0.2, 0.2, 0, 0, 0, M);
        const lt = R * 2.5, pt = R * 1.35, a = 0.62; for (const c of [-1, 1]) { const g = boite(lt, 0.05, pt, 0, 0, pt / 2).rotateX(a).translate(0, 1.85 + Math.sin(a) * pt * 0.5, 0); if (c < 0) g.rotateY(Math.PI); piece(g, mat("#ffffff", { map: tex("tuile", 0.7), cle: "toitpuits", relief: 5 }), M); }
        return;
      }
      case "mare": {
        if (o.aspect === "piscine") { // une margelle de pierre claire au ras du sol, l'eau turquoise un peu plus bas
          const P = o.pts ? o.pts.map(([a, b]) => [a / 100, b / 100]) : [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]], c = [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length], k = 1 - (2 * Math.min(0.32, Math.min(L, W) * 0.12)) / Math.min(L, W), Q = P.map(([a, b]) => [c[0] + (a - c[0]) * k, c[1] + (b - c[1]) * k]);
          const sh = new T.Shape(P.map(([a, b]) => new T.Vector2(a, b))); sh.holes.push(new T.Path(Q.map(([a, b]) => new T.Vector2(a, b)))); const g = new T.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, 0.07, 0); piece(g, mat("#fbf5e8", { map: tex("beton", 0.9), cle: "margelle2", relief: 1.2 }), M);
          if (!mats.turquoise) { mats.turquoise = new T.MeshStandardMaterial({ color: "#1c86a8", roughness: 0.05, metalness: 0.12, envMapIntensity: 1.5 }); jeter.push(mats.turquoise); } objet(dalle(Q, 0.02), mats.turquoise, x, 0.045, z, ry, false); return;
        }
        if (o.pts) { objet(dalle(o.pts.map(([a, b]) => [a / 100, b / 100]), 0.02), eauM(), x, 0.025, z, ry, false); return; }
        if (o.aspect === "bassin") { const m0 = mat("#cfc8ba", { map: tex("dalles", 1.1), cle: "bassin", relief: 5 }), b = Math.min(0.28, Math.min(L, W) * 0.14); piece(boite(L - b, 0.02, W - b, 0, 0.1, 0), eauM(), M, false); for (const c of [-1, 1]) { piece(boite(L, 0.2, b, 0, 0.1, c * (W / 2 - b / 2)), m0, M); piece(boite(b, 0.2, W - 2 * b, c * (L / 2 - b / 2), 0.1, 0), m0, M); } return; }
        piece(new T.CylinderGeometry(0.5, 0.5, 1, 40).scale(L, 0.02, W).translate(0, 0.015, 0), eauM(), M, false);
        const tour = Math.PI * (L + W) / 2, nb = Math.min(90, Math.round(tour / 0.2)); for (let i = 0; i < nb; i++) { const a = (i / nb) * 6.283, t = 0.17 + r() * 0.1; poser(F.boule, choisir(["#a59d8f", "#8f8a80", "#b8ae9c", "#7f7a70"], r), Math.cos(a) * (L / 2 + 0.03), 0.03, Math.sin(a) * (W / 2 + 0.03), t, t * 0.55, t * 0.8, a + r(), 0, 0, M); } // des galets tout autour
        for (let i = 0; i < 3; i++) { plante = { y: 0.03, souple: 1, ph: r() * 255 }; const a = 3.6 + i * 0.35 + r() * 0.2, X = Math.cos(a) * L * 0.42, Z = Math.sin(a) * W * 0.42; for (let k = 0; k < 6; k++) feuille(F.etroite, choisir(["#5b8a3c", "#6b9a48"], r), M, X + (r() - 0.5) * 0.12, 0.03, Z + (r() - 0.5) * 0.12, 0.5 + r() * 0.25, r() * 6.28, 1.25 + r() * 0.2, 1.1); } plante = null; // quelques iris
        return;
      }
      case "robinet": case "elec": { // devant vers +z ; contre un mur, ils y sont fixés
        const S0 = sensPoint(o, etat().objets), mural = S0.mur !== undefined && S0.mur < 45, Ms = matrice(mural ? S0.x / 100 : x, 0, mural ? S0.y / 100 : z, -(S0.rot * Math.PI) / 180), m = "#b9bdbf|b"; M.copy(Ms);
        if (mural && o.type === "elec") { poser(F.cube, "#d9d6cc", 0, 1.05, 0.03, 0.17, 0.2, 0.06, 0, 0, 0, M); poser(F.cube, "#c3c1b8", 0, 1.06, 0.075, 0.14, 0.15, 0.03, 0, -0.12, 0, M); poser(F.tube, "#2f6fb5", 0, 1.05, 0.093, 0.06, 0.02, 0.06, 0, Math.PI / 2, 0, M); poser(F.cyl, "#c9c6bb", 0, 0.5, 0.012, 0.025, 1, 0.025, 0, 0, 0, M); return; }
        if (mural) { poser(F.cyl, "#b57a48|b", 0, 0.37, 0.02, 0.022, 0.74, 0.022, 0, 0, 0, M); poser(F.tube, m, 0, 0.72, 0.012, 0.08, 0.02, 0.08, 0, Math.PI / 2, 0, M); poser(F.tube, m, 0, 0.72, 0.07, 0.035, 0.13, 0.035, 0, Math.PI / 2, 0, M); poser(F.tube, m, 0, 0.68, 0.13, 0.032, 0.09, 0.032, 0, 0, 0, M); poser(F.tube, m, 0, 0.77, 0.08, 0.02, 0.07, 0.02, 0, 0, 0, M); poser(F.cube, "#c0392b", 0, 0.805, 0.08, 0.09, 0.015, 0.02, 0, 0, 0, M); return; }
        if (o.type === "elec") { poser(F.cube, "#4d5459", 0, 0.4, 0, 0.12, 0.8, 0.12, 0, 0, 0, M); poser(F.cube, "#e6e2d6", 0, 0.65, 0.07, 0.1, 0.12, 0.03, 0, 0, 0, M); poser(F.tube, "#2f6fb5", 0, 0.65, 0.09, 0.055, 0.02, 0.055, 0, Math.PI / 2, 0, M); return; }
        piece(boite(0.12, 0.85, 0.12, 0, 0.425, 0), mat("#ffffff", { map: tex("bois", 1.4), cle: "planches" }), M);
        poser(F.tube, m, 0, 0.7, 0.1, 0.035, 0.12, 0.035, 0, Math.PI / 2, 0, M); poser(F.tube, m, 0, 0.66, 0.155, 0.032, 0.09, 0.032, 0, 0, 0, M); poser(F.tube, m, 0, 0.75, 0.1, 0.02, 0.07, 0.02, 0, 0, 0, M); poser(F.cube, "#c0392b", 0, 0.785, 0.1, 0.09, 0.015, 0.02, 0, 0, 0, M); return;
      }
      case "banc": { // en pierre : une dalle sur deux blocs, sans dossier, comme sur le plan ; sinon assise et dossier en lattes
        if (o.aspect === "pierre") { const m0 = mat("#f6f1e6", { map: tex("beton", 0.9), cle: "bancpierre", relief: 1.2, rug: 0.95 }), P = Math.max(0.3, Math.min(0.6, W)); piece(boite(L, 0.11, P, 0, 0.42, 0), m0, M); for (const b of [-1, 1]) piece(boite(Math.min(0.24, L * 0.2), 0.37, P * 0.78, b * L * 0.33, 0.185, 0), m0, M); return; }
        const b0 = o.aspect === "metal" ? mat("#46575b") : o.aspect === "autre" ? mat("#e6e2d6") : mat("#ffffff", { map: tex("bois", 1.4), cle: "planches" }), P = Math.max(0.35, Math.min(0.5, W)), nl = 4;
        for (let i = 0; i < nl; i++) piece(boite(L, 0.035, (P / nl) * 0.82, 0, 0.45, ((i + 0.5) / nl - 0.5) * P), b0, M); for (const y of [0.64, 0.8]) piece(boite(L, 0.11, 0.03, 0, y, -P / 2 - 0.02), b0, M);
        for (const b of [-1, 1]) { piece(boite(0.07, 0.88, 0.05, b * L * 0.42, 0.44, -P / 2 + 0.02), b0, M); piece(boite(0.07, 0.43, 0.07, b * L * 0.42, 0.215, P / 2 - 0.05), b0, M); piece(boite(0.06, 0.05, P, b * L * 0.42, 0.41, 0), b0, M); } return;
      }
      default: poser(F.cube, "#b9b3a6", 0, 0.25, 0, L, 0.5, W, 0, 0, 0, M);
    }
  }

  /* ---------- Le poulailler (poules.js) : un parc grillagé avec son abri à la place choisie sur le plan ---------- */
  function poulailler(o, x, z, L, W, ry, M, r) {
    const bord = o.pts ? o.pts.map(([a, b]) => [a / 100, b / 100]) : [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]], H = 1.6;
    objet(dalle(bord, 0.02), mat("#ffffff", { map: tex("battue", 0.8), cle: "battue", relief: 3 }), x, 0.012, z, ry, false);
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
    objet(cubique(new T.BoxGeometry(bl, h, bw)), mat("#ffffff", { map: tex("bois", 1.4), cle: "planches" }), c0.x, pied + h / 2, c0.z, ry);
    const s = new T.Shape([new T.Vector2(-bw / 2 - 0.12, 0), new T.Vector2(bw / 2 + 0.12, 0), new T.Vector2(0, 0.45)]), g = new T.ExtrudeGeometry(s, { depth: bl + 0.2, bevelEnabled: false }); g.translate(0, 0, -(bl + 0.2) / 2); g.rotateY(Math.PI / 2);
    objet(cubique(g), mat("#a5573d", { map: tex("bois", 1.2), cle: "toitabri" }), c0.x, pied + h, c0.z, ry);
    const dans = polyDedans(bord), devant = bw / 2 + 1.2, sens = dans(cx, cz + devant) || !dans(cx, cz - devant) ? 1 : -1; // la porte donne du côté où il y a la place d'entrer
    poser(F.cube, "#3a2616", 0, pied + 0.2, sens * (bw / 2 + 0.01), 0.3, 0.4, 0.03, 0, 0, 0, Mc); // la trappe
    poser(F.cube, "#9b7249", 0, pied / 2, sens * (bw / 2 + 0.34), 0.28, 0.03, 0.75, 0, sens * 0.42, 0, Mc); // la rampe
    for (let i = 0; i < 5; i++) poser(F.cube, "#6e4a2c", 0, pied - 0.035 - i * 0.058, sens * (bw / 2 + 0.08 + i * 0.13), 0.26, 0.02, 0.025, 0, sens * 0.42, 0, Mc); // ses barreaux
    const n = Math.min(30, typeof nbPoules === "function" ? nbPoules(o.poules) : 3) + (o.coq ? 1 : 0);
    bandes.push(bande({ M, r, n, coq: !!o.coq, dedans: dans, L, W, cx, cz, bl, bw, pied, sens }));
  }

  /* ---------- Les poules ----------
     Elles marchent, s'arrêtent, regardent, picorent. Pluie, neige ou grand vent : les deux tiers rentrent dans la cabane par la rampe, les autres restent dehors.
     Repère d'une poule : le bec vers x, l'origine au sol. Une seule forme par morceau, répétée pour toutes (InstancedMesh). */
  function assembler(L) { // [forme, couleur, x, y, z, sx, sy, sz, rz]
    const pos = [], nor = [], col = [], c = new T.Color();
    for (const [f, coul, x, y, z, sx, sy, sz, rz = 0] of L) { const g = f.toNonIndexed ? (f.index ? f.toNonIndexed() : f.clone()) : f; g.applyMatrix4(m4().compose(new T.Vector3(x, y, z), q().setFromEuler(e3().set(0, 0, rz)), new T.Vector3(sx, sy, sz))); c.set(coul); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b); g.dispose(); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setAttribute("color", new T.Float32BufferAttribute(col, 3)); jeter.push(g); return g;
  }
  function bande({ M, r, n, coq, dedans, L, W, cx, cz, bl, bw, pied, sens }) {
    const B = F.boule, m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }); jeter.push(m);
    const G = {
      corps: assembler([[B, "#ffffff", 0, 0.2, 0, 0.3, 0.2, 0.19, 0.12], [B, "#f2f2f2", 0.07, 0.215, 0, 0.17, 0.19, 0.17], [B, "#d6d6d6", -0.02, 0.215, 0.075, 0.2, 0.13, 0.06, 0.15], [B, "#d6d6d6", -0.02, 0.215, -0.075, 0.2, 0.13, 0.06, 0.15], [B, "#c4c4c4", -0.15, 0.28, 0, 0.19, 0.07, 0.06, -0.95], [B, "#b4b4b4", -0.17, 0.25, 0, 0.17, 0.06, 0.09, -0.6]]),
      tete: assembler([[B, "#f4f4f4", 0.035, 0.05, 0, 0.1, 0.18, 0.1, -0.35], [B, "#ffffff", 0.07, 0.13, 0, 0.095, 0.09, 0.08]]),
      face: assembler([[F.cone, "#e2a02a", 0.13, 0.125, 0, 0.032, 0.05, 0.032, -Math.PI / 2], [B, "#cf2418", 0.08, 0.183, 0, 0.075, 0.05, 0.016], [B, "#cf2418", 0.1, 0.165, 0, 0.035, 0.045, 0.014], [B, "#cf2418", 0.107, 0.085, 0, 0.022, 0.045, 0.03], [B, "#17110c", 0.093, 0.14, 0.036, 0.014, 0.014, 0.01], [B, "#17110c", 0.093, 0.14, -0.036, 0.014, 0.014, 0.01]]),
      patte: assembler([[F.cyl, "#d99a2b", 0, -0.065, 0, 0.016, 0.13, 0.016], [F.cube, "#d99a2b", 0.02, -0.128, 0, 0.075, 0.01, 0.012], [F.cube, "#d99a2b", 0.015, -0.128, 0.013, 0.05, 0.01, 0.01], [F.cube, "#d99a2b", 0.015, -0.128, -0.013, 0.05, 0.01, 0.01]]),
    };
    const I = (g, mm, nb) => { const x = new T.InstancedMesh(g, mm, nb); x.frustumCulled = false; x.receiveShadow = true; x.raycast = () => {}; racine.add(x); jeter.push(x); return x; };
    const mo = new T.MeshBasicMaterial({ map: tex("contact"), transparent: true, opacity: 0.38, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }), go = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); jeter.push(mo, go);
    const corps = I(G.corps, m, n), tete = I(G.tete, m, n), face = I(G.face, m, n), pattes = I(G.patte, m, n * 2), ombre = I(go, mo, n); ombre.receiveShadow = false;
    const libre = (x, z) => [[-0.2, 0], [0.2, 0], [0, -0.2], [0, 0.2]].every(([a, b]) => dedans(x + a, z + b)) && (Math.abs(x - cx) > bl / 2 + 0.22 || Math.abs(z - cz) > bw / 2 + 0.22);
    const hasardPres = (p, d) => { for (let k = 0; k < 40; k++) { const x = p && k < 25 ? p.x + (r() - 0.5) * 2 * d : (r() - 0.5) * L, z = p && k < 25 ? p.z + (r() - 0.5) * 2 * d : (r() - 0.5) * W; if (libre(x, z)) return { x, z }; } return null; };
    const rampe = { x: cx, z: cz + sens * (bw / 2 + 0.95) }, porte = cz + sens * (bw / 2 + 0.02), monter = (p) => { p.y = pied * Math.max(0, Math.min(1, (0.72 - Math.abs(p.z - porte)) / 0.6)); }, accessible = libre(rampe.x, rampe.z), c = new T.Color(), P = [];
    for (let i = 0; i < n; i++) {
      const u = hasardPres(null, 0) || { x: 0, z: 0 }, le = coq && i === n - 1;
      P.push({ ...u, y: 0, a: r() * 6.28, k: le ? 1.25 : 0.92 + r() * 0.16, etat: "pause", t: r() * 3, pas: 0, tete: 0, regard: 0, vise: 0, casaniere: i % 3 !== 2, cible: null, coince: 0 });
      c.set(le ? "#8a3f1b" : choisir(["#b5652d", "#efe6d6", "#7c4322", "#cf9250", "#3b332e"], r)); corps.setColorAt(i, c); tete.setColorAt(i, c);
    }
    const A = m4(), C = m4(), D0 = m4(), v = new T.Vector3(), un = new T.Vector3(1, 1, 1), qq = q(), ee = e3(), mis = (o, i, x, y, z, rz, ry = 0) => { o.setMatrixAt(i, C.multiplyMatrices(A, D0.compose(v.set(x, y, z), qq.setFromEuler(ee.set(0, ry, rz, "YZX")), un))); };
    const vers = (p, x, z, vit, dt) => { // un pas vers le point ; vrai quand on y est
      const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < 0.05) return true;
      let e = Math.atan2(-dz, dx) - p.a; e = Math.atan2(Math.sin(e), Math.cos(e)); p.a += Math.max(-4 * dt, Math.min(4 * dt, e)); if (Math.abs(e) > 0.9) return false;
      const l = Math.min(d, vit * dt), nx = p.x + Math.cos(p.a) * l, nz = p.z - Math.sin(p.a) * l;
      if (p.y || p.etat === "monte" || p.etat === "sort" || libre(nx, nz)) { p.x = nx; p.z = nz; p.pas += l * 17; p.coince = 0; } else p.coince += dt; return false;
    };
    function decider(p, abri, chaud) {
      if (abri && p.casaniere && accessible) { p.etat = "rentre"; p.cible = rampe; p.t = 20; return; }
      const h = r(); if (h < (chaud ? 0.25 : 0.45)) { p.cible = hasardPres(p, 1.8); p.etat = p.cible ? "marche" : "pause"; p.t = 7; } else if (h < 0.8) { p.etat = "picore"; p.t = 1.5 + r() * 3; } else { p.etat = "pause"; p.t = 0.8 + r() * (chaud ? 5 : 2); }
    }
    function avancer(dt, abri, chaud) {
      for (const p of P) {
        p.t -= dt; let baisse = 0;
        if (p.etat === "dedans") { if (!abri && p.t < 0) { p.etat = "sort"; p.x = cx; p.z = porte; p.y = pied; p.a = (-Math.PI / 2) * sens; } continue; }
        if (abri && p.casaniere && accessible && !["rentre", "monte", "detour"].includes(p.etat)) decider(p, abri, chaud);
        if (p.etat === "marche") { if (vers(p, p.cible.x, p.cible.z, chaud ? 0.22 : 0.34, dt) || p.t < 0 || p.coince > 0.3) { p.coince = 0; p.etat = r() < 0.7 ? "picore" : "pause"; p.t = 1 + r() * 3; } }
        else if (p.etat === "rentre") { // si la cabane barre le chemin, on la contourne par un autre point
          if (!abri) { p.etat = "pause"; p.t = 1; } else if (vers(p, rampe.x, rampe.z, 0.85, dt)) p.etat = "monte"; else if (p.coince > 0.25) { p.coince = 0; p.cible = hasardPres(p, 2.2); if (p.cible) { p.etat = "detour"; p.t = 4; } }
        }
        else if (p.etat === "detour") { if (vers(p, p.cible.x, p.cible.z, 0.85, dt) || p.t < 0 || p.coince > 0.25) { p.coince = 0; p.etat = "rentre"; } }
        else if (p.etat === "monte") { monter(p); if (vers(p, cx, porte, 0.4, dt)) { p.etat = "dedans"; p.t = 2 + r() * 12; } }
        else if (p.etat === "sort") { monter(p); if (vers(p, rampe.x, rampe.z, 0.35, dt)) { p.y = 0; p.etat = "pause"; p.t = 0.5; } }
        else { if (p.etat === "picore") baisse = 0.72 + 0.28 * Math.sin(p.t * 11); else { p.vise -= dt; if (p.vise < 0) { p.vise = 0.4 + r() * 1.4; p.regard = (r() - 0.5) * 1.7; } } if (p.t < 0) decider(p, abri, chaud); }
        if (p.etat !== "pause") p.regard *= 0.8; p.tete += (baisse - p.tete) * Math.min(1, dt * 14); p.yeux = (p.yeux || 0) + (p.regard - (p.yeux || 0)) * Math.min(1, dt * 18);
        if (!p.y) for (const o of P) { const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz); if (o !== p && o.etat !== "dedans" && d < 0.34 && d > 0.001) { const f = ((0.34 - d) / d) * Math.min(1, dt * 4), x = p.x + dx * f, z = p.z + dz * f; if (libre(x, z)) { p.x = x; p.z = z; } } } // chacune sa place
      }
      dessiner();
    }
    function dessiner() {
      P.forEach((p, i) => {
        const k = p.etat === "dedans" ? 0.0001 : p.k, marche = ["marche", "rentre", "detour", "monte", "sort"].includes(p.etat), b = marche ? Math.sin(p.pas) : 0, penche = -0.3 * p.tete;
        A.compose(v.set(p.x, p.y + 0.014 + Math.abs(b) * 0.008 * k, p.z), qq.setFromEuler(ee.set(0, p.a, 0, "XYZ")), new T.Vector3(k, k, k)).premultiply(M);
        mis(corps, i, 0, 0.03 * p.tete, 0, penche); const tx = 0.09 + (marche ? 0.022 * Math.sin(p.pas * 2) : 0), ty = 0.24 - 0.03 * p.tete, rz = -1.75 * p.tete; mis(tete, i, tx, ty, 0, rz, p.yeux || 0); mis(face, i, tx, ty, 0, rz, p.yeux || 0);
        mis(pattes, i * 2, 0, 0.135, 0.045, b * 0.55); mis(pattes, i * 2 + 1, 0, 0.135, -0.045, -b * 0.55);
        ombre.setMatrixAt(i, C.multiplyMatrices(A, D0.compose(v.set(0, 0.004, 0), qq.identity(), new T.Vector3(0.5, 1, 0.36))));
      });
      for (const x of [corps, tete, face, pattes, ombre]) x.instanceMatrix.needsUpdate = true;
    }
    dessiner(); return { avancer, P };
  }

  /* ---------- Le temps qu'il fait ----------
     temps : ce que donne meteo.maintenant() ({ lieu, temp, pluie, vent, dir, signe }), ou null (commune inconnue : une petite brise, grand beau). */
  const cieux = new Map(); // les ciels déjà préparés
  let horizon = null, temps = null, bandes = [], precip = null, lumieres = null, cielPose = "", eauT = { value: 0 };
  function lire(m) {
    const s = (m && m.signe) || "", neige = /snow|sleet/.test(s), pluie = !neige && /rain/.test(s), brume = /fog/.test(s), v = m && Number.isFinite(m.vent) ? m.vent : 2.5, t = m && Number.isFinite(m.temp) ? m.temp : 15;
    const fort = /heavy/.test(s) ? 1 : /light/.test(s) ? 0.35 : 0.65;
    return { neige, pluie, brume, v, t, quantite: neige || pluie ? Math.max(fort, Math.min(1, (m.pluie || 0) / 4)) : 0, orage: /thunder/.test(s), genre: brume ? "brume" : neige || pluie || /^cloudy/.test(s) ? "gris" : /partly/.test(s) ? "nuages" : "beau" };
  }
  const abriter = (c) => c.quantite > 0.3 || c.orage || c.v >= 12;
  async function actualiser() { // le temps a pu changer (commune choisie, réseau revenu)
    const ici = scene, m = await meteo.maintenant().catch(() => null); if (!scene || scene !== ici) return;
    if (JSON.stringify(m) !== JSON.stringify(temps)) { temps = m; installer(); } else legende();
  }
  function legende() {
    const b = $("#v3Meteo"), m = temps; b.hidden = !!annee; if (annee) return;
    if (!m) { b.textContent = "📍 Mettre la météo de ma commune"; return; }
    if (!Number.isFinite(m.temp)) { b.textContent = `📍 ${m.lieu} · météo indisponible`; return; }
    const c = lire(m), i = c.orage ? "⛈️" : c.neige ? "❄️" : c.pluie ? "🌧️" : c.brume ? "🌫️" : c.genre === "gris" ? "☁️" : c.genre === "nuages" ? "⛅" : "☀️", d = Math.round(m.temp);
    b.textContent = `${i} ${m.lieu} · ${d < 0 ? "−" : ""}${Math.abs(d)} °C${Number.isFinite(m.vent) ? ` · vent ${Math.round(m.vent * 3.6)} km/h` : ""}`;
  }
  function installer() {
    const leTemps = annee ? annee.meteo || { temp: 15, vent: 2.5, signe: "" } : temps, c = lire(leTemps), nord = Number.isFinite(etat().nord) ? etat().nord : 0, vers = (((leTemps && Number.isFinite(leTemps.dir) ? leTemps.dir : 270) + 180 + nord) * Math.PI) / 180; // le vent souffle vers l'opposé d'où il vient
    U.uDir.value = [Math.sin(vers), -Math.cos(vers)]; U.uForce.value = Math.min(0.42, 0.012 + 0.027 * c.v); U.uFrisson.value = Math.min(0.5, 0.05 + 0.03 * c.v + 0.12 * c.quantite);
    U.uMou.value = Math.max(0, Math.min(1, (c.t - 28) / 9)); U.uGel.value = c.neige ? 0.85 : c.t <= 0 ? 0.45 : 0;
    const teinte = c.genre + (U.uGel.value > 0.3 ? "*" : ""); if (cielPose !== teinte) {
      cielPose = teinte; if (horizon) { racine.remove(horizon); horizon = null; } if (!cieux.has(teinte)) { const vrai = R3.ciel(c.genre, U.uGel.value), t = vrai ? vrai.photo : ciel(c.genre), pm = new T.PMREMGenerator(rendu), env = pm.fromEquirectangular(t); jeter.push(env, pm); cieux.set(teinte, { vrai, t, env }); }
      const { vrai, t, env } = cieux.get(teinte); if (!vrai) cieux.delete(teinte); scene.background = vrai ? null : t; scene.environment = env.texture;
      if (vrai) { horizon = vrai.groupe; racine.add(horizon); if (R3.uHor.value) R3.uHor.value.set(...vrai.hor); } else if (R3.image("herbe")) { const g = c.genre, ici = scene; R3.preparer(g, 15000).then(() => { if (scene === ici && cielPose === teinte && R3.image("ciel-" + (g === "brume" ? "gris" : g))) { cielPose = ""; installer(); } }); } // le ciel éclaire la scène et se reflète dans les vitres
    }
    const [sol, haut, amb] = { beau: [3.2, 0.55, 0.75], nuages: [2.5, 0.65, 0.8], gris: [0.75, 1.1, 1], brume: [0.55, 1.2, 1] }[c.genre]; lumieres.soleil.intensity = sol; lumieres.haut.intensity = haut; scene.environmentIntensity = amb;
    const { taille } = P3; scene.fog = c.brume ? new T.FogExp2("#d4d9d8", 0.2 / taille) : c.quantite ? new T.FogExp2("#c4cccd", 0.12 / taille) : null;
    const terre = mats["terreau#ffffff"]; if (terre) { terre.color.set(c.pluie ? "#a59b92" : "#ffffff"); terre.roughness = c.pluie ? 0.55 : 1; } // la terre mouillée fonce et brille un peu
    if (precip) { racine.remove(precip); precip = null; }
    if (c.quantite) racine.add(precip = averse(c));
    legende(); if (vue) vue.sale();
  }
  function averse(c) {
      const { boite: [x1, z1, x2, z2] } = P3, r = hasard(77), H = 7, S = (x2 - x1 + 4) * (z2 - z1 + 4), n = Math.round(Math.min(innerWidth < 820 ? 1500 : 3000, S * 9) * (0.35 + 0.65 * c.quantite)), pos = [], bas = [], bout = [], toits = emprises(etat()).filter((e) => ["serre", "maison", "cabanon"].includes(e.o.type));
      for (let i = 0; i < n; i++) { const x = x1 - 2 + r() * (x2 - x1 + 4), z = z1 - 2 + r() * (z2 - z1 + 4), y = r() * H, b = toits.some((e) => sur(e, x, z, 0.1)) ? 2.6 : 0; for (const k of c.pluie ? [0, 1] : [0]) { pos.push(x, y, z); bas.push(b); bout.push(k); } }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("bas", new T.Float32BufferAttribute(bas, 1)); g.setAttribute("bout", new T.Float32BufferAttribute(bout, 1));
      const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: U.uT, uDir: U.uDir, uV: { value: Math.min(c.pluie ? 0.45 : 0.9, c.v * (c.pluie ? 0.03 : 0.09)) }, uE: eauT, uOp: { value: 1 } },
        vertexShader: `attribute float bas, bout; uniform float uT, uV, uE; uniform vec2 uDir; varying float vA; void main() { float ch = ${c.pluie ? "7.5" : "0.9"}, y = mod(position.y - uT * ch, 7.0); vec3 p = vec3(position.x, y + bout * 0.2, position.z); p.xz += uDir * uV * (3.5 - p.y) ${c.pluie ? "" : "+ 0.15 * vec2(sin(uT + position.x * 5.0), cos(uT * 0.8 + position.z * 5.0))"}; vA = y < bas ? 0.0 : 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); gl_PointSize = clamp(uE * 0.045 / gl_Position.w, 1.5, 14.0); }`,
        fragmentShader: `varying float vA; uniform float uOp; void main() { ${c.pluie ? "" : "if (length(gl_PointCoord - 0.5) > 0.5) discard;"} gl_FragColor = vec4(${c.pluie ? "0.86, 0.91, 0.95, 0.42" : "1.0, 1.0, 1.0, 0.92"}); gl_FragColor.a *= vA * uOp; }` });
      jeter.push(g, m); const me = c.pluie ? new T.LineSegments(g, m) : new T.Points(g, m); me.frustumCulled = false; me.raycast = () => {}; return me;
  }
  /* Pour le film de la page de simulation : le temps passe d'un mois à l'autre sans marche. Tout est prêt d'avance (ciels, pluie, neige, brume), seules leurs forces varient ;
     rien n'est donc reconstruit en route. ciels : les noms de temps (« rain »…) dont le film a besoin. Rend (a, b, k) => … : le temps à mi-chemin k entre a et b. */
  function tempsContinu(signes) {
    const L = {}, cle = (c) => (c.neige ? "gris*" : c.genre); annee.meteo = { temp: 15, vent: 3, signe: "partlycloudy" }; installer(); if (horizon) { racine.remove(horizon); horizon = null; } if (precip) { racine.remove(precip); precip = null; }
    let rang = -140; for (const c of [{ signe: "partlycloudy" }, ...signes].map(lire)) { const k = cle(c); if (L[k]) continue; const v = R3.ciel(c.genre, c.neige ? 0.85 : 0); if (!v) continue; L[k] = v; v.M = []; v.groupe.children.forEach((me, i) => { const m = me.material; me.renderOrder = rang + i; v.M.push([m, m.opacity]); m.blending = T.CustomBlending; m.needsUpdate = true; }); rang += 4; v.groupe.visible = false; racine.add(v.groupe); }
    const eau = averse(lire({ signe: "rain", vent: 6 })), neige = averse(lire({ signe: "snow", vent: 3 })); racine.add(eau, neige); scene.background = null; const { taille } = P3, terre = mats["terreau#ffffff"], sec = new T.Color("#ffffff"), mou = new T.Color("#a59b92"), voile = [new T.Color("#d4d9d8"), new T.Color("#c4cccd")], brume = (scene.fog = new T.FogExp2("#c4cccd", 1e-6));
    const LUM = { beau: [3.2, 0.55, 0.75], nuages: [2.5, 0.65, 0.8], gris: [0.95, 1.1, 1], brume: [0.7, 1.2, 1] };
    return (a, b, k) => {
      const A = lire(a), B = lire(b), m = (f) => f(A) + (f(B) - f(A)) * k, lum = [0, 1, 2].map((i) => m((c) => LUM[c.genre][i])), P = {}; P[cle(A)] = 1 - k; P[cle(B)] = (P[cle(B)] || 0) + k; let bas = 0; const hor = [0, 0, 0];
      for (const n in L) { const v = L[n], p = P[n] || 0; v.groupe.visible = p > 0.001; if (!v.groupe.visible) continue; bas += p; for (const [mt, o] of v.M) mt.opacity = (o * p) / bas; v.hor.forEach((x, i) => { hor[i] += x * p; }); } // chaque ciel couvre les précédents juste de sa part
      if (bas && R3.uHor.value) R3.uHor.value.set(...hor.map((x) => x / bas)); [lumieres.soleil.intensity, lumieres.haut.intensity, scene.environmentIntensity] = lum;
      U.uGel.value = m((c) => (c.neige ? 0.85 : 0)); U.uForce.value = m((c) => 0.012 + 0.027 * c.v); U.uFrisson.value = m((c) => 0.05 + 0.03 * c.v + 0.08 * c.quantite); U.uMou.value = 0;
      const p = m((c) => (c.pluie ? 1 : 0)), n = m((c) => (c.neige ? 1 : 0)), f = m((c) => (c.brume ? 1 : 0)); eau.visible = p > 0.01; eau.material.uniforms.uOp.value = p; neige.visible = n > 0.01; neige.material.uniforms.uOp.value = n;
      brume.density = Math.max(1e-6, (0.2 * f + 0.12 * Math.max(p, n)) / taille); brume.color.copy(voile[1]).lerp(voile[0], f / Math.max(1e-6, f + p + n)); if (terre) { terre.color.copy(sec).lerp(mou, p); terre.roughness = 1 - 0.45 * p; } return p > 0.6;
    };
  }

  /* ---------- Mois par mois ----------
     annee : null = tout le plan, chaque légume à sa taille de récolte ; sinon { t : moment de l'année en mois (0 = 1er janvier), joue }.
     Les dates sont celles du plan et du calendrier (app.js) ; celles des arbres viennent de ESPECES (jardin.js). */
  let annee = null, herbeM = [];
  // jour : la vue s'ouvre à la date d'aujourd'hui (arbres nus en hiver, légumes prévus ce mois-ci) ; null = « Pleine saison », tout le plan à sa taille de récolte.
  let jour = null; const moment = () => (annee ? annee.t : jour), aujourdhui = () => { const d = new Date(); return d.getMonth() + (d.getDate() - 0.5) / 31; };
  const PLEIN = { taille: 1, fruits: 1, present: 1, feuilles: 1.01, fleurs: 1, roux: 0 }, VIDE = { taille: 0, fruits: 0, present: 0, feuilles: 0, fleurs: 0, roux: 0 }, borne = (x) => Math.max(0, Math.min(1, x));
  const MOIS3 = "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split(" ");
  // « août à octobre selon la variété » devient [7, 10] : du début d'août à la fin d'octobre.
  const periode = (txt) => { const l = ((txt || "").match(new RegExp(MOIS3.join("|"), "g")) || []).map((m) => MOIS3.indexOf(m)); return l.length ? [l[0], (l[1] ?? l[0]) + 1] : null; };
  // Fleurs des fruitiers avant ou avec les feuilles : [début, fin, couleur].
  const FLORAISON = { amandier: [1.3, 2.7, "#f3d3dc"], abricotier: [2, 3.2, "#f6e3e4"], pecher: [2.2, 3.4, "#efb0c4"], prunier: [2.5, 3.8, "#f7f3ec"], cerisier: [3, 4.3, "#f8f2f0"], poirier: [3, 4.3, "#f8f6ee"], pommier: [3.3, 4.7, "#f5dfe2"], fruitier: [3.2, 4.6, "#f7ecec"], cognassier: [3.8, 5, "#f4dcdf"] };
  const VERTS = new Set(["sapin", "olivier", "buis", "lavande", "romarin", "laurierrose"]); // gardent leurs feuilles
  const monter = (t, a, b) => borne((t - a) / (b - a)), dansL = (t, p, lent, fin) => (p ? Math.min(monter(t, p[0] - lent, p[0] + 0.1), 1 - monter(t, p[1] - fin, p[1])) : 0);
  // Un légume : il sort de terre, grandit jusqu'à la récolte, puis les pieds sont enlevés un par un. `h` (0 à 1) décale un peu chaque pied.
  const suivis = new Map(), lisse = (x) => { x = borne(x); return x * x * (3 - 2 * x); };
  function legumeA(id, serre, h) {
    const cle = id + "|" + serre; if (!suivis.has(cle)) suivis.set(cle, { P: Array.from({ length: 12 }, (_, m) => pousse(id, serre, m)), R: recolte(id, serre) });
    const { P, R } = suivis.get(cle);
    const long = !!(window.DEMO3D && DEMO3D.film); // film de la page de simulation : les pieds se relaient tout au long du mois, sans changer tous ensemble
    return (t) => {
      const u = Math.max(0, Math.min(11.99, t + (h - 0.5) * (long ? 0.7 : 0.24))), m = Math.floor(u), f = u - m, a = P[m], b = m < 11 ? P[m + 1] : a, v = Math.max(0, (f - 0.7) / 0.3);
      const taille = a && b ? a + (b - a) * f : long ? (a ? a * lisse((1 - f - h * 0.45) / 0.3) : b * lisse((f - 0.2 - h * 0.2) / 0.6)) : a ? a * borne((1 - v - h * 0.8) * 6) : b * v;
      return { taille, present: borne(taille * 6), fruits: Math.max(0, ...R.map(([x, y]) => (u > y + 0.05 ? 0 : monter(u, x - 0.9, x + 0.1)))), feuilles: 1.01, fleurs: borne((taille - 0.45) * 5), roux: 0 };
    };
  }
  function arbreA(aspect) {
    if (aspect === "sapin" || aspect === "buis") return null;
    const E = ESPECES[aspect] || {}, vert = VERTS.has(aspect), bouton = FLORAISON[aspect], fl = periode(E.fl), re = periode(E.re) || (aspect === "fruitier" ? [7, 10] : null);
    return (t) => ({ taille: 1, present: 1, fruits: dansL(t, re, 1.8, 0.4), fleurs: dansL(t, bouton || fl, 0.4, 0.4), feuilles: vert ? 1.01 : 1.01 * Math.min(monter(t, 2.9, 4.4), 1 - monter(t, 9.8, 11)), roux: vert ? 0 : monter(t, 9, 10.2) });
  }
  const paquerette = (t) => ({ ...PLEIN, fleurs: Math.min(monter(t, 2, 3), 1 - monter(t, 9, 10.3)) });
  // Écrit l'état de chaque pied pour la carte graphique.
  function ecrire() {
    if (!carnet) { const lignes = Math.ceil((pieds.length * 3) / LARGE), d = new Float32Array(LARGE * lignes * 4); carnet = new T.DataTexture(d, LARGE, lignes, T.RGBAFormat, T.FloatType); carnet.minFilter = carnet.magFilter = T.NearestFilter; jeter.push(carnet); U.uPl.value = carnet; suivis.clear(); }
    const d = carnet.image.data;
    const an = moment(); for (let i = 1; i < pieds.length; i++) { const p = pieds[i], e = an !== null ? p.etat(an) : p.etat?.suite ? VIDE : PLEIN, k = i * 12; d[k] = p.x; d[k + 1] = p.y; d[k + 2] = p.z; d[k + 3] = e.taille; d[k + 4] = e.fruits; d[k + 5] = e.present; d[k + 6] = e.feuilles; d[k + 7] = an === null && p.fleurs0 ? 0 : e.fleurs; d[k + 8] = e.roux; }
    carnet.needsUpdate = true;
    // Le gazon et le soleil : terne et bas l'hiver, jauni et haut l'été.
    const G = [[0.84, 0.86, 0.76], [0.86, 0.89, 0.77], [0.93, 0.98, 0.84], [1, 1.06, 0.9], [1, 1.07, 0.92], [1.03, 1.04, 0.88], [1.12, 1.02, 0.82], [1.15, 1.01, 0.8], [1.07, 1, 0.84], [1, 0.98, 0.84], [0.92, 0.92, 0.8], [0.86, 0.88, 0.77]], t = an ?? 0, m = Math.floor(t), g = an !== null ? G[m].map((x, i) => x + (G[(m + 1) % 12][i] - x) * (t - m)) : [1, 1, 1];
    for (const x of herbeM) x.color.setRGB(...g);
    if (lumieres) { const { soleil, cx, cz, taille } = lumieres, e = an !== null ? ((44 + 17 * Math.cos(((t - 5.7) / 12) * 6.283)) * Math.PI) / 180 : 0.833, D = taille * 1.487; soleil.position.set(cx - D * Math.cos(e) * 0.6, D * Math.sin(e), cz + D * Math.cos(e) * 0.8); R3.uSol.value.copy(soleil.position).sub(soleil.target.position).normalize(); }
  }
  const plantes = () => (etat().planches || []).filter((p) => p && p.cols && plants(p).length);
  function ouvrirAnnee() {
    if (!rendu || annee) return; const P = plantes(), S = etat(), premier = [...Array(12).keys()].find((m) => P.some((p) => plants(p).some((t) => pousse(t.id, !!p.serre, m))));
    if (premier === undefined && P.length) return info("Rien ne pousse cette année-là : regardez le mois de démarrage du potager.");
    if (!P.length && !(S.objets || []).some((o) => ["arbre", "arbuste", "petitfruit", "vigne"].includes(o.type))) return info("Plantez d'abord quelques légumes sur le plan.");
    montrer(null); annee = { t: Math.max(0, (premier ?? 0) - 0.4), joue: !fige && !matchMedia("(prefers-reduced-motion: reduce)").matches, kg: kgMois(P), G: Array.from({ length: 12 }, (_, m) => gestes(P, m)) }; annee.de = annee.t;
    $("#v3Annee").hidden = false; $("#v3Quand").hidden = true; $("#v3Repos").hidden = true; dlg.classList.add("v3-annee", "v3-vu"); installer(); allerA(annee.t); vue.decaler();
  }
  function fermerAnnee() { if (!annee) return; annee = null; $("#v3Annee").hidden = true; $("#v3Quand").hidden = false; dlg.classList.remove("v3-annee"); choisirJour(jour); vue.decaler(); $("#v3Mois").focus(); }
  // « Aujourd'hui » ou « Pleine saison ».
  function direJour() {
    $("#v3Jour").setAttribute("aria-pressed", jour !== null); $("#v3Plein").setAttribute("aria-pressed", jour === null);
    const P = plantes(), dort = jour !== null && P.length && !P.some((p) => plantsAn(p).some((t) => legumeA(t.id, !!p.serre, 0.5)(jour).taille > 0.04)), z = $("#v3Repos"); z.hidden = !dort;
    if (dort) z.textContent = `${["Début ", "Mi-", "Fin "][Math.min(2, Math.floor((jour % 1) * 3))]}${MOIS3[Math.floor(jour)]} : vos planches se reposent. « Pleine saison » montre le jardin tout poussé.`;
  }
  function choisirJour(t) { if (!rendu) return; jour = t; montrer(null); ecrire(); direJour(); rendu.shadowMap.needsUpdate = true; hauteurs(); installer(); vue.sale(); }
  $("#v3Jour").addEventListener("click", () => choisirJour(aujourdhui()));
  $("#v3Plein").addEventListener("click", () => choisirJour(null));
  let ombreT = 0;
  function allerA(t) {
    annee.t = Math.max(0, Math.min(11.99, t)); ecrire(); const h = performance.now(); if (window.DEMO3D && DEMO3D.film) { rendu.shadowMap.needsUpdate = true; if (h - ombreT > 150) { hauteurs(); ombreT = h; } } else if (!annee.joue || h - ombreT > 220) { rendu.shadowMap.needsUpdate = true; hauteurs(); ombreT = h; }
    const m = Math.floor(annee.t), f = annee.t - m, nom = ["Début ", "Mi-", "Fin "][Math.min(2, Math.floor(f * 3))] + MOIS3[m]; $("#v3AnneeT").value = annee.t;
    if (annee.nom !== nom) {
      annee.nom = nom; $("#v3AnneeNom").textContent = nom; $("#v3AnneeT").setAttribute("aria-valuetext", nom);
      const kg = annee.kg.reduce((a, x, i) => a + (i < m ? x : i === m ? x * f : 0), 0); $("#v3AnneeKg").textContent = kg >= 0.5 ? `${Math.round(kg).toLocaleString("fr-FR")} kg récolté${kg >= 1.5 ? "s" : ""}` : "";
      const g = annee.G[m], dit = (l0) => { const l = [...new Set(l0.map((x) => x.replace(/ \(.*\)$/, "")))]; return l.slice(0, 3).join(", ") + (l.length > 3 ? ` et ${l.length - 3} autre${l.length > 4 ? "s" : ""}` : ""); }, L = [["Semer", g.semer], ["Planter", g.planter], ["Récolter", g.recolter]].filter(([, l]) => l.length);
      const z = $("#v3AnneeDit"); z.textContent = ""; if (!L.length) z.textContent = "Aucun légume à semer, planter ou récolter ce mois-ci."; for (const [n, l] of L) { const s = document.createElement("span"), b = document.createElement("b"); b.textContent = n + " "; s.append(b, dit(l)); z.append(s); }
    }
    const b = $("#v3AnneeJoue"), j = annee.joue ? "❚❚" : "▶"; if (b.textContent !== j) { b.textContent = j; b.setAttribute("aria-label", annee.joue ? "Pause" : "Lire"); }
    if (vue) vue.sale();
  }
  function defiler(dt) { const t = annee.t + dt / 2; if (t >= 11.99) annee.joue = false; if (!$("#v3Fiche").hidden) montrer(null); allerA(t); } // deux secondes par mois
  $("#v3Mois").addEventListener("click", ouvrirAnnee);
  $("#v3AnneeFin").addEventListener("click", fermerAnnee);
  $("#v3AnneeJoue").addEventListener("click", () => { if (!annee) return; annee.joue = !annee.joue; allerA(annee.joue && annee.t > 11.85 ? annee.de : annee.t); });
  $("#v3AnneeT").addEventListener("input", (e) => { if (!annee) return; annee.joue = false; montrer(null); allerA(+e.target.value); });

  /* ---------- La scène ---------- */
  let P3 = null, repere = null, lits = [];
  // Les éléments du jardin et leur emprise au sol (en mètres) : l'herbe ne pousse pas dessus.
  function emprises(S) {
    if (!S.terrain) return [];
    const L = [];
    for (const p of S.planches || []) if (p && p.cols && Number.isFinite(p.x)) L.push({ o: p, x: p.x / 100, z: p.y / 100, L: p.cols * CASE, W: p.rows * CASE, r: ((p.rot || 0) * Math.PI) / 180 });
    for (const o of S.objets || []) if (o && Number.isFinite(o.x) && o.type !== "terrain") L.push({ o, x: o.x / 100, z: o.y / 100, L: (o.l || 100) / 100, W: (o.w || 100) / 100, r: ((o.rot || 0) * Math.PI) / 180, dedans: o.pts && polyDedans(o.pts.map(([a, b]) => [a / 100, b / 100])), plat: ["allee", "terrasse", "revetement"].includes(o.type) });
    return L;
  }
  const local = (e, x, z) => { const dx = x - e.x, dz = z - e.z; return [dx * Math.cos(e.r) + dz * Math.sin(e.r), -dx * Math.sin(e.r) + dz * Math.cos(e.r)]; };
  const sur = (e, x, z, m) => { const [a, b] = local(e, x, z); return e.dedans ? e.dedans(a, b) : Math.abs(a) < e.L / 2 + m && Math.abs(b) < e.W / 2 + m; };

  /* ---------- Toucher pour savoir ----------
     Dit ce qui est planté là (ou ce qu'est l'élément). Rien n'est modifiable ici. */
  function montrer(touche) { // touche : { point, o, px : pixels par mètre } sous le doigt, ou null
    if (repere) { racine.remove(repere); repere = null; }
    const S = etat(), quand = moment(), la = quand !== null ? (o, id) => legumeA(id, !!o.serre, 0.5)(quand).taille > 0.04 : () => true, P = touche && touche.point, tous = P ? [...lits, ...emprises(S).filter((e) => !e.o.cols)] : [];
    let e = touche && touche.o ? tous.find((x) => x.o === touche.o) : null;
    if (P && (!e || e.plat || e.o.type === "serre")) e = tous.filter((x) => sur(x, P.x, P.z, 0.2)).sort((a, b) => a.L * a.W * (a.plat ? 50 : 1) - b.L * b.W * (b.plat ? 50 : 1))[0]; // le plus petit élément à cet endroit
    // Le doigt couvre une vingtaine de pixels : une planche toute proche passe avant la pelouse, une allée ou la serre.
    const marge = P ? Math.min(0.8, 18 / touche.px) : 0;
    if (P && (!e || e.plat || e.o.type === "serre")) { let mieux = marge; for (const x of lits) { const [a, b] = local(x, P.x, P.z), d = Math.hypot(Math.max(0, Math.abs(a) - x.L / 2), Math.max(0, Math.abs(b) - x.W / 2)); if (d < mieux) { mieux = d; e = x; } } }
    let t = null, cadre = e;
    if (e && e.o.cols) { // le plant touché, sinon le plus proche
      const [a, b] = local(e, P.x, P.z), cx = (a + e.L / 2) / CASE, cy = (b + e.W / 2) / CASE; let mieux = 0.8;
      for (const x of (quand !== null ? plantsAn : plants)(e.o).filter((x) => la(e.o, x.id))) { const d = Math.hypot(Math.max(x.c - cx, 0, cx - x.c - x.w), Math.max(x.r - cy, 0, cy - x.r - x.h)); if (d < mieux) { mieux = d; t = x; } }
      if (t && Math.max(t.w, t.h) * CASE * touche.px < 26) t = null; // de trop loin, le doigt couvre plusieurs légumes : on donne toute la planche
      if (t) { const lx = (t.c + t.w / 2) * CASE - e.L / 2, lz = (t.r + t.h / 2) * CASE - e.W / 2, c = Math.cos(e.r), s = Math.sin(e.r); cadre = { x: e.x + lx * c - lz * s, z: e.z + lx * s + lz * c, L: t.w * CASE, W: t.h * CASE, r: e.r }; }
    }
    const html = e ? fiche(e.o, t, quand !== null ? (id) => la(e.o, id) : null) : ""; $("#v3FicheTexte").innerHTML = html; $("#v3Fiche").hidden = !html;
    if (html) { // un cadre clair au sol, le temps de lire
      const p = e.o, bac = !!(p.bac || p.rond), y = p.cols ? (bac ? Math.max(0.15, Math.min(0.8, (p.prof || 35) / 100)) + (p.pieds ? 0.6 : 0) : 0.14) + 0.02 : 0.05, b = 0.03, m = new T.MeshBasicMaterial({ color: "#ffe27a" }); jeter.push(m);
      repere = new T.Group(); repere.position.set(cadre.x, y, cadre.z); repere.rotation.y = -cadre.r;
      for (const [x, z, l, w] of [[0, -cadre.W / 2, cadre.L + b, b], [0, cadre.W / 2, cadre.L + b, b], [-cadre.L / 2, 0, b, cadre.W], [cadre.L / 2, 0, b, cadre.W]]) { const me = new T.Mesh(F.cube, m); me.position.set(x, 0, z); me.scale.set(l, 0.02, w); me.raycast = () => {}; repere.add(me); }
      racine.add(repere);
    }
    if (vue) vue.sale();
  }
  $("#v3FicheFermer").addEventListener("click", () => montrer(null));

  // Fabrique le jardin.
  const hauteurs = () => { if (scene && racine) R3.carteHauteurs(scene, P3.boite, { uniforms: { uPl: U.uPl }, tete: PIEDS, corps: POUSSER }); };
  function batir() {
    const S = etat(); jour = window.DEMO3D && !DEMO3D.jour ? null : aujourdhui(); // la démo du site reste en pleine saison
    racine = new T.Group(); scene.add(racine);
    const P = (S.planches || []).filter((p) => p && p.cols);
    const places = P.map((p) => (S.terrain && Number.isFinite(p.x) && Number.isFinite(p.y) ? [p.x / 100, p.y / 100, -((p.rot || 0) * Math.PI) / 180] : P3.rangees.get(p)));
    const objets = S.terrain ? (S.objets || []).filter((o) => o && Number.isFinite(o.x) && Number.isFinite(o.y)) : [];
    const gazon = mat("#ffffff", { map: tex("herbe", 0.42), relief: 3, rug: 1 }); herbeM = [gazon];
    const socle = objet(dalle(P3.bord, 0.45), [gazon, mat("#ffffff", { map: tex("terre", 0.9), relief: 5, rug: 1 })], 0, 0, 0, 0, false); socle.castShadow = false;
    lits = []; P.forEach((p, i) => { if (!places[i]) return; const [x, z, ry] = places[i]; courant = p; lits.push({ o: p, x, z, L: p.cols * CASE, W: p.rows * CASE, r: -ry }); planche(p, x, z, ry); });
    const ordre = (o) => ({ revetement: 0, terrasse: 1, allee: 2 }[o.type] ?? 9);
    objets.sort((a, b) => ordre(a) - ordre(b)).forEach(element); courant = null;
    herbes(S); const pl = R3.plaine(P3.boite[0] / 2 + P3.boite[2] / 2, P3.boite[1] / 2 + P3.boite[3] / 2); if (pl) { racine.add(pl); herbeM.push(pl.material); }
    fusionner(); ecrire(); racine.traverse((x) => { for (const m of [].concat(x.material || [])) R3.brancher(m); }); hauteurs(); direJour();
  }

  // Le gazon : des milliers de touffes, un seul objet pour la carte graphique.
  function herbes(S) {
    const r = hasard(21), [x1, z1, x2, z2] = P3.boite, petit = innerWidth < 820, max = petit ? 14000 : 30000, n = Math.min(max, Math.round((x2 - x1) * (z2 - z1) * 170)), dedans = polyDedans(P3.bord), occupe = S.terrain ? emprises(S).filter((e) => e.o.type !== "serre") : lits;
    const pos = [], col = []; // une touffe : cinq brins pliés, sombres au pied
    for (let b = 0; b < 5; b++) { const a = b * 1.26 + r(), c = Math.cos(a), s = Math.sin(a), h = 0.7 + r() * 0.5, e = 0.12, p = 0.25 + r() * 0.5, ox = c * 0.18, oz = s * 0.18; pos.push(ox - s * e, 0, oz + c * e, ox + s * e, 0, oz - c * e, ox + c * p, h, oz + s * p); col.push(0.55, 0.55, 0.55, 0.55, 0.55, 0.55, 1.12, 1.12, 1); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new T.Float32BufferAttribute(col, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); jeter.push(g);
    const m = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 1, envMapIntensity: 0.35 }); m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", T.ShaderChunk.normal_fragment_begin.replace("gl_FrontFacing ? 1.0 : - 1.0", "1.0"));
      Object.assign(s.uniforms, U); givrer(s);
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\n" + SOUFFLE).replace("#include <begin_vertex>", `#include <begin_vertex>
        vec2 ou = instanceMatrix[3].xz; float he = max(0.0, position.y); vec2 di = vec2(dot(uDir, normalize(instanceMatrix[0].xz)), dot(uDir, normalize(instanceMatrix[2].xz)));
        transformed.xz += di * he * he * min(0.9, uForce * 3.5) * (rafale(ou) + 0.4 * sin(uT * 3.0 + ou.x * 7.0 + ou.y * 5.0)); vGivre = 0.3 + 0.6 * he;`); }; jeter.push(m); herbeM.push(m);
    const I = new T.InstancedMesh(g, m, n), M = m4(), c = new T.Color(), v = new T.Vector3(), e = new T.Vector3(); let k = 0;
    for (let i = 0; i < n; i++) {
      const x = x1 + r() * (x2 - x1), z = z1 + r() * (z2 - z1); if (!dedans(x, z) || occupe.some((o) => sur(o, x, z, 0.03))) continue;
      const h = 0.035 + r() * r() * 0.055, l = 0.05 + r() * 0.03; M.compose(v.set(x, 0, z), q().setFromAxisAngle(e.set(0, 1, 0), r() * 6.28), new T.Vector3(l, h, l)); I.setMatrixAt(k, M);
      I.setColorAt(k++, c.setHSL(0.235 + r() * 0.04, 0.5 + r() * 0.12, 0.15 + r() * 0.07));
      if (r() < 0.006) { planter(M, paquerette); montre = FLEUR; const f = ["#f4f1e6", "#e8c93c", "#f4f1e6"][(r() * 3) | 0]; for (let b = 0; b < 5; b++) poser(F.petite, f, x + Math.cos(b * 1.26) * 0.013, h + 0.02, z + Math.sin(b * 1.26) * 0.013, 0.016, 0.006, 0.016); poser(F.petite, "#d9a82a", x, h + 0.022, z, 0.012, 0.01, 0.012); pied = 0; montre = TOUT; } // une pâquerette de temps en temps
    }
    I.count = k; I.receiveShadow = true; I.frustumCulled = false; I.raycast = () => {}; racine.add(I); jeter.push(I);
    if (!R3.image("herbe")) return;
    // La prairie juste autour du terrain : des herbes plus hautes, de plus en plus rares en s'éloignant.
    const nh = petit ? 5000 : 20000, H = new T.InstancedMesh(g, m, nh), etal = 7; k = 0;
    for (let i = 0; i < nh * 3 && k < nh; i++) {
      const x = x1 - etal + r() * (x2 - x1 + 2 * etal), z = z1 - etal + r() * (z2 - z1 + 2 * etal); if (dedans(x, z)) continue;
      const d = Math.hypot(Math.max(0, x1 - x, x - x2), Math.max(0, z1 - z, z - z2)); if (r() < d / etal || occupe.some((o) => sur(o, x, z, 0.05))) continue;
      const tf = 0.5 + 0.5 * Math.sin(x * 1.7 + Math.sin(z * 1.1) * 2) * Math.sin(z * 1.3 + x * 0.4), h = (0.09 + r() * r() * 0.2) * (0.5 + tf), l = 0.09 + r() * 0.06; M.compose(v.set(x, -0.02, z), q().setFromAxisAngle(e.set(0, 1, 0), r() * 6.28), new T.Vector3(l, h, l)); H.setMatrixAt(k, M); H.setColorAt(k++, c.setHSL(0.2 + r() * 0.05, 0.42 + r() * 0.16, 0.18 + r() * 0.1));
    }
    H.count = k; H.userData.prairie = true; H.receiveShadow = true; H.frustumCulled = false; H.raycast = () => {}; racine.add(H); jeter.push(H);
  }
  function polyDedans(pts) { return (x, z) => { let d = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, zi] = pts[i], [xj, zj] = pts[j]; if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) d = !d; } return d; }; }

  function construire(S) {
    R3.demarrer(T); formes();
    rendu = new T.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: false });
    rendu.setPixelRatio(Math.min(innerWidth < 820 ? 1.75 : 2, devicePixelRatio || 1)); rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFSoftShadowMap; rendu.outputColorSpace = T.SRGBColorSpace;
    rendu.toneMapping = T.ACESFilmicToneMapping; rendu.toneMappingExposure = R3.image("herbe") ? 1.22 : 1;
    scene = new T.Scene(); R3.avec(rendu, U.uGel); R3.uSol.value = new T.Vector3(0, 1, 0);

    // Sans terrain dessiné, les planches sont rangées côte à côte.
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
    P3 = { rangees, bord, boite: [x1, z1, x2, z2], taille };

    // Lumière de fin d'après-midi : ciel bleuté, soleil chaud, ombres douces
    const hemi = new T.HemisphereLight("#dcebff", "#6a7048", 0.55); scene.add(hemi);
    const soleil = new T.DirectionalLight("#ffe6c2", 3.2), d = taille * 0.8;
    soleil.position.set(cx - taille * 0.6, taille * 1.1, cz + taille * 0.8); soleil.target.position.set(cx, 0, cz); scene.add(soleil, soleil.target);
    soleil.castShadow = true; Object.assign(soleil.shadow.camera, { left: -d, right: d, top: d, bottom: -d, near: 0.5, far: taille * 4 }); soleil.shadow.mapSize.set(innerWidth < 820 ? 2048 : 4096, innerWidth < 820 ? 2048 : 4096); soleil.shadow.bias = -0.0005; soleil.shadow.normalBias = 0.02; soleil.shadow.radius = 3;

    lumieres = { soleil, haut: hemi, cx, cz, taille }; batir(); installer();
    cam = new T.PerspectiveCamera(40, 1, 0.1, R3.image("herbe") ? 4000 : taille * 10); affine = R3.affiner(); if (window.DEMO3D) DEMO3D.fini = () => pleine && (!affine.possible || affine.fini());
    vue = controles({ cx, cz, lx: x2 - x1, lz: z2 - z1, taille });
    const taillage = () => { const w = toile.clientWidth, h = toile.clientHeight; if (!w || !h) return; rendu.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 50 : 40; cam.updateProjectionMatrix(); vue.cadrer(); vue.sale(); };
    // Deux nettetés : la courante, qui s'adapte à l'appareil, et la pleine, pour une image arrêtée ou une photo (au moins deux points par pixel d'écran, 12 millions au plus).
    let courante = rendu.getPixelRatio(), pleine = false, geste3 = false, vive = courante; // vive : la netteté tant que les doigts bougent, baissée seulement si l'appareil ne suit pas
    net = (max) => { const w = toile.clientWidth, h = toile.clientHeight; pleine = max; const fin = affine && affine.possible, v = max ? Math.max(courante, Math.min(fin ? 2.5 : 3, Math.max(fin ? 1.5 : 2, devicePixelRatio || 1), Math.sqrt((fin ? 6e6 : 12e6) / Math.max(1, w * h)))) : geste3 ? Math.min(vive, courante) : courante; if (Math.abs(rendu.getPixelRatio() - v) > 0.01) rendu.setPixelRatio(v); eauT.value = (h * v) / Math.tan((cam.fov * Math.PI) / 360); };
    taillage(); net(false); if (window.DEMO3D) { DEMO3D.viser = vue.viser; if (DEMO3D.depart) vue.viser(DEMO3D.depart); } const ro = new ResizeObserver(taillage); ro.observe(toile); jeter.push({ dispose: () => ro.disconnect() });
    rendu.shadowMap.autoUpdate = false; rendu.shadowMap.needsUpdate = true; // les ombres se calculent une seule fois (celles des poules les suivent à part)
    /* Le jardin bouge tout seul, 30 images par seconde au plus ; sous le doigt, autant d'images que l'appareil sait en faire.
       S'il peine, on baisse un peu la netteté, puis la cadence du vent : le toucher passe toujours en premier. */
    let avant = 0, dernier = 0, cadence = 31, lentes = 0, suivies = 0, bouge = 0;
    /* Tant que les doigts bougent, on vise 45 images par seconde au moins : si l'appareil n'y arrive pas, l'image est dessinée moins fine le temps du geste, puis nette aussitôt après.
       Si baisser n'arrange rien (écran limité à 30 images par seconde), on n'y touche plus. */
    let der = 0, durees = [], essai = null, inutile = false, repos = 0;
    const fluide = (t, geste) => {
      if (geste) repos = t; const actif = geste || (geste3 && t - repos < 180);
      if (actif !== geste3) { geste3 = actif; der = 0; durees = []; if (!pleine && vive < courante) { net(false); if (!actif) { der = 0; return true; } } }
      if (!geste) { der = 0; return false; } if (der) durees.push(t - der); der = t; if (durees.length < 10 || inutile) return;
      const m = durees.sort((a, b) => a - b)[5]; durees = []; if (m < 23) { essai = null; return; }
      if (essai && m > essai.m * 0.9) { if (essai.n > 1) { inutile = true; vive = essai.de; net(false); return; } essai.n++; } else essai = { m, n: 1, de: essai ? essai.de : Math.min(vive, courante) };
      if (vive > 0.8) { vive = Math.max(0.8, Math.min(vive, courante) * 0.78); if (!pleine) net(false); }
    };
    const tour = (t) => {
      boucle = requestAnimationFrame(tour); const suivi = vue.maj(), main = fluide(t, vue.bouge()) || suivi, film = annee && annee.joue, vit = (!fige || film) && t - dernier >= cadence; if (main) bouge = t;
      if (!main && !vit) { avant = t; if (fige && !film && !vue.tenu() && t - bouge > 120) { if (!pleine) { net(true); rendu.render(scene, cam); if (affine.possible) affine.recommencer(scene, cam); } else if (affine.possible && !affine.fini()) { for (let k = 0; k < 3; k++) affine.pas(scene, cam, lumieres, vue.foyer()); affine.montrer(); } } return; } // figé et immobile : une image en pleine netteté
      if (pleine) { net(false); avant = 0; rendu.shadowMap.needsUpdate = true; }
      if (vit) { const dt = Math.min(0.1, (t - dernier) / 1000); dernier = t; if (!fige) { const c = lire(annee ? null : temps), a = abriter(c); U.uT.value = (U.uT.value + dt) % 3600; for (const b of bandes) b.avancer(dt, a, c.t >= 30); } if (film) defiler(dt); }
      if (avant) { suivies++; if (t - avant > 45) lentes++; if (suivies === 40) { if (lentes > 24) { if (courante > 1) { courante = Math.max(1, courante - 0.35); net(false); } else { R3.alleger(); cadence = Math.min(110, cadence + 25); } } suivies = lentes = 0; } } // un écran à 30 images par seconde (économie d'énergie) n'est pas « lent »
      avant = t; rendu.render(scene, cam);
    };
    boucle = requestAnimationFrame(tour);
    if (window.DEMO3D && DEMO3D.film) { // le film commande tout : le moment de l'année, le temps qu'il fait, la caméra
      cancelAnimationFrame(boucle); ouvrirAnnee(); if (annee) annee.joue = true; const v = new T.Vector3(); let regler = null, pluie = false;
      DEMO3D.film({ T, scene, racine, nettete: (r) => rendu.setPixelRatio(r), ciels(l) { regler = tempsContinu(l); }, meteo(a, b, k) { pluie = regler(a, b, k); }, attendre() { const g = rendu.getContext(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); },
        image(dt, c, t) { if (t != null) allerA(t); U.uT.value = (U.uT.value + dt) % 3600; for (const b of bandes) b.avancer(dt, pluie, false); if (c.dec) cam.setViewOffset(540, 960, 0, -960 * c.dec, 540, 960); else cam.clearViewOffset(); vue.viser(c); vue.maj(); rendu.render(scene, cam); return toile; },
        ou(x, y, z) { v.set(x, y, z).project(cam); return [(v.x + 1) / 2, (1 - v.y) / 2, v.z < 1]; } });
    }
  }

  /* ---------- Se déplacer, zoomer, tourner ----------
     Comme un objet qu'on tient : un doigt (ou la souris) le fait tourner et l'incline ; deux doigts zooment, le déplacent (le point pincé reste sous les doigts) et le font pivoter.
     Toucher un élément dit ce que c'est (montrer), toucher deux fois zoome. Boutons : un appui avance d'un cran, un appui long continue. Clic droit ou Maj : la souris fait glisser le jardin. */
  function controles({ cx, cz, lx, lz, taille }) {
    const cible = new T.Vector3(cx, 0.3, cz), but = { az: 0.4, el: 0.9, dist: taille, x: cx, z: cz };
    let az = but.az, el = but.el, dist = but.dist, touche = false, sale = true, elan = null, dernierTap = null;
    const doigts = new Map(); let geste = null;
    // Sur le site de présentation (demo3d.js, « cadre ») : le jardin tourne doucement jusqu'au premier geste, un doigt le fait tourner, la molette fait défiler la page.
    const cadre = !!(window.DEMO3D && DEMO3D.cadre); let balade = cadre && !matchMedia("(prefers-reduced-motion: reduce)").matches ? performance.now() : 0;
    let loin = taille * 3; // on peut toujours reculer un peu plus loin que « Tout voir »
    const EL = [0.03, 1.5], borneD = (d) => Math.max(1, Math.min(loin, d));
    // Plus la vue s'approche de l'horizontale, plus on regarde haut : au ras du sol, on est à hauteur d'yeux (1,6 m).
    const yeux = () => 0.3 + 1.3 * Math.max(0, 1 - el / 0.6);
    const borneC = () => { cible.x = Math.max(cx - lx / 2 - 3, Math.min(cx + lx / 2 + 3, cible.x)); cible.z = Math.max(cz - lz / 2 - 3, Math.min(cz + lz / 2 + 3, cible.z)); };
    // Le panneau des mois cache le bas de l'image : le jardin se centre au-dessus.
    const cache = () => (annee ? ($("#v3Annee").offsetHeight + 8) / Math.max(1, toile.clientHeight) : 0);
    const decaler = () => { const w = toile.clientWidth, h = toile.clientHeight, c = cache(); if (c > 0 && c < 0.6) cam.setViewOffset(w, h, 0, (c * h) / 2, w, h); else cam.clearViewOffset(); sale = true; };
    const placer = () => { cible.y = yeux(); cam.position.set(cible.x + dist * Math.cos(el) * Math.sin(az), cible.y + dist * Math.sin(el), cible.z + dist * Math.cos(el) * Math.cos(az)); cam.lookAt(cible); cam.updateMatrixWorld(); };
    const fixe = () => { Object.assign(but, { az, el, dist, x: cible.x, z: cible.z }); sale = true; };
    const ensemble = (a, e) => { // la plus petite distance où tout le jardin tient à l'écran
      const coins = []; for (const x of [cx - lx / 2, cx + lx / 2]) for (const z of [cz - lz / 2, cz + lz / 2]) for (const y of [0, 2.5]) coins.push(new T.Vector3(x, y, z));
      decaler(); const c = cache(), bas0 = c ? -0.94 + c * 2 : -0.8;
      const tient = (d) => { cam.position.set(cx + d * Math.cos(e) * Math.sin(a), 0.3 + d * Math.sin(e), cz + d * Math.cos(e) * Math.cos(a)); cam.lookAt(cx, 0.3, cz); cam.updateMatrixWorld(); return coins.every((c) => { const v = c.clone().project(cam); return Math.abs(v.x) < 0.92 && v.y < 0.8 && v.y > bas0 && v.z < 1; }); };
      let lo = 2, hi = taille * 7; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (tient(m)) hi = m; else lo = m; } return hi;
    };
    const cadrer = (force) => { if (touche && !force) return; Object.assign(but, { az: 0.4, el: 0.9, x: cx, z: cz }); but.dist = ensemble(but.az, but.el); loin = Math.max(taille * 3, but.dist * 1.5); if (!touche) { az = but.az; el = but.el; dist = but.dist; cible.x = cx; cible.z = cz; } sale = true; };
    const rayon = new T.Raycaster(), ndc = (px, py) => { const r = toile.getBoundingClientRect(); return new T.Vector2(((px - r.left) / r.width) * 2 - 1, -((py - r.top) / r.height) * 2 + 1); };
    const sol = (px, py, h = 0) => { rayon.setFromCamera(ndc(px, py), cam); const v = rayon.ray.direction; if (v.y > -0.03) return null; const t = (h - rayon.ray.origin.y) / v.y; return rayon.ray.origin.clone().addScaledVector(v, t); };
    // Un point du sol qu'on peut tenir sous le doigt. Vers l'horizon il serait à des dizaines de mètres : la vue ferait des bonds.
    const prise = (px, py) => { const P = sol(px, py); return P && rayon.ray.direction.y < -0.25 ? P : null; };
    // Garde le point du sol `A` sous le doigt (px, py) : c'est ce qui donne l'impression de tenir le jardin.
    const tenir = (A, px, py) => {
      placer(); const P = A && prise(px, py); if (A && !P && geste) geste.A = null;
      if (P) { cible.x += A.x - P.x; cible.z += A.z - P.z; }
      else if (geste && geste.lx != null) { const dx = px - geste.lx, dy = py - geste.ly, k = (Math.max(dist, 3) * 1.4) / Math.max(320, toile.clientHeight), cA = Math.cos(az), sA = Math.sin(az); cible.x -= (dx * cA + dy * sA) * k; cible.z -= (-dx * sA + dy * cA) * k; } // pas de sol sous le doigt : glisser = avancer, reculer, se décaler
      if (geste) { geste.lx = px; geste.ly = py; }
      borneC(); placer();
    };
    let avantMaj = 0, appui = null; const borneE = (e) => Math.max(EL[0], Math.min(EL[1], e));
    const maj = () => {
      const t = performance.now(), ecoule = Math.min(100, t - avantMaj); avantMaj = t; suivre();
      if (appui && performance.now() - appui.t > 280) { appui.long = true; const d = ecoule / 1000; if (appui.z) but.dist = borneD(but.dist * Math.exp(appui.z * d)); else but.az += appui.r * d; } // bouton gardé enfoncé
      if (balade) { but.az += Math.min(60, t - balade) * 0.00009; balade = t; }
      if (elan) { // le doigt levé, le jardin finit sa course : il glisse, tourne ou zoome encore un peu
        const dt = Math.min(40, t - elan.t), f = Math.pow(0.9945, dt); elan.t = t; cible.x += elan.vx * dt; cible.z += elan.vz * dt; az += elan.va * dt; el = borneE(el + elan.ve * dt); dist = borneD(dist * Math.exp(elan.vd * dt));
        if (elan.A) tenir(elan.A, elan.px, elan.py); else borneC(); for (const k of ["vx", "vz", "va", "ve", "vd"]) elan[k] *= f;
        if (Math.hypot(elan.vx, elan.vz) < 0.00005 * dist / 10 && Math.abs(elan.va) < 0.00004 && Math.abs(elan.ve) < 0.00004 && Math.abs(elan.vd) < 0.00004) elan = null; fixe();
      }
      const lisse = 1 - Math.exp(-ecoule / 75), avant = az + el + dist + cible.x + cible.z; // même vitesse quel que soit le nombre d'images par seconde
      az += (but.az - az) * lisse; el += (but.el - el) * lisse; dist += (but.dist - dist) * lisse; cible.x += (but.x - cible.x) * lisse; cible.z += (but.z - cible.z) * lisse;
      if (Math.abs(az + el + dist + cible.x + cible.z - avant) < 1e-5 && !sale) return false;
      placer(); sale = false; return true;
    };
    const centre = () => { const l = [...doigts.values()]; if (l.length === 1) return { x: l[0].x, y: l[0].y, d: 0 }; const [a, b] = l; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) }; };
    const commencer = (e, suite) => {
      const c = centre(), n = doigts.size, souris = e && e.pointerType === "mouse";
      const commun = { lx: c.x, ly: c.y, x0: c.x, y0: c.y, reste: !!suite && n === 1, traces: [] };
      if (n === 1 && !(souris && (e.button === 2 || e.shiftKey))) return (geste = { mode: "tourner", ...commun });
      geste = { mode: n === 2 ? "pince" : "carte", A: prise(c.x, c.y), tourne: false, ang0: angle(), az0: az, d0: c.d, dist0: dist, ...commun };
    };
    const angle = () => { const [a, b] = doigts.values(); return b ? Math.atan2(b.y - a.y, b.x - a.x) : 0; };
    const JEU = 9; // un doigt qui se pose tremble de quelques pixels : en deçà, c'est un toucher et rien ne bouge
    /* Combien de doigts touchent vraiment l'écran, d'après l'appareil. « isPrimary » ne suffit pas : un doigt relevé puis reposé pendant un zoom peut être compté comme le premier, et l'autre serait oublié. */
    let poses = 0, bord = null, finPince = -1e4; // bord : le doigt posé en premier sur un bouton
    const tient = (id) => { try { toile.setPointerCapture(id); } catch (x) { void x; } };
    const bas = (e) => { e.preventDefault(); if (e.pointerType === "touch" ? !poses : e.isPrimary) doigts.clear(); /* un doigt dont on aurait raté la levée */ if (bord && !doigts.size && e.pointerType === "touch") { doigts.set(bord.id, { x: bord.x, y: bord.y }); tient(bord.id); } bord = null; appui = null; dlg.classList.add("v3-vu"); touche = true; balade = 0; elan = null; tient(e.pointerId); toile.style.cursor = "grabbing"; doigts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (doigts.size > 2) return; aSuivre = null; commencer(e, doigts.size === 2); };
    // Un des deux doigts tombe souvent sur un bouton, la réglette ou la barre des saisons : tant que l'autre tient le jardin, il compte comme un doigt sur le jardin.
    const basBord = (e) => { if (e.target === toile || e.pointerType !== "touch") return; if (doigts.size === 1 && poses) { e.stopPropagation(); bas(e); } else if (!doigts.size && e.target.closest(".v3-boutons")) bord = { id: e.pointerId, x: e.clientX, y: e.clientY }; };
    const suitBord = (e) => { if (bord && bord.id === e.pointerId) { if (e.type === "pointermove") { bord.x = e.clientX; bord.y = e.clientY; } else bord = null; } };
    const compte = (e) => {
      poses = e.touches.length; if (e.type === "touchstart") { if (e.target !== toile && doigts.size > 1 && e.cancelable) e.preventDefault(); } // ce doigt-là n'appuie pas sur le bouton
      if (!poses) bord = null; if (doigts.size > poses) { for (const id of [...doigts.keys()].slice(0, doigts.size - poses)) doigts.delete(id); if (doigts.size) commencer(null, true); else { geste = null; aSuivre = null; } } // un doigt dont la levée n'est jamais arrivée
    };
    const pasClic = (e) => { if (e.detail && e.timeStamp - finPince < 400) { e.stopPropagation(); e.preventDefault(); } }; // fin d'un geste à deux doigts : aucun bouton ne se déclenche
    // Les doigts ne font que noter où ils sont : la vue les suit une fois par image, au moment de la dessiner. Un téléphone chargé ne prend donc jamais de retard sur eux.
    let aSuivre = null;
    const bouge = (e) => { if (!doigts.has(e.pointerId) || !geste) return; doigts.set(e.pointerId, { x: e.clientX, y: e.clientY }); aSuivre = e.pointerType; };
    const suivre = () => {
      const genre = aSuivre, g = geste; aSuivre = null; if (!genre || !g) return; const c = centre();
      const jeu = genre === "mouse" ? 5 : g.reste ? 26 : JEU; // après un zoom, le doigt qui se lève en dernier ne fait pas tourner le jardin
      if (!g.bouge && Math.hypot(c.x - g.x0, c.y - g.y0) > jeu) { g.bouge = true; dernierTap = null; if (g.mode !== "pince") { elan = null; g.lx = c.x; g.ly = c.y; if (g.mode === "carte") g.A = prise(c.x, c.y); } } // le mouvement part d'ici, sans à-coup
      if (g.mode !== "pince" && !g.bouge) return;
      if (g.mode === "tourner") { az -= (c.x - g.lx) * 0.0075; el = borneE(el + (c.y - g.ly) * 0.005); g.lx = c.x; g.ly = c.y; } // d'un bord à l'autre d'un téléphone : un demi-tour
      else {
        if (g.mode === "pince") {
          // Les doigts pivotent : le jardin pivote avec eux, à partir d'une dizaine de degrés (davantage si on zoome), et part de là : jamais de saut.
          const a = rond(angle() - g.ang0);
          if (!g.tourne && Math.abs(a) > 0.14 && Math.abs(a) * c.d > Math.abs(c.d - g.d0) * 0.6) { g.tourne = true; g.ang0 = angle(); g.az0 = az; }
          else if (g.tourne) az = g.az0 + a;
          if (g.d0 && c.d) { const v = g.dist0 * Math.pow(g.d0 / c.d, 1.3); dist = borneD(v); if (dist !== v) { g.dist0 = dist; g.d0 = c.d; } } // un peu plus vite que les doigts ; en butée, on repart aussitôt dans l'autre sens
        }
        tenir(g.A, c.x, c.y);
      }
      fixe(); g.traces.push([performance.now(), cible.x, cible.z, az, Math.log(dist), el]); if (g.traces.length > 6) g.traces.shift();
    };
    const rond = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
    const lancer = (g) => { // la vitesse des derniers instants
      if (g.traces.length < 3) return; const A = g.traces[0], B = g.traces[g.traces.length - 1], dt = B[0] - A[0]; if (dt <= 0 || performance.now() - B[0] > 110) return; const v = (i, m) => Math.max(-m, Math.min(m, (B[i] - A[i]) / dt));
      elan = { vx: 0, vz: 0, va: 0, ve: 0, vd: 0, t: performance.now() };
      if (g.mode === "pince") Object.assign(elan, { va: g.tourne ? v(3, 0.004) : 0, vd: v(4, 0.004), A: g.A, px: g.lx, py: g.ly }); else if (g.mode === "tourner") Object.assign(elan, { va: v(3, 0.005), ve: v(5, 0.003) }); else Object.assign(elan, { vx: v(1, 1), vz: v(2, 1) });
    };
    const haut = (e) => {
      if (!doigts.has(e.pointerId)) return; suivre(); doigts.delete(e.pointerId); const g = geste; toile.style.cursor = ""; if (g && g.mode === "pince") finPince = e.timeStamp;
      if (doigts.size) { if (g && g.mode === "pince") lancer(g); if (doigts.size < 3) commencer(null, true); return; } // il reste un doigt : il le fait tourner dès qu'il glisse vraiment
      geste = null; if (!g) return;
      if (g.mode !== "pince" && g.bouge && e.type !== "pointercancel") lancer(g);
      if (e.type !== "pointercancel" && !g.bouge && !g.reste && g.mode === "tourner") { // un toucher
        const t = e.timeStamp; // l'heure du doigt, pas celle où l'appareil a fini de dessiner : le double toucher marche même s'il est chargé
        if (dernierTap && t - dernierTap.t < 320 && Math.hypot(g.x0 - dernierTap.x, g.y0 - dernierTap.y) < 24) { dernierTap = null; zoomVers(0.55, g.x0, g.y0); return; }
        dernierTap = { t, x: g.x0, y: g.y0 }; rayon.setFromCamera(ndc(g.x0, g.y0), cam); const h = rayon.intersectObject(racine, true)[0]; montrer(h ? { point: h.point, o: h.object.userData.o, px: toile.clientHeight / (2 * Math.tan((cam.fov * Math.PI) / 360) * h.distance) } : null);
      }
    };
    function zoomVers(f, px, py) { const A = px == null ? null : prise(px, py); touche = true; dist = borneD(dist * f); if (A) tenir(A, px, py); fixe(); }
    const molette = (e) => { if (cadre && !e.ctrlKey) return; e.preventDefault(); elan = null; zoomVers(Math.exp(e.deltaY * 0.0015), e.clientX, e.clientY); };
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
    const autour = [["pointerdown", basBord], ["pointermove", suitBord], ["pointerup", suitBord], ["pointercancel", suitBord], ["click", pasClic], ...["touchstart", "touchend", "touchcancel"].map((t) => [t, compte])].map(([t, f]) => [t, f, { capture: true, passive: false }]);
    autour.forEach(([t, f, o]) => dlg.addEventListener(t, f, o));
    // Au clavier : flèches pour se déplacer, + et − pour zoomer, espace pour figer.
    const touches = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector("#lieuDlg").open || (e.target.tagName === "INPUT" && /^(Arrow| )/.test(e.key)) || (e.target.tagName === "BUTTON" && e.key === " ")) return; // le curseur et les boutons gardent leurs touches
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], p = but.dist * 0.08;
      if (d) { touche = true; elan = null; but.x = Math.max(cx - lx / 2 - 3, Math.min(cx + lx / 2 + 3, but.x + (d[0] * Math.cos(but.az) + d[1] * Math.sin(but.az)) * p)); but.z = Math.max(cz - lz / 2 - 3, Math.min(cz + lz / 2 + 3, but.z + (-d[0] * Math.sin(but.az) + d[1] * Math.cos(but.az)) * p)); sale = true; }
      else if (e.key === "+" || e.key === "=") boutons.v3Plus(); else if (e.key === "-") boutons.v3Moins(); else if (e.key === " ") $("#v3Figer").click(); else return; e.preventDefault();
    };
    dlg.addEventListener("keydown", touches);
    const pasZoom = (e) => e.preventDefault(); dlg.addEventListener("gesturestart", pasZoom); // Safari : pas de zoom de la page
    const clics = Object.entries(boutons).flatMap(([id, f]) => {
      const b = $("#" + id), tient = { v3Gauche: { r: 1.5 }, v3Droite: { r: -1.5 }, v3Plus: { z: -1.4 }, v3Moins: { z: 1.4 } }[id]; let long = false;
      const g = (e) => { if (long && e.detail) { long = false; return; } long = false; touche = true; balade = 0; elan = null; f(); sale = true; }; // le clic qui suit un appui long ne compte pas
      const debut = () => { long = false; if (tient) { touche = true; balade = 0; elan = null; appui = { ...tient, t: performance.now() }; } }, arret = () => { if (appui) long = !!appui.long; appui = null; };
      return [["click", g], ["pointerdown", debut], ["pointerup", arret], ["pointercancel", arret], ["pointerleave", arret], ["contextmenu", rien]].map(([t, h]) => { b.addEventListener(t, h); return [b, t, h]; });
    });
    return { foyer: () => dist, viser: (o) => { touche = true; elan = null; az = o.az; el = o.el; dist = o.dist; cible.x = o.x; cible.z = o.z; fixe(); placer(); }, decaler: () => { decaler(); cadrer(); }, maj: () => { const r = maj(); if (r) versCurseur(); return r; }, cadrer, tenu: () => doigts.size > 0, bouge: () => !!elan || !!(appui && appui.long) || (doigts.size > 0 && !!geste && (geste.bouge || geste.mode === "pince")), sale: () => { sale = true; }, fin: () => { dlg.removeEventListener("keydown", touches); curseur.removeEventListener("input", surCurseur); ecoute.forEach(([t, f]) => toile.removeEventListener(t, f)); autour.forEach(([t, f, o]) => dlg.removeEventListener(t, f, o)); dlg.removeEventListener("gesturestart", pasZoom); clics.forEach(([b, t, h]) => b.removeEventListener(t, h)); } };
  }
}
