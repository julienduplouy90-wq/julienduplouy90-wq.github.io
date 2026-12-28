"use strict";
/* Page de simulation, pour filmer des vidéos courtes : une adresse au hasard, la vraie appli y crée un potager, et l'année défile en 3D.
   Page à part (simulation/preparer.mjs la fabrique), jamais dans l'appli en ligne. Aucun compte, rien n'est lu ni gardé sur l'appareil, rien n'est envoyé.
   L'adresse exacte n'est jamais montrée : seulement la commune. Les kilos et les euros sont ceux que calcule l'appli.
   Déroulé : l'accroche (la photo se soulève, le potager pousse dessus en trois secondes), l'adresse, ce que l'appli reconnaît, le potager qui se crée, l'année et les raisons de s'en servir.
   Sources : photos, hauteurs, parcelles et bâtiments IGN ; communes geo.api.gouv.fr ; météo moyenne Météo-France (climat.js). */
(() => {
  const memoire = () => { const m = new Map(); return { getItem: (k) => (m.has(String(k)) ? m.get(String(k)) : null), setItem: (k, v) => { m.set(String(k), String(v)); }, removeItem: (k) => { m.delete(String(k)); }, clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } }; };
  for (const k of ["localStorage", "sessionStorage"]) Object.defineProperty(window, k, { value: memoire(), configurable: true });
  const vraiFetch = window.fetch.bind(window); window.fetch = (u, o) => (o && o.method && o.method !== "GET" ? Promise.reject(new Error("simulation : rien n'est envoyé")) : vraiFetch(u, o));
  localStorage.setItem("planif-potager-email", "1");
  // Les fenêtres de l'appli (accueil…) ne s'ouvrent pas : même cachées, elles bloqueraient les boutons du film. Seule la 3D s'ouvre, derrière.
  HTMLDialogElement.prototype.showModal = function () { if (this.id === "vue3dDlg") this.show(); };
  let A = null, V3 = null, v3Pret = null; window.SIMU = { appli: (a) => { A = a; } }; window.DEMO3D = { film: (api) => { V3 = api; v3Pret && v3Pret(); } };

  const W = 1080, H = 1920, $ = (q) => document.querySelector(q), dodo = (ms) => new Promise((r) => setTimeout(r, ms));
  const MOIS = "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split(" "), REGIONS = { "Toute la France": null, "Auvergne-Rhône-Alpes": "01 03 07 26 38 42 43 63 69 73 74", "Bourgogne-Franche-Comté": "21 25 39 58 70 71 89 90", "Bretagne": "22 29 35 56", "Centre-Val de Loire": "18 28 36 37 41 45", "Grand Est": "08 10 51 52 54 55 57 67 68 88", "Hauts-de-France": "02 59 60 62 80", "Île-de-France": "77 78 91 95", "Normandie": "14 27 50 61 76", "Nouvelle-Aquitaine": "16 17 19 23 24 33 40 47 64 79 86 87", "Occitanie": "09 11 12 30 31 32 34 46 48 65 66 81 82", "Pays de la Loire": "44 49 53 72 85", "Provence-Alpes-Côte d'Azur": "04 06 13 83 84" };
  const TOUS = Object.values(REGIONS).filter(Boolean).join(" ").split(" "), au = (l) => l[Math.floor(Math.random() * l.length)], entre = (a, b) => a + Math.random() * (b - a), borne = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), doux = (x) => { x = borne(x); return x * x * (3 - 2 * x); }, mil = (n) => Math.round(n).toLocaleString("fr-FR");
  const LEGUMES = ["tomate", "courgette", "haricot", "carotte", "laitue", "radis", "oignon", "poireau", "betterave", "chou", "pdt", "fraisier", "courge", "concombre", "aubergine", "poivron", "pois", "epinard", "blette", "ail", "mais", "basilic", "melon", "navet", "brocoli", "feve"];

  /* ---------- La page ---------- */
  function page() {
    const d = document.createElement("div"); d.id = "simu";
    d.innerHTML = `<canvas id="film" width="${W}" height="${H}"></canvas><div id="simuMenu"><h1>Un potager, n'importe où en France</h1><p>Une adresse est tirée au hasard. Le potager s'y crée tout seul, puis l'année défile en 3D, avec les kilos et les euros.</p>
      <label>Où ? <select id="sRegion">${Object.keys(REGIONS).map((r) => `<option>${r}</option>`).join("")}</select></label>
      <label>Ou une adresse <input id="sAdresse" placeholder="facultatif" autocomplete="off"></label>
      <label>Personnes <select id="sN"><option value="">Au hasard</option>${[1, 2, 3, 4, 5, 6].map((n) => `<option>${n}</option>`).join("")}</select></label>
      <label>Potager <select id="sSurf"><option value="">Au hasard</option>${[10, 20, 30, 50, 80].map((n) => `<option value="${n}">${n} m²</option>`).join("")}</select></label>
      <label>Serre <select id="sSerre"><option value="">Au hasard</option><option value="1">Oui</option><option value="0">Non</option></select></label>
      <label>Poules <select id="sPoules"><option value="">Au hasard</option><option value="1">Oui</option><option value="0">Non</option></select></label>
      <label>Durée de la vidéo <select id="sDuree"><option value="1" selected>Courte, 28 s</option><option value="1.5">Normale, 37 s</option><option value="2.2">Longue, 44 s</option></select></label>
      <label>Début de la vidéo <select id="sDebut"><option value="voix" selected>On parle à son jardin</option><option value="muet">On parle à son jardin, sans la voix</option><option value="photo">La photo se soulève</option></select></label>
      <label>Bruitages <select id="sSon"><option value="1">Oui</option><option value="0">Non</option></select></label>
      <button type="button" id="simuGo">🎲 Tirer une adresse</button><p id="simuEtat" role="status"></p><div id="simuBarre"><i></i></div>
      <p id="simuNote">Seule la commune s'affiche, jamais l'adresse. Récoltes et prix : estimations de l'appli. Photos aériennes et cadastre : IGN. Météo : moyennes 1991-2020, Météo-France.</p></div>
      <div id="simuFin"><button type="button" id="sAutre">🎲 Une autre</button><button type="button" id="sRevoir" class="s-2">Revoir</button><button type="button" id="sVideo" class="s-2">Garder la vidéo</button><button type="button" id="sMenu" class="s-2">Réglages</button></div>`;
    document.body.append(d);
    $("#simuGo").onclick = () => { reveiller(); tout(); }; $("#sAutre").onclick = () => { $("#sAdresse").value = ""; vers(""); reveiller(); tout(); }; $("#sRevoir").onclick = () => { reveiller(); jouer(false); }; $("#sVideo").onclick = () => { reveiller(); jouer(true); }; $("#sMenu").onclick = () => vers("");
    document.fonts.load('800 60px "Outfit"').catch(() => {});
  }
  const vers = (c) => { stop = true; $("#simu").className = c; }, dire = (t, p) => { $("#simuEtat").textContent = t; if (p != null) $("#simuBarre i").style.width = p * 100 + "%"; };
  let J = null, occupe = false, stop = true; // J : tout ce qu'il faut pour le film
  async function tout() {
    if (occupe) return; occupe = true; $("#simuGo").disabled = true; let mal = "";
    try { for (let k = 0; ; k++) { try { J = await preparer(); break; } catch (e) { console.warn(e); if (k > 5 || e.dire) { mal = e.dire || "Ça n'a pas marché cette fois. Vérifiez la connexion, puis réessayez."; break; } dire("Pas assez de place ici, j'en cherche une autre…", 0.05); } } }
    finally { occupe = false; $("#simuGo").disabled = false; }
    if (mal) return dire(mal, 0); dire("", 0); jouer(false);
  }

  /* ---------- Trouver un terrain ---------- */
  const lire = async (u, n = 3) => { for (let i = 0; ; i++) { try { const r = await fetch(u, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error(r.status); return await r.json(); } catch (e) { if (i >= n - 1) throw e; await dodo(700 * (i + 1)); } } };
  const image = (u) => new Promise((ok, non) => { const i = new Image(), t = setTimeout(() => non(new Error("photo")), 25000); i.crossOrigin = "anonymous"; i.onload = () => { clearTimeout(t); ok(i); }; i.onerror = () => { clearTimeout(t); non(new Error("photo")); }; i.src = u; });
  const photo = (s, o, n, e, l, h) => { const u = `${IGN}wms-r/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ORTHOIMAGERY.ORTHOPHOTOS&STYLES=&CRS=EPSG:4326&FORMAT=image/jpeg&WIDTH=${l}&HEIGHT=${h}&BBOX=${[s, o, n, e].map((v) => v.toFixed(7))}`; return image(u).catch(() => dodo(600).then(() => image(u + "&r=2"))); };
  const tourne = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  async function autour(lon, lat, r) { // parcelles et bâtiments dans un carré de côté 2r, en mètres autour du point
    const [kx, ky] = metresParDegre(lat), B = [lon - r / kx, lat - r / ky, lon + r / kx, lat + r / ky].map((v) => v.toFixed(7)), m = ([a, b]) => [(a - lon) * kx, (lat - b) * ky];
    const f = async (c) => ((await lire(`${IGN}wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=CADASTRALPARCELS.PARCELLAIRE_EXPRESS:${c}&OUTPUTFORMAT=application/json&COUNT=1200&SRSNAME=EPSG:4326&BBOX=${B},EPSG:4326`)).features || []).flatMap((x) => (x.geometry?.type === "Polygon" ? [x.geometry.coordinates] : x.geometry?.coordinates || []).map((q) => ({ leger: /l[ée]g/i.test(x.properties.type || ""), P: q[0].slice(0, -1).map(m) }))).filter((q) => q.P.length > 2);
    const [p, b] = await Promise.all([f("parcelle"), f("batiment")]); return { p, b, kx, ky };
  }
  const milieu = (P) => { const C = cadreForme(P), q = milieuForme(P.map(([x, y]) => [x - C.x, y - C.y]), C.l, C.w); return [C.x + q[0], C.y + q[1]]; };
  function terrain(G, choix, D) { // la parcelle qui ferait un bon jardin : une maison, et de la place à côté
    const L = []; for (const { P: P0 } of G.p) {
      const S = aireForme(P0); if (S < (choix ? 120 : 480) || S > (choix ? 9000 : 2300)) continue; const P = contourSimple(P0, 14); if (!P) continue; const B = G.b.filter((b) => { const c = milieu(b.P); return aireForme(b.P) > 5 && dansForme(P, c[0], c[1], 0); }), bati = B.reduce((a, b) => a + aireForme(b.P), 0), M = B.filter((b) => !b.leger && aireForme(b.P) > 55 && aireForme(b.P) < 260);
      const rot = angleDroit(P), K = cadreForme(P.map((q) => tourne(q, (rot * Math.PI) / 180))); if (choix ? K.l > 190 || K.w > 190 : M.length !== 1 || bati > S * 0.38 || S / (K.l * K.w) < 0.72 || Math.max(K.l, K.w) > 62 || Math.min(K.l, K.w) < 15) continue;
      if (!choix) { // il faut une vraie place d'un seul côté de la maison, en pelouse sur la photo, et pas de piscine
        const H0 = cadreForme(M[0].P.map((q) => tourne(q, (rot * Math.PI) / 180))); if (Math.max(H0.x - K.x, H0.y - K.y, K.x + K.l - H0.x - H0.l, K.y + K.w - H0.y - H0.w) < 11) continue;
        let n = 0, vert = 0, bleu = 0; const C = cadreForme(P); for (let y = C.y; y < C.y + C.w; y += 0.9) for (let x = C.x; x < C.x + C.l; x += 0.9) { if (!dansForme(P, x, y, 0) || B.some((b) => dansForme(b.P, x, y, 0))) continue; const i = 4 * (Math.floor((y + D.r) * D.k) * D.n + Math.floor((x + D.r) * D.k)), [a, v, b] = [D.d[i], D.d[i + 1], D.d[i + 2]]; n++; if (v > b * 1.06 && v > a * 0.97 && v > 58) vert++; if (b > a * 1.12 && v > a * 1.06 && b > 110) bleu++; }
        if (vert < n * 0.55 || bleu > n * 0.006) continue;
      }
      const c = milieu(P); L.push({ P, B, S, bati, rot, loin: dansForme(P, 0, 0, 0) ? 0 : Math.hypot(...c) });
    }
    return !L.length ? null : choix ? L.sort((a, b) => a.loin - b.loin)[0] : au(L);
  }
  async function pelouse(lon, lat, kx, ky, r) { const n = 440, im = await photo(lat - r / ky, lon - r / kx, lat + r / ky, lon + r / kx, n, n), c = document.createElement("canvas"); c.width = c.height = n; const q = c.getContext("2d", { willReadFrequently: true }); q.drawImage(im, 0, 0, n, n); return { d: q.getImageData(0, 0, n, n).data, n, r, k: n / (2 * r) }; }
  async function tirer() {
    const adr = $("#sAdresse").value.trim(), noms = [];
    if (adr) {
      const f = (await lire(`${IGN}geocodage/search?limit=1&q=${encodeURIComponent(adr.slice(0, 180))}`)).features?.[0]; if (!f) throw Object.assign(new Error("adresse"), { dire: "Adresse introuvable. Essayez la rue et la ville." });
      const [lon, lat] = f.geometry.coordinates, G = await autour(lon, lat, 90), t = terrain(G, true); if (!t) throw Object.assign(new Error("terrain"), { dire: "Pas de terrain trouvé à cette adresse. Essayez-en une autre." });
      return { ...t, lon, lat, kx: G.kx, ky: G.ky, ville: f.properties.city || f.properties.label, dep: (f.properties.citycode || f.properties.postcode || "").slice(0, 2), noms };
    }
    const R = REGIONS[$("#sRegion").value], D = R ? R.split(" ") : TOUS;
    for (let essai = 0; essai < 14; essai++) {
      const dep = au(D), C = (await lire(`https://geo.api.gouv.fr/departements/${dep}/communes?fields=nom,mairie,centre,population`)).filter((c) => c.population > 900 && c.population < 45000 && (c.mairie || c.centre)); if (!C.length) continue; for (let i = 0; i < 9; i++) noms.push(`${au(C).nom} (${dep})`);
      const c = au(C), [lo, la] = (c.mairie || c.centre).coordinates, [kx, ky] = metresParDegre(la); dire(`${c.nom}, je regarde les jardins…`, 0.12);
      const P = Array.from({ length: 4 }, () => { const a = entre(0, 6.283), d = entre(220, 800); return [lo + (Math.cos(a) * d) / kx, la + (Math.sin(a) * d) / ky]; });
      const T = (await Promise.all(P.map(async ([x, y]) => { const [G, D] = await Promise.all([autour(x, y, 110), pelouse(x, y, kx, ky, 110)]), t = terrain(G, false, D); return t && { ...t, lon: x, lat: y, kx: G.kx, ky: G.ky, ville: c.nom, dep }; }))).filter(Boolean); if (T.length) return { ...au(T), noms };
    }
    throw new Error("terrain");
  }

  /* ---------- Tout préparer ---------- */
  async function preparer() {
    dire("Je tire une adresse…", 0.05); const t = window.SIMU.tirage || (await tirer()), a = (t.rot * Math.PI) / 180, zone = A.zoneDe(t.dep); if (!zone) throw Object.assign(new Error("climat"), { dire: "Adresse hors de France métropolitaine. Essayez-en une autre." });
    // Le plan : le terrain tourné bien droit, en cm, coin en haut à gauche en (0, 0).
    const F = cadreForme(t.P), mx = F.x + F.l / 2, my = F.y + F.w / 2, droit = t.P.map(([x, y]) => tourne([x - mx, y - my], a)), K = cadreForme(droit), plan = ([x, y]) => { const [u, v] = tourne([x - mx, y - my], a); return [(u - K.x) * 100, (v - K.y) * 100]; }, pts = t.P.map((q) => plan(q).map(Math.round));
    const lon0 = t.lon + mx / t.kx, lat0 = t.lat - my / t.ky, cx = K.x + K.l / 2, cy = K.y + K.w / 2; // milieu de la parcelle, et du plan droit
    // Ce qu'il y a sur le terrain : la vraie reconnaissance de l'appli. Sans réponse de l'IGN : les seuls bâtiments du cadastre.
    dire(`${t.ville} : je reconnais la maison, les arbres, les haies…`, 0.15); const mil2 = (z) => { if (!z.P) return [z.x, z.y]; const c = cadreForme(z.P); return [c.x + c.l / 2, c.y + c.w / 2]; }, vus = ((await A.jardin.reconnaitre(t.lon, t.lat, t.P, plan, t.rot).catch(() => null)) || t.B.map((b) => ({ type: b.leger ? "cabanon" : "maison", aspect: "tuile", P: b.P.map(plan) }))).filter((z) => dansForme(pts, ...mil2(z), { arbre: 100, arbuste: 60, haie: 200, cloture: 80, portail: 80, portillon: 80 }[z.type] ?? 0));
    const bats = vus.filter((z) => z.P && /^(maison|cabanon)$/.test(z.type)).map((z) => { const c = cadreForme(z.P); return { P: z.P, S: aireForme(z.P) / 1e4, leger: z.type !== "maison", x: c.x + c.l / 2, y: c.y + c.w / 2, l: c.l, w: c.w }; }).sort((p, q) => p.leger - q.leger || q.S - p.S); bats.forEach((b, i) => { b.maison = !i && !b.leger; }); if (!bats.length) throw new Error("maison");
    // Les envies : ce qui est choisi, le reste au hasard.
    const val0 = (q) => $(q).value;
    const parle = val0("#sDebut") !== "photo"; let dites = parle ? t.dites || null : null; // l'ouverture où l'on parle à son jardin
    if (t.etat) A.poser(t.etat); // le même potager, au même endroit : pour filmer en plusieurs fois
    const val = (q) => $(q).value, n = +val("#sN") || au([2, 3, 4, 4, 5]), libre = t.S - t.bati, surf = +val("#sSurf") || Math.round(borne(n * entre(6, 11), 12, borne(libre * 0.09, 12, 60))), oui = (q, p) => (val(q) ? val(q) === "1" : Math.random() < p), serre = oui("#sSerre", 0.65), poules = oui("#sPoules", 0.5), arbres = vus.filter((z) => z.type === "arbre").length < 2;
    const gouts = ["tomate", "courgette", "carotte", "laitue", "haricot"]; const reste = LEGUMES.filter((x) => !gouts.includes(x)).sort(() => Math.random() - 0.5); while (gouts.length < Math.round(borne(surf / 3.2, 8, 13))) gouts.push(reste.pop());
    dire(`${t.ville} : je crée le potager…`, 0.25);
    const an = new Date().getFullYear() + 1, S0 = { pid: Date.now(), an, climat: zone.id, grille: 25, terrain: { l: Math.round(K.l * 100), w: Math.round(K.w * 100), pts }, nord: (t.rot + 360) % 360, recoltes: [], notes: [], faits: {}, planches: [], objets: [] };
    if (!t.etat) { A.poser(S0); A.jardin.poserVus(vus); A.etat().objets.forEach((o, i) => { o.id = "b" + i; }); A.poser(A.etat()); const amen = ["eau", "compost", ...(serre && !parle ? ["serre"] : []), ...(poules && !parle ? ["poules"] : []), ...(arbres && !parle ? ["arbres"] : [])], fait = await A.suite.proposer({ gouts, n, surf, amen, formes: au([["sol"], ["sol"], ["sol", "bac"], ["bac", "carre"]]) }); if (!fait || !A.etat().planches.length) throw new Error("place");
    { const Q = A.etat().planches, m = bats.find((b) => b.maison), z = etendue(Q.map(boite)); if (!val("#sAdresse").trim() && !window.SIMU.tirage && (Q.filter((p) => !p.serre).length < 4 || (m && m.x > z.x - 100 && m.x < z.x + z.l + 100 && m.y > z.y - 100 && m.y < z.y + z.w + 100))) throw new Error("place"); } // le potager d'un seul tenant, pas de part et d'autre de la maison
    if (parle && !dites) dites = await dicter(); if (window.SIMU.voir) { window.SIMU.voir({ t: { ...t, etat: A.etat(), dites, vus }, bats }); throw new Error("vu"); } // SIMU.voir : pour chercher un beau terrain sans tout fabriquer
    // Chaque planche enchaîne : la meilleure suite que l'appli propose, en variant d'une planche à l'autre.
    const deja = {}; for (const p of A.etat().planches) for (const { A: x } of A.apres.legumes(p)) { const L = A.apres.idees(p, x).L.filter((e) => !e.non && e.kg > 0.3).slice(0, 5).sort((e, f) => (deja[e.c.id] || 0) - (deja[f.c.id] || 0)); if (!L.length) continue; const e = L[0]; deja[e.c.id] = (deja[e.c.id] || 0) + 1; p.apres = { ...p.apres }; for (const k of e.cases) p.apres[k] = e.c.id; } }
    const S = A.etat(); A.poser(S); const X = recolter(S), Z = etendue(S.planches.map(boite)), tousObj = [...S.objets, ...S.planches];
    const posees = S.objets.filter((o) => !/^b\d/.test(o.id)); // ce que le potager ajoute
    dire(`${t.ville} : je charge les photos vues du ciel…`, 0.4);
    // Les photos, de la France entière au jardin : chacune couvre 2,5 fois moins que la précédente.
    const fin = Math.max(K.l, K.w) * 1.75, larges = []; for (let w = fin; w < 1.5e6; w *= 2.6) larges.push(w); larges.push(1.55e6); const [kx, ky] = metresParDegre(lat0); let faites = 0;
    const cxy = tourne([cx, cy], -a), pyr = await Promise.all(larges.map(async (w, i) => { const h = i ? w * 1.5 : w, l = [2000, 1400, 1000][i] || 860, F0 = w > 1e6 ? [2.6, 46.6] : [lon0 + cxy[0] / kx, lat0 - cxy[1] / ky], hh = Math.min(h, 2.4e6), im = await photo(F0[1] - hh / 2 / ky, F0[0] - w / 2 / kx, F0[1] + hh / 2 / ky, F0[0] + w / 2 / kx, l, Math.round((l * hh) / w)); dire(`${t.ville} : je charge les photos vues du ciel…`, 0.4 + (++faites / larges.length) * 0.25); return { im: fondre(im, i < larges.length - 1), x: (F0[0] - lon0) * kx, y: (lat0 - F0[1]) * ky, w, h: hh }; }));
    const ids = [...new Set(X.pousses.map((q) => q.c.idb))], vig = {}; await Promise.all(ids.map((id) => image(`img/${id}.webp`).then((i) => { vig[id] = i; }).catch(() => {}))); const ecrans = {}; await Promise.all(["adresse", "prevoir", "anticiper", "recolter", "serein"].map((n) => image(`simulation/ecrans/${n}.webp`).then((i) => { ecrans[n] = i; }).catch(() => {}))); // de vraies captures de l'appli
    const r3 = Math.max(80, cadreT({ K }).w * 1.9), nr = Math.round(borne(r3 / 0.27, 240, 420)), H = await RELIEF.hauteurs(lon0 + cxy[0] / kx, lat0 - cxy[1] / ky, kx, ky, r3, nr);
    dire(`${t.ville} : je construis le jardin en 3D…`, 0.7); await dodo(60); await A.jardin.photosPretes(ids);
    const zi = etendue([...tousObj.map(boite), [0, 0, K.l * 100, K.w * 100]]), dessin = A.jardin.image(2000, Math.round((2000 * zi.w) / zi.l), null, { zone: { x: zi.x, y: zi.y, l: zi.l, w: zi.w } });
    if ($("#vue3dDlg").open) { $("#vue3dDlg").close(); await dodo(50); } V3 = null; const pret = new Promise((r) => { v3Pret = r; }); $("#plan3d").click(); await Promise.race([pret, dodo(60000).then(() => { throw new Error("3d"); })]);
    const C = CLIMAT[t.dep], j = { t, vus, relief: { H, n: nr, r: r3, toile: RELIEF.photo(pyr, r3, 4096) }, a, K, pts, bats, S, X, Z, posees, pyr, vig, ecrans, dessin, zi, C, n, surf: X.surf, serre: posees.some((o) => o.type === "serre"), poules: posees.some((o) => o.type === "poulailler"), arbres: posees.some((o) => o.type === "arbre"), ids, duree: +val("#sDuree"), temps: meteo(C), lieu: `${t.ville} (${t.dep})`, cxy, choisie: !!val("#sAdresse").trim(), climat: zone.nom };
    j.dites = parle ? dites : null; j.voix = parle && val0("#sDebut") === "voix"; j.tempsA = tempsA(j.temps); RELIEF.poser(j, V3); chauffer(j);
    dire("C'est prêt !", 1); window.SIMU.jeu = j; return j;
  }
  // La phrase dite à voix haute, donnée à la vraie dictée de l'appli (« Dites-le, je m'en occupe ») : c'est elle qui comprend, choisit la place et pose. On note dans quel ordre chaque chose est arrivée.
  const PHRASE = [["Mets", "une serre,"], ["trois pommiers,"], ["un poulailler avec quatre poules"], ["et une mare."]];
  async function dicter() {
    const tout = () => [...A.etat().objets, ...A.etat().planches], z = $("#ditTexte"), L = []; $("#planDire").click(); if (!$("#ditDlg").open) throw new Error("dictee"); let dit = "";
    for (const [i, m] of PHRASE.entries()) { const la = new Set(tout().map((o) => o.id)); dit += (dit ? " " : "") + m.join(" "); z.value = dit; z.dispatchEvent(new Event("input")); let n = 0; for (let k = 0; k < 30; k++) { await dodo(100); const q = tout().filter((o) => !la.has(o.id)).length; if (q && q === n && k > 11) break; n = q; } const neufs = tout().filter((o) => !la.has(o.id)); if (!neufs.length) throw new Error("dictee"); L.push(...neufs.map((o) => ({ id: o.id, mot: i, type: o.type || "planche" }))); }
    $("#ditOk").click(); $("#ditDlg").close(); document.body.classList.remove("dicte"); return L;
  }
  function fondre(im, bord) { // bords adoucis : une photo se fond dans la suivante sans que son cadre se voie
    const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext("2d"); g.drawImage(im, 0, 0); if (!bord) return c; g.globalCompositeOperation = "destination-in";
    for (const [x, y] of [[c.width, 0], [0, c.height]]) { const d = g.createLinearGradient(0, 0, x, y); d.addColorStop(0, "#0000"); d.addColorStop(0.14, "#000"); d.addColorStop(0.86, "#000"); d.addColorStop(1, "#0000"); g.fillStyle = d; g.fillRect(0, 0, c.width, c.height); } return c;
  }
  const boite = (o) => { const l = o.cols ? o.cols * 25 : o.l, w = o.cols ? o.rows * 25 : o.w, a = ((o.rot || 0) * Math.PI) / 180, L = Math.abs(l * Math.cos(a)) + Math.abs(w * Math.sin(a)), M = Math.abs(l * Math.sin(a)) + Math.abs(w * Math.cos(a)); return [o.x - L / 2, o.y - M / 2, o.x + L / 2, o.y + M / 2]; };
  const etendue = (L) => { const x = Math.min(...L.map((b) => b[0])), y = Math.min(...L.map((b) => b[1])); return { x, y, l: Math.max(...L.map((b) => b[2])) - x, w: Math.max(...L.map((b) => b[3])) - y }; };
  // Tout ce qui se plante et se récolte, planche par planche, avec sa date : les chiffres de l'appli (bilan), répartis dans leur mois.
  function recolter(S) {
    const pousses = [], cueilles = [], kg = Array(13).fill(0), eur = Array(13).fill(0); let surf = 0;
    for (const p of S.planches) {
      const B = A.bilan([p]); surf += B.total; B.mois.forEach((l, m) => l.forEach(({ l: x, kg: k }, i) => { kg[m + 1] += k; eur[m + 1] += k * x.c.prix; if (k > 0.15) cueilles.push({ t: m + 0.25 + ((i * 0.37 + p.x * 0.013) % 0.6), kg: k, eur: k * x.c.prix, c: x.c, p }); }));
      for (const x of B.lignes) { const P = Array.from({ length: 12 }, (_, m) => A.pousse(x.c, !!p.serre, m)); P.forEach((v, m) => { if (v && !P[(m + 11) % 12]) pousses.push({ t: m, c: x.c, p, suite: x.c.rang === 2 }); }); if (P.every(Boolean)) pousses.push({ t: 0, c: x.c, p }); }
    }
    for (let m = 1; m < 13; m++) { kg[m] += kg[m - 1]; eur[m] += eur[m - 1]; } const cum = (T) => { const d = T.slice(1).map((v, i) => v - T[i]), p = T.map((_, i) => (i && i < 12 ? (d[i - 1] * d[i] > 0 ? (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]) : 0) : i ? d[11] : d[0])); return (t) => { const i = Math.max(0, Math.min(11, Math.floor(t))), f = Math.min(1, t - i), g = f * f, h = g * f; return T[i] * (2 * h - 3 * g + 1) + p[i] * (h - 2 * g + f) + T[i + 1] * (3 * g - 2 * h) + p[i + 1] * (h - g); }; }; return { pousses: pousses.sort((a, b) => a.t - b.t), cueilles: cueilles.sort((a, b) => a.t - b.t), kg: cum(kg), eur: cum(eur), surf };
  }
  // Un temps par mois, autant de pluie et de neige que dans la moyenne du département ; entre deux milieux de mois, on glisse de l'un à l'autre (tempsA).
  function meteo(C) {
    let p = 0.35, q = 0.5; return Array.from({ length: 12 }, (_, m) => { const neige = C.n && C.n[m] >= 1.5 && (q += C.n[m] / 6) >= 1; if (neige) q = 0; p += C.j[m] / 30; const pluie = !neige && p >= 0.85; if (pluie) p -= 1; return { temp: C.t[m] / 10, vent: pluie ? 6 : 3, signe: neige ? "snow" : pluie ? "rain" : [10, 11, 0].includes(m) && m % 2 === 0 ? "fog" : C.j[m] > 9 ? "partlycloudy" : "clearsky" }; });
  }
  const tempsA = (T) => (t) => { const x = Math.max(0, Math.min(11, t - 0.5)), i = Math.min(10, Math.floor(x)); return [T[i], T[i + 1], doux((x - i - 0.12) / 0.76)]; };

  /* ---------- Le film ---------- */
  let g = null; const POL = '"Outfit", system-ui, sans-serif', police = (n, p = 800) => { g.font = `${p} ${n}px ${POL}`; };
  const rond = (x, y, l, h, r) => { g.beginPath(); g.roundRect(x, y, l, h, r); };
  function texte(t, x, y, n, { p = 800, c = "#fff", al = "center", ombre = 0.55, max } = {}) { police(n, p); if (max) { const l = g.measureText(t).width; if (l > max) police((n * max) / l, p); } g.textAlign = al; g.textBaseline = "middle"; if (ombre) { g.save(); g.shadowColor = `rgba(0,0,0,${ombre})`; g.shadowBlur = n * 0.35; g.shadowOffsetY = n * 0.05; g.fillStyle = c; g.fillText(t, x, y); g.restore(); } g.fillStyle = c; g.fillText(t, x, y); }
  const rebond = (x) => { x = borne(x); return x === 0 ? 0 : 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2); };
  function pastille(x, y, t, { n = 40, fond = "#fff", c = "#17301b", im, a = 1, k = 1 } = {}) { // une étiquette ronde, avec la photo du légume
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(k, k); police(n); const h = n * 1.75, d = im ? h * 0.95 : n * 0.6, l = g.measureText(t).width + d + n * 0.75; g.shadowColor = "rgba(0,0,0,.4)"; g.shadowBlur = 18; g.shadowOffsetY = 5; g.fillStyle = fond; rond(-l / 2, -h / 2, l, h, h / 2); g.fill(); g.shadowColor = "transparent";
    if (im) { const q = h * 0.84; g.drawImage(im, -l / 2 + (h - q) / 2, -q / 2, q, (q * im.naturalHeight) / im.naturalWidth); } g.fillStyle = c; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(t, -l / 2 + d, n * 0.05); g.restore(); return l;
  }
  const PLAN = { t: 0 };
  function decouper(j) { const D = j.duree, S = {}; let t = 0; for (const [k, d] of j.dites ? [["accroche", 7.75], ["adresse", 1.4], ["zoom", 1.6], ["vois", 2.8], ["creation", 3], ["bascule", 1.2], ["saisons", 9.2], ["fin", 4.5]] : [["accroche", 3.5], ["adresse", 1.5], ["zoom", 1.6], ["vois", 3.1], ["creation", 3.3], ["bascule", 1.3], ["saisons", 9.6], ["fin", 4.6]]) { S[k] = [t, t + d * (k === "saisons" ? D : k === "accroche" ? 1 : Math.min(1.25, D))]; t = S[k][1]; } S.total = t; return S; }
  // Vue du ciel : largeur vue en mètres, centre en mètres dans le plan droit, angle, hauteur du centre à l'écran.
  function ciel(j, w, x, y, ang, my = H / 2) {
    const s = W / w; g.save(); g.fillStyle = "#0b2f4a"; g.fillRect(0, 0, W, H); g.translate(W / 2, my); g.rotate(ang); g.scale(s, s); const [u, v] = tourne([x + j.K.x + j.K.l / 2, y + j.K.y + j.K.w / 2], -j.a); g.translate(-u, -v); g.imageSmoothingQuality = "high";
    for (let i = j.pyr.length - 1; i >= 0; i--) { const p = j.pyr[i], al = i === j.pyr.length - 1 ? 1 : doux((p.w * 3.6 - w) / (p.w * 1.6)); if (al <= 0) continue; if (i < j.pyr.length - 3 && w < p.w / 40) continue; g.globalAlpha = al; g.drawImage(p.im, p.x - p.w / 2, p.y - p.h / 2, p.w, p.h); } g.restore();
    return (cx, cy) => { const q = tourne([cx / 100 - j.K.l / 2 - x, cy / 100 - j.K.w / 2 - y], ang - j.a); return [W / 2 + q[0] * s, my + q[1] * s]; }; // du plan (cm) à l'écran, quand ang = a
  }
  const cadreT = (j) => ({ w: Math.max((j.K.l * W) / 860, (j.K.w * W) / 860), my: 830 }), voile = (a) => { const d = g.createLinearGradient(0, 0, 0, 520); d.addColorStop(0, `rgba(8,18,8,${a})`); d.addColorStop(1, "rgba(8,18,8,0)"); g.fillStyle = d; g.fillRect(0, 0, W, 520); };
  const titre = (t, sous, a = 1) => { g.save(); g.globalAlpha = a; texte(t, W / 2, 262, 78, { max: 940 }); if (sous) texte(sous, W / 2, 350, 44, { p: 600, max: 900 }); g.restore(); };

  // Une valeur qui passe par des étapes [temps, valeur], sans à-coup.
  const passer = (E, t) => { const n = E.length; if (t <= E[0][0]) return E[0][1]; if (t >= E[n - 1][0]) return E[n - 1][1]; let i = 0; while (t > E[i + 1][0]) i++; const m = (k) => (k <= 0 || k >= n - 1 ? 0 : ((E[k + 1][1] - E[k - 1][1]) / (E[k + 1][0] - E[k - 1][0])) * ((E[k + 1][1] - E[k][1]) * (E[k][1] - E[k - 1][1]) > 0 ? 1 : 0)), [a, p] = E[i], [b, q] = E[i + 1], d = b - a, f = (t - a) / d, g2 = f * f, h = g2 * f; return p * (2 * h - 3 * g2 + 1) + m(i) * d * (h - 2 * g2 + f) + q * (3 * g2 - 2 * h) + m(i + 1) * d * (h - g2); };
  const parDessus = (j, w, my) => ({ dec: 0, az: 0, el: 1.499, dist: (w * H) / W / 2 / Math.tan((25 * Math.PI) / 180), x: j.K.l / 2, z: j.K.w / 2 - ((my - H / 2) / W) * w });
  /* L'accroche : les trois secondes qui font rester. La vraie photo, vue de haut ; elle se soulève (maisons, arbres), la caméra plonge, et le potager pousse dessus de janvier à juillet. */
  const BEAU = { temp: 22, vent: 3, signe: "clearsky" };
  function accroche(j, s, dt) {
    const T = cadreT(j), v = (j.vise ||= viser(j)), Z = j.Z, zx = (Z.x + Z.l / 2) / 100, zz = (Z.y + Z.w / 2) / 100, b = Math.max(8, (Math.hypot(Z.l, Z.w) / 200) * 2.9), R = Math.hypot(j.K.l, j.K.w), h0 = parDessus(j, T.w * 1.55, 960), h1 = parDessus(j, T.w * 1.2, 960), az = [v.a0 - v.sens * 0.75, v.a0, v.a0 + v.sens * 0.28], tr = az[0] > Math.PI ? -2 * Math.PI : az[0] < -Math.PI ? 2 * Math.PI : 0, K = (...L) => passer(L.map((x, i) => [[0, 0.45, 1.5, 2.6, 3.7][i], x]), s);
    const c = { az: K(0, 0.04 * (az[0] + tr), az[0] + tr, az[1] + tr, az[2] + tr), el: K(1.499, 1.44, 0.74, 0.52, 0.4), dist: K(h0.dist, h1.dist, R * 1.2, b * 0.95, b * 0.64), x: K(h0.x, h0.x, (h0.x + zx) / 2, zx, zx), z: K(h0.z, h1.z, (h0.z + zz) / 2, zz, zz), dec: K(0, 0, 0.03, 0.07, 0.08) }, U = j.vague.U, L = R * 0.62 + 9;
    U.uOndeP.value.z = 1e-3 + (j.vague.r + 9) * 1.15 * borne((s - 0.3) / 0.85); U.uDans.value = 1 - doux((s - 1.05) / 0.5); U.uOnde.value.z = L * 1.2 * borne((s - 1.0) / 0.9); U.uTout.value = 1; U.uHaut.value = 1 - (1 - RELIEF.bas) * doux((s - 1.15) / 0.75); U.uGris.value = U.uBlanc.value = 0; U.uLum.value = 1.16;
    const t = passer([[0, 1.2], [1.35, 1.2], [3.0, 7.1], [3.7, 7.35]], s); troisD(j, dt, c, t, true); voile(0.62);
    if (s < 0.9) { const o = borne((0.9 - s) / 0.35), pr = j.pts.map(([x, y]) => { const [u, v2] = V3.ou(x / 100, 0.1, y / 100); return [u * W, v2 * H]; }); g.save(); g.globalAlpha = o; g.lineJoin = g.lineCap = "round"; g.beginPath(); g.rect(0, 0, W, H); pr.forEach((q, i) => g[i ? "lineTo" : "moveTo"](...q)); g.closePath(); g.fillStyle = "rgba(6,16,8,.34)"; g.fill("evenodd"); for (const [l, c2] of [[18, "rgba(0,0,0,.35)"], [10, "#ffd84d"]]) { g.lineWidth = l; g.strokeStyle = c2; tracer(pr, (...q) => q, 1); g.stroke(); } g.restore(); }
    const mot = (a, b2, l1, l2, coul) => { const k = a < 0 ? 1 : rebond((s - a) / 0.22), o = k <= 0 ? 0 : borne((b2 - s) / 0.14); if (o <= 0) return; g.save(); g.globalAlpha = o; g.translate(W / 2, 330); g.scale(k, k); texte(l1, 0, -62, 112, { max: 980 }); texte(l2, 0, 62, 112, { max: 980, c: coul }); g.restore(); }; mot(-1, 9, "Combien de légumes", "peut donner ce jardin ?", "#ffd84d");
    if (s > 2.05) { const fini = s > 2.85, k = rebond((s - 2.05) / 0.25) * (fini ? 1 + 0.12 * Math.max(0, 1 - (s - 2.85) / 0.22) : 1), n = 20 + ((Math.floor(s * 16) * 137) % 460); pastille(W / 2, 1500, fini ? "? kg par an" : `${n} kg par an`, { n: 74, fond: fini ? "#ffd84d" : "#fffdf4", k }); } // le compteur cherche, la réponse attend la fin
  }
  const debut = (j, s, dt) => (j.dites ? parole : accroche)(j, s, dt);
  /* L'autre ouverture : on parle à son jardin. La phrase s'écrit comme on la dit, et chaque chose tombe à sa place au moment où son nom est prononcé, là où l'appli l'a posée (dicter).
     MOTS : quand chaque mot est dit, en secondes, et dans quelle bulle ; TOMBE : quand les choses de ce groupe touchent le sol. */
  const MOTS = [["Mets", 0.2, 0], ["une", 0.36, 0], ["serre,", 0.57, 0], ["trois", 1.62, 1], ["pommiers,", 1.81, 1], ["un", 3.02, 2], ["poulailler", 3.12, 2], ["avec", 4.42, 3], ["quatre", 4.59, 3], ["poules,", 4.87, 3], ["et", 5.52, 4], ["une", 5.6, 4], ["mare !", 5.77, 4]], TOMBE = [1.15, 2.46, 3.8, 6.2], FINI = 6.75, POULES = 5.3;
  const chutes = (j) => (j.chutes ||= (() => { const n = {}; return j.dites.map((d) => { const o = j.S.objets.find((x) => x.id === d.id) || j.S.planches.find((x) => x.id === d.id), b = boite(o), k = (n[d.mot] = (n[d.mot] || 0) + 1) - 1; return { ...d, o, b, x: o.x / 100, z: o.y / 100, r: Math.max(b[2] - b[0], b[3] - b[1]) / 200, t: TOMBE[d.mot] + k * 0.17 }; }); })());
  // Où en est ce qui tombe, s secondes après avoir touché le sol : [grosseur, hauteur, élévation en mètres]
  function chute(s) { if (s < -0.34) return [1, 1, -90]; if (s < 0) { const q = -s / 0.34; return [1 - 0.12 * q, 1 + 0.18 * q, 15 * q * (0.35 + 0.65 * q)]; } const q = Math.exp(-7 * s) * Math.cos(21 * s); return [1 + 0.1 * q, 1 - 0.34 * q, 0]; }
  function poserUnAUn(j, s) { // s : le temps de l'ouverture, ou null quand tout est en place
    const U = j.vague.U; if (s == null) { U.uNb.value = 0; return; } const C = chutes(j), cachees = [...j.S.planches, ...j.posees].filter((o) => !C.some((c) => c.id === o.id)); let n = 0; const mettre = (b, e, m) => { if (n >= U.uObj.value.length) return; U.uObj.value[n].set((b[0] + b[2]) / 200, (b[1] + b[3]) / 200, (b[2] - b[0]) / 200 + m, (b[3] - b[1]) / 200 + m); U.uEtat.value[n++].set(e[0], e[1], e[2], 0); };
    for (const c of C) mettre(c.b, chute(s - c.t), c.type === "arbre" ? 0.7 : 0.4); const D = etendue(j.S.planches.map(boite)), ox = D.x + D.l / 2, oy = D.y + D.w / 2; for (const o of cachees) { const q = (s - FINI - 0.02 - Math.hypot(o.x - ox, o.y - oy) / 5000) / 0.55; mettre(boite(o), q <= 0 ? [1, 1, -90] : [Math.min(1, 0.6 + 2 * q), Math.max(0.02, 1 - Math.exp(-5.2 * q) * Math.cos(8.5 * q)), 0], 0.25); } U.uNb.value = n; // à la fin, tout le potager jaillit
  }
  function parole(j, s, dt) {
    const C = chutes(j), T = cadreT(j), R = Math.hypot(j.K.l, j.K.w), v = (j.viseP ||= viserDites(j)), { cx: mx, cz: mz, P } = v, h0 = parDessus(j, T.w * 1.5, 900), h1 = parDessus(j, T.w * 1.15, 900), az = [v.az - v.sens * 0.5, v.az, v.az + v.sens * 0.42], tr = az[0] > Math.PI ? -2 * Math.PI : az[0] < -Math.PI ? 2 * Math.PI : 0, U = j.vague.U, L = R * 0.62 + 9;
    // La caméra suit les chutes : elle arrive un peu avant le choc, puis repart ; à la fin elle recule pour tout montrer.
    const but = TOMBE.map((t, m) => { const q = C.filter((c) => c.mot === m), k = 0.8; return [t, mx + (q.reduce((a, c) => a + c.x, 0) / q.length - mx) * k, mz + (q.reduce((a, c) => a + c.z, 0) / q.length - mz) * k]; }), Z = etendue(j.S.planches.map(boite)), fin = [0, (mx + (Z.x + Z.l / 2) / 50) / 3, (mz + (Z.y + Z.w / 2) / 50) / 3], voie = (i, h) => passer([[0, h[0]], [0.25, h[1]], ...but.flatMap((b, m) => (m === 2 ? [[b[0] - 0.12, b[i]], [POULES, b[i]]] : [[b[0] - 0.12, b[i]]])), [FINI + 0.35, fin[i]], [7.95, fin[i]]], s), K = (E) => passer(E, s), F0 = FINI + 0.35;
    const c = { az: K([[0, 0], [0.25, 0.05 * (az[0] + tr)], [1.0, az[0] + tr], [3.6, az[1] + tr], [7.95, az[2] + tr]]), el: K([[0, 1.499], [0.25, 1.42], [1.0, 0.66], [3.6, 0.55], [F0, 0.6], [7.95, 0.56]]), dist: K([[0, h0.dist], [0.25, h1.dist], [1.0, P * 0.74], [TOMBE[1], P * 0.8], [TOMBE[2], P * 0.66], [POULES, P * 0.47], [TOMBE[3], P * 0.7], [F0, P * 1.0], [7.95, P * 0.92]]), x: voie(1, [h0.x, h0.x]), z: voie(2, [h0.z, h1.z]), dec: K([[0, 0], [0.25, 0], [1.0, -0.05], [7.95, -0.05]]) };
    let sec = 0; for (const q of C) { const u = s - q.t; if (u > 0) sec += Math.exp(-9 * u) * Math.min(1, q.r / 3.2); } sec = Math.min(1.1, sec); c.x += Math.sin(s * 71) * 0.2 * sec; c.z += Math.cos(s * 83) * 0.2 * sec; c.dist *= 1 - 0.012 * sec; // le sol tremble à chaque choc
    U.uOndeP.value.z = 1e-3 + (j.vague.r + 9) * 1.15 * borne((s - 0.05) / 0.7); U.uDans.value = 1 - doux((s - 0.6) / 0.4); U.uOnde.value.z = L * 1.2 * borne((s - 0.5) / 0.6); U.uTout.value = 1; U.uHaut.value = 1 - (1 - RELIEF.bas) * doux((s - 0.7) / 0.7); U.uGris.value = U.uBlanc.value = 0; U.uLum.value = 1.16;
    poserUnAUn(j, s); troisD(j, dt, c, passer([[0, 5.6], [FINI, 5.6], [7.75, 7.1]], s), true); for (const q of C) poussiere(j, q, s - q.t); voile(0.66);
    if (s < 0.6) { const o = borne((0.6 - s) / 0.3), pr = j.pts.map(([x, y]) => { const [u, v2] = V3.ou(x / 100, 0.1, y / 100); return [u * W, v2 * H]; }); g.save(); g.globalAlpha = o; g.lineJoin = g.lineCap = "round"; g.beginPath(); g.rect(0, 0, W, H); pr.forEach((q, i) => g[i ? "lineTo" : "moveTo"](...q)); g.closePath(); g.fillStyle = "rgba(6,16,8,.34)"; g.fill("evenodd"); for (const [l, c2] of [[18, "rgba(0,0,0,.35)"], [10, "#ffd84d"]]) { g.lineWidth = l; g.strokeStyle = c2; tracer(pr, (...q) => q, 1); g.stroke(); } g.restore(); }
    const gros = (l1, l2, a, k = 1) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(W / 2, 350); g.scale(k, k); texte(l1, 0, -66, 122, { max: 900 }); texte(l2, 0, 66, 122, { max: 900, c: "#ffd84d" }); g.restore(); };
    gros("Parlez", "à votre jardin", borne((FINI - s) / 0.12)); gros("Combien de légumes", "en un an ?", borne((s - FINI) / 0.1), rebond((s - FINI) / 0.24)); bulle(j, s);
  }
  // Le côté d'où l'on voit tout ce qui va tomber, sans que la maison ou un grand arbre passe devant.
  function viserDites(j) {
    const C = chutes(j), tout = etendue([...C.map((c) => c.b), ...j.S.planches.map(boite)]), cx = (tout.x + tout.l / 2) / 100, cz = (tout.y + tout.w / 2) / 100, P = Math.max(17, (Math.hypot(tout.l, tout.w) / 100) * 1.12), d = P * Math.cos(0.58), m = j.bats[0], fond = Math.atan2(cx - m.x / 100, cz - m.y / 100), Z = etendue(j.S.planches.map(boite));
    const vus = [...C.filter((q) => q.type !== "arbre").map((q) => [q.x, q.z, 1]), [(Z.x + Z.l / 2) / 100, (Z.y + Z.w / 2) / 100, 1.3]], haut = P * Math.sin(0.58), G = [...j.bats.map((b) => [b.x / 100, b.y / 100, Math.hypot(b.l, b.w) / 250, 3, 7]), ...j.S.objets.filter((o) => o.type === "arbre").map((o) => [o.x / 100, o.y / 100, o.l / 200 + 0.4, 0.8, o.l / 100 + 0.5])]; let mieux = null;
    for (let k = 0; k < 24; k++) for (const sens of [-1, 1]) { const az = (k * Math.PI) / 12 - Math.PI; let n = 0.1 * Math.abs(Math.atan2(Math.sin(az - fond), Math.cos(az - fond))) - 0.09 * (Math.sin(az + sens * 0.42) * ((Z.x + Z.l / 2) / 100 - cx) + Math.cos(az + sens * 0.42) * ((Z.y + Z.w / 2) / 100 - cz)); // le potager devant, le reste derrière
      for (const e of [-0.4, 0, 0.4]) { const a = az + sens * e, X = cx + Math.sin(a) * d, Y = cz + Math.cos(a) * d; for (const [qx, qz, w] of vus) for (const [x, y, r, p, ht] of G) { const L = (qx - X) ** 2 + (qz - Y) ** 2, f = borne(((x - X) * (qx - X) + (y - Y) * (qz - Y)) / L); if (f > 0.02 && f < 0.97 && (1 - f) * haut < ht && Math.hypot(x - X - f * (qx - X), y - Y - f * (qz - Y)) < r) n += w * p * (1.2 - f) * 0.5; } } if (!mieux || n < mieux.n - 1e-6) mieux = { az, sens, n, cx, cz, P }; }
    return mieux;
  }
  // Au moment du choc : un anneau de poussière au ras du sol, des mottes qui sautent ; pour la mare, une gerbe d'eau.
  function poussiere(j, q, u) {
    if (u < 0 || u > 1.1) return; const eau = q.type === "mare", N = eau ? 34 : 26, h = (i) => { const x = Math.sin((i + 1) * 78.233 + q.x * 3.7) * 43758.5453; return x - Math.floor(x); }; g.save();
    for (let i = 0; i < N; i++) {
      const a = (i / N) * 6.283 + h(i) * 0.4, f = 1 - Math.exp(-4.2 * u), d = q.r * (0.75 + 0.75 * f * (0.7 + 0.6 * h(i + 50))), y = eau ? 0 : 0.15 + 0.7 * f * h(i + 9), [x, z, ok] = V3.ou(q.x + Math.cos(a) * d, y, q.z + Math.sin(a) * d); if (!ok) continue; const [x2] = V3.ou(q.x + Math.cos(a) * d + 0.7, y, q.z + Math.sin(a) * d), [x3, z3] = V3.ou(q.x + Math.cos(a) * d, y + 1, q.z + Math.sin(a) * d), m = Math.max(12, Math.hypot((x3 - x) * W, (z3 - z) * H)), X = x * W, Y = z * H;
      if (!eau) { const t = m * (0.7 + 1.5 * f) * (0.7 + 0.6 * h(i + 20)), al = 0.42 * Math.exp(-3.4 * u), r = g.createRadialGradient(X, Y, 0, X, Y, t); r.addColorStop(0, `rgba(226,205,166,${al})`); r.addColorStop(1, "rgba(226,205,166,0)"); g.fillStyle = r; g.beginPath(); g.arc(X, Y, t, 0, 7); g.fill(); }
      const v0 = eau ? 5.5 + 5 * h(i + 70) : 2.6 + 3.4 * h(i + 70), yb = v0 * u - 4.9 * u * u * 1.6; if (yb > -0.1) { const dd = (eau ? 0.25 : 0.9) * q.r + u * (1 + 2.2 * h(i + 33)), [bx, bz, o2] = V3.ou(q.x + Math.cos(a) * dd, yb, q.z + Math.sin(a) * dd); if (o2) { g.globalAlpha = borne(1.3 - u); g.fillStyle = eau ? (i % 3 ? "rgba(214,240,255,.95)" : "rgba(120,190,225,.95)") : i % 2 ? "#5d4229" : "#7a5a38"; g.beginPath(); g.arc(bx * W, bz * H, m * (eau ? 0.13 : 0.085) * (0.6 + 0.8 * h(i + 5)), 0, 7); g.fill(); g.globalAlpha = 1; } }
    } g.restore();
  }
  // La bulle : ce qui est dit, mot après mot, avec le micro qui réagit à la voix.
  function bulle(j, s) {
    const a = borne((s - 0.02) / 0.1) * borne((FINI + 0.1 - s) / 0.15); if (a <= 0) return; const G = MOTS.filter((m) => m[1] <= s), grp = G.length ? G[G.length - 1][2] : 0, L = MOTS.filter((m) => m[2] === grp), y = 1352; g.save(); g.globalAlpha = a; g.translate(W / 2, y); const n = 76; police(n); let l = L.map((m) => g.measureText(m[0]).width), e = 20, tot = l.reduce((x, z) => x + z, 0) + e * (L.length - 1); const max = 760, q = Math.min(1, max / tot);
    const large = Math.max(520, tot * q) + 190, dit = L.some((m) => s > m[1] - 0.05 && s < m[1] + 0.42), force = dit ? 0.55 + 0.45 * Math.abs(Math.sin(s * 19) * Math.sin(s * 7.3)) : 0.08; g.shadowColor = "rgba(0,0,0,.45)"; g.shadowBlur = 34; g.shadowOffsetY = 10; g.fillStyle = "#fffdf4"; rond(-large / 2, -76, large, 152, 76); g.fill(); g.shadowColor = "transparent";
    const mx = -large / 2 + 76; g.fillStyle = `rgba(47,143,74,${0.16 + 0.14 * force})`; g.beginPath(); g.arc(mx, 0, 52 + 22 * force, 0, 7); g.fill(); g.fillStyle = "#2f8f4a"; g.beginPath(); g.arc(mx, 0, 50, 0, 7); g.fill(); g.strokeStyle = g.fillStyle = "#fff"; g.lineWidth = 6; g.lineCap = "round"; rond(mx - 11, -28, 22, 36, 11); g.fill(); g.beginPath(); g.arc(mx, -4, 21, 0.15, Math.PI - 0.15); g.stroke(); g.beginPath(); g.moveTo(mx, 18); g.lineTo(mx, 28); g.stroke();
    let x = mx + 74; g.textAlign = "left"; g.textBaseline = "middle"; police(n * q); L.forEach((m, i) => { if (m[1] <= s) { const k = rebond((s - m[1]) / 0.12), neuf = s < m[1] + 0.32; g.fillStyle = neuf ? "#2f8f4a" : "#17301b"; g.save(); g.translate(x, 4); g.scale(1, 0.7 + 0.3 * k); g.fillText(m[0], 0, 0); g.restore(); } x += l[i] * q + e * q; }); g.restore();
  }
  // L'adresse s'écrit (jamais en entier : seule la commune se lit), puis on plonge.
  function adresse(j, u) {
    if (!j.flou) { debut(j, j.plan.accroche[1] - 0.01, 0); const p = document.createElement("canvas"); p.width = 72; p.height = 128; const c = p.getContext("2d"); c.imageSmoothingQuality = "high"; c.drawImage(j.brut, 0, 0, 72, 128); j.flou = p; }
    g.imageSmoothingQuality = "high"; g.drawImage(j.flou, -30, -53, W + 60, H + 106); g.fillStyle = "rgba(6,16,10,.38)"; g.fillRect(0, 0, W, H); texte("Il suffit", W / 2, 330, 108); texte("de votre adresse", W / 2, 450, 108, { max: 980, c: "#ffd84d" });
    const k = 1 - Math.pow(1 - borne(u / 0.2), 3), y = 600 + (1 - k) * 900, z = telephone(j.ecrans.adresse, y, 0), v = `•• rue •••••••, ${j.t.ville}`, n = Math.floor(v.length * borne((u - 0.14) / 0.58)); if (!z) return;
    let q = 17; police(q * z.e, 500); const l = g.measureText(v).width / z.e; if (l > 268) q *= 268 / l; texte(v.slice(0, n), z.x + 58 * z.e, z.y + 120.5 * z.e, q * z.e, { c: "#17301b", al: "left", ombre: 0, p: 500 });
    if (u < 0.75 && (u * 8) % 1 < 0.6) { police(q * z.e, 500); g.fillStyle = "#2f8f4a"; g.fillRect(z.x + 60 * z.e + g.measureText(v.slice(0, n)).width, z.y + 109 * z.e, 5, 23 * z.e); }
    const o = (u - 0.76) / 0.2; if (o > 0) { g.save(); g.globalAlpha = borne(1.6 - o); g.strokeStyle = "#ffd84d"; g.lineWidth = 12; const m = doux(o) * 26; rond(z.x + 42 * z.e - m, z.y + 95 * z.e - m, 306 * z.e + 2 * m, 50 * z.e + 2 * m, 30 + m); g.stroke(); g.restore(); }
  }
  // Un téléphone, avec une vraie capture de l'appli (936 pixels de large pour 390 points). y : le haut de l'appareil ; glisse : ce qu'on a fait défiler, en points ; suivant : la capture qui pousse l'autre de côté (0 à 1).
  function telephone(im, y, glisse, suivant, part = 0) {
    if (!im) return null; const l = 900, x = (W - l) / 2, b = 15, e = (l - 2 * b) / 390, haut = 62, h = H + 200 - y; g.save(); g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 60; g.shadowOffsetY = 12; g.fillStyle = "#101512"; rond(x, y, l, h, 84); g.fill(); g.restore();
    g.save(); rond(x + b, y + b, l - 2 * b, h, 70); g.clip(); g.fillStyle = "#f5f6f1"; g.fillRect(x + b, y + b, l - 2 * b, h); g.imageSmoothingQuality = "high";
    const mettre = (i, dx, d) => g.drawImage(i, x + b + dx, y + b + haut - d * e, l - 2 * b, ((l - 2 * b) * i.naturalHeight) / i.naturalWidth), p = doux(part); mettre(im, -p * l, glisse); if (suivant && p > 0) mettre(suivant, (1 - p) * l, 0);
    g.fillStyle = "#f5f6f1"; g.fillRect(x + b, y + b, l - 2 * b, haut - 6); g.fillStyle = "#101512"; rond(W / 2 - 105, y + 28, 210, 34, 17); g.fill(); g.restore(); return { x: x + b, y: y + b + haut, e };
  }
  const centreZ = (j, w) => { const p = j.pyr[j.pyr.length - 1], q = tourne([p.x, p.y], j.a), f = borne((w - 4000) / 1.15e6); return [(q[0] - j.K.x - j.K.l / 2) * f, (q[1] - j.K.y - j.K.w / 2) * f]; };
  function zoom(j, u) {
    const T = cadreT(j), e = doux(u) * 0.75 + u * 0.25, w = Math.exp(Math.log(1.11e6) + (Math.log(T.w) - Math.log(1.11e6)) * e), an = j.a * doux((u - 0.72) / 0.28); ciel(j, w, ...centreZ(j, w), an, H / 2 + (T.my - H / 2) * doux((u - 0.6) / 0.4));
    voile(0.55 * doux(u * 4)); g.save(); g.globalAlpha = doux(u * 5); texte("📍 " + j.lieu, W / 2, 262, 72, { max: 940 }); g.restore(); const km = (w * 1.78) / 1000; g.save(); g.globalAlpha = doux((0.93 - u) * 8); texte(km > 10 ? `${mil(km)} km d'altitude` : km > 1 ? `${km.toFixed(1).replace(".", ",")} km d'altitude` : `${mil(km * 1000)} m d'altitude`, W / 2, 352, 42, { p: 600 }); g.restore();
  }
  function tracer(P, E, k) { // un contour qui se dessine
    const Q = [...P, P[0]].map((q) => E(...q)); let L = 0; const d = Q.slice(1).map((q, i) => { const x = Math.hypot(q[0] - Q[i][0], q[1] - Q[i][1]); L += x; return x; }); let r = L * k; g.beginPath(); g.moveTo(...Q[0]); for (let i = 0; i < d.length && r > 0; i++) { const f = Math.min(1, r / d[i]); g.lineTo(Q[i][0] + (Q[i + 1][0] - Q[i][0]) * f, Q[i][1] + (Q[i + 1][1] - Q[i][1]) * f); r -= d[i]; }
  }
  const remplir = (P, E, c) => { g.beginPath(); P.forEach((q) => g.lineTo(...E(...q))); g.closePath(); g.fillStyle = c; g.fill(); };
  // Ce que l'appli reconnaît : un trait descend sur la photo, tout ce qu'il croise se dessine et se compte.
  const FAM = [["bati", "🏠", "#ff9350", ["maison", "cabanon"]], ["arbre", "🌳", "#9cf06e", ["arbre", "arbuste"]], ["haie", "🌿", "#2fd07c", ["haie"]], ["sol", "🧱", "#a9dcff", ["allee", "terrasse"]], ["eau", "💧", "#2f8dff", ["mare"]], ["cloture", "🚪", "#ffe14d", ["cloture", "portail", "portillon"]]];
  function formesVues(j) { if (j.formes) return j.formes; const rect = (e) => { const a = (e.rot * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), l = e.l / 2, w = Math.max(e.w, 14) / 2; return [[-l, -w], [l, -w], [l, w], [-l, w]].map(([u, v]) => [e.x + u * c - v * s, e.y + u * s + v * c]); }, cercle = (e) => Array.from({ length: 28 }, (_, i) => [e.x + (Math.cos((i * Math.PI) / 14) * e.l) / 2, e.y + (Math.sin((i * Math.PI) / 14) * e.l) / 2]);
    const F = j.vus.filter((e) => !e.devine).map((e) => { const P = e.P || (/^arb/.test(e.type) ? cercle(e) : rect(e)), c = cadreForme(P); return { P, S: aireForme(P) / 1e4, L: e.l / 100, f: FAM.findIndex((x) => x[3].includes(e.type)), type: e.type, x: c.x + c.l / 2, y: c.y + c.w / 2 }; }).filter((e) => e.f >= 0), som = (f, k) => F.filter((e) => e.f === f).reduce((s, e) => s + e[k], 0), nb = (f, t) => F.filter((e) => e.f === f && (!t || e.type === t)).length, s = (n) => (n > 1 ? "s" : "");
    const M = F.filter((e) => e.type === "maison").reduce((a, e) => a + e.S, 0), T = [[0, `Maison ${mil(M)} m²`], [1, `${nb(1)} arbre${s(nb(1))}`], [2, `${mil(som(2, "L"))} m de haie`], [3, `Allées ${mil(som(3, "S"))} m²`], [4, "Piscine"], [5, `Clôture ${mil(som(5, "L"))} m`]].filter(([f]) => nb(f)); return (j.formes = { F, T, ordre: F.map((e) => e.y).sort((a, b) => a - b) }); }
  function vois(j, u) {
    const T = cadreT(j), E = ciel(j, T.w * (1 - 0.03 * doux(u)), 0, 0, j.a, T.my), { F, T: textes } = formesVues(j), y0 = E(0, 0)[1] - 60, y1 = E(0, j.K.w * 100)[1] + 60, ligne = y0 + (y1 - y0) * doux((u - 0.03) / 0.62);
    g.save(); g.beginPath(); g.rect(0, 0, W, H); j.pts.forEach((q, i) => g[i ? "lineTo" : "moveTo"](...E(...q))); g.closePath(); g.fillStyle = `rgba(6,16,8,${0.5 * doux(u / 0.12)})`; g.fill("evenodd"); g.restore();
    g.lineJoin = g.lineCap = "round"; const k0 = doux(u / 0.16); g.lineWidth = 14; g.strokeStyle = "rgba(0,0,0,.35)"; tracer(j.pts, E, k0); g.stroke(); g.lineWidth = 8; g.strokeStyle = "#ffd84d"; tracer(j.pts, E, k0); g.stroke();
    for (const e of [...F].sort((a, b) => b.S - a.S)) { const c = E(e.x, e.y), q = (ligne - c[1]) / 110; if (q <= 0) continue; const k = 1 + 0.3 * (1 - borne(q)) ** 2, P = e.P.map((p) => { const z = E(...p); return [c[0] + (z[0] - c[0]) * k, c[1] + (z[1] - c[1]) * k]; }), vif = borne(1.3 - q * 0.5); g.beginPath(); P.forEach((p) => g.lineTo(...p)); g.closePath(); g.globalAlpha = borne(q * 2) * (0.36 + 0.4 * vif); g.fillStyle = FAM[e.f][2]; g.fill(); g.globalAlpha = borne(q * 2); g.lineWidth = 5; g.strokeStyle = FAM[e.f][2]; g.stroke(); g.globalAlpha = 1; }
    if (u > 0.03 && u < 0.68) { const a = borne((0.68 - u) * 16), d = g.createLinearGradient(0, ligne - 190, 0, ligne); d.addColorStop(0, "rgba(255,240,150,0)"); d.addColorStop(1, `rgba(255,240,150,${0.42 * a})`); g.fillStyle = d; g.fillRect(0, ligne - 190, W, 190); g.fillStyle = `rgba(255,250,214,${a})`; g.fillRect(0, ligne - 4, W, 8); }
    voile(0.68); titre("L'appli reconnaît votre jardin", textes.map(([f]) => ["maison", "arbres", "haies", "allées", "piscine", "clôture"][f]).join(", "), 1); const n = textes.length + 1; [["#ffd84d", "📐", `Terrain ${mil(j.t.S)} m²`], ...textes.map(([f, t]) => [FAM[f][2], FAM[f][1], t])].forEach(([c, e, t], i) => { const k = rebond((u - 0.14 - (i * 0.6) / n) / 0.1); if (k <= 0) return; const x = i % 2 ? 792 : 288, y = 1370 + Math.floor(i / 2) * 104; g.save(); g.translate(n % 2 && i === n - 1 ? W / 2 : x, y); g.scale(k, k); g.fillStyle = "#fffdf4"; g.shadowColor = "rgba(0,0,0,.45)"; g.shadowBlur = 20; rond(-240, -43, 480, 86, 26); g.fill(); g.shadowColor = "transparent"; g.fillStyle = c; rond(-240, -43, 18, 86, [26, 0, 0, 26]); g.fill(); texte(`${e} ${t}`, 8, 2, 42, { c: "#17301b", ombre: 0, p: 700, max: 430 }); g.restore(); });
  }
  const cadreP = (j) => { const Z = etendue([...j.S.planches.map(boite), ...j.posees.filter((o) => j.dites || o.type !== "arbre").map(boite)]), l = Z.l / 100 + 2, w = Z.w / 100 + 2; return { w: Math.min(cadreT(j).w, Math.max((l * W) / 940, (w * W) / 900)), x: (Z.x + Z.l / 2) / 100 - j.K.l / 2, y: (Z.y + Z.w / 2) / 100 - j.K.w / 2, my: 850 }; };
  function creation(j, u) {
    if (!j.finVois) { vois(j, 0.999); const p = document.createElement("canvas"); p.width = W; p.height = H; p.getContext("2d").drawImage(g.canvas, 0, 0, W, H); j.finVois = p; } // la scène d'avant s'efface en un quart de seconde
    const T = cadreT(j), P = cadreP(j), e = doux((u - 0.02) / 0.3), w = Math.exp(Math.log(T.w) + (Math.log(P.w) - Math.log(T.w)) * e), E = ciel(j, w, P.x * e, P.y * e, j.a, T.my + (P.my - T.my) * e), s = (W / w) / 100, D = j.dessin; // s : pixels par cm
    g.lineWidth = 7; g.strokeStyle = "rgba(255,216,77,.9)"; tracer(j.pts, E, 1); g.stroke(); const L = [...j.posees.filter((o) => o.type !== "arbre"), ...j.S.planches, ...j.posees.filter((o) => o.type === "arbre")], pas = 0.62 / L.length;
    L.forEach((o, i) => { const q = (u - 0.2 - i * pas) / 0.1; if (q <= 0) return; const k = rebond(q), l = (o.cols ? o.cols * 25 : o.l) + 6, h = (o.cols ? o.rows * 25 : o.w) + 6, [x, y] = E(o.x, o.y), a = ((o.rot || 0) * Math.PI) / 180, r0 = D.de(o.x, o.y), z = D.de(o.x + 100, o.y)[0] - r0[0], f = (100 * s) / z;
      g.save(); g.translate(x, y - (1 - borne(q)) * 90); g.scale(k, k); g.save(); g.rotate(a); if (o.type === "arbre" || o.rond) { g.beginPath(); g.ellipse(0, 0, (l * s) / 2, (h * s) / 2, 0, 0, 7); } else rond((-l * s) / 2, (-h * s) / 2, l * s, h * s, 5); g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 24 * (1.4 - borne(q) * 0.6); g.shadowOffsetY = 8; g.fillStyle = "#5a4630"; g.fill(); g.shadowColor = "transparent"; g.clip(); g.rotate(-a); g.drawImage(D, -r0[0] * f, -r0[1] * f, D.width * f, D.height * f); g.restore(); g.restore(); });
    voile(0.65); const n = L.filter((o, i) => o.cols && u > 0.2 + i * pas).length; if (u < 0.3) titre("Dites ce que vous aimez", "", doux((0.3 - u) * 14)); else titre("Elle dessine votre potager", n ? `${n} planche${n > 1 ? "s" : ""}, ${j.ids.length} légumes` : "", doux((u - 0.3) * 14));
    const id = j.ids.slice(0, 12), c6 = Math.min(6, id.length); g.save(); g.globalAlpha = borne((0.985 - u) / 0.05); if (u < 0.985) id.forEach((q, i) => { const k = rebond((u - 0.03 - i * 0.018) / 0.08), im = j.vig[q]; if (k <= 0 || !im) return; const x = W / 2 + ((i % c6) - (c6 - 1) / 2) * 150, y = 1400 + Math.floor(i / c6) * 146, z = 124 * k; g.fillStyle = "#fffdf4"; g.beginPath(); g.arc(x, y, z * 0.55, 0, 7); g.fill(); g.drawImage(im, x - z / 2, y - z / 2, z, z); }); g.restore();
    const av = 1 - (u * (j.plan.creation[1] - j.plan.creation[0])) / 0.25; if (av > 0) { g.save(); g.globalAlpha = av; g.drawImage(j.finVois, 0, 0, W, H); g.restore(); }
  }
  // La caméra : au-dessus, pile comme la photo ; puis elle descend et tourne autour du potager toute l'année.
  // Le côté d'où l'on filme : celui où ni arbre ni bâtiment ne passe devant le potager, la maison plutôt au fond.
  function viser(j) {
    const Z = j.Z, zx = (Z.x + Z.l / 2) / 100, zz = (Z.y + Z.w / 2) / 100, m = j.bats[0], a = m ? Math.atan2(zx - m.x / 100, zz - m.y / 100) : 0.4, G = [...j.S.objets.filter((o) => o.type === "arbre").map((o) => [o.x / 100, o.y / 100, o.l / 200 + 0.6, o.l > 350 ? 2.5 : 1.2]), ...j.bats.map((b) => [b.x / 100, b.y / 100, Math.hypot(b.l, b.w) / 260, 2])]; let mieux = null;
    for (let k = -11; k <= 12; k++) for (const sens of [-1, 1]) { const A = { a0: a + (k * Math.PI) / 12, sens }; let n = Math.abs(k) * 0.12 + (sens * a > 0 ? 0.1 : 0); for (let t = 0; t <= 12; t += 0.75) { const c = camera(j, t, null, A), d = c.dist * Math.cos(c.el), X = c.x + Math.sin(c.az) * d, Y = c.z + Math.cos(c.az) * d; for (const [x, y, q, w] of G) { const L = d * d || 1, f = borne(((x - X) * (c.x - X) + (y - Y) * (c.z - Y)) / L), e = Math.hypot(x - X - f * (c.x - X), y - Y - f * (c.z - Y)); if (f < 0.93 && e < q + 0.6) n += w * (1 - (f > 0.6 ? 0.5 : 0)); } } if (!mieux || n < mieux.n) mieux = { ...A, n }; }
    return mieux;
  }
  function camera(j, t, u, A = (j.vise ||= viser(j))) {
    const P = cadreP(j), haut = { dec: 0, az: 0, el: 1.499, dist: (P.w * H) / W / 2 / Math.tan((25 * Math.PI) / 180), x: P.x + j.K.l / 2, z: P.y + j.K.w / 2 + ((P.my - H / 2) / W) * -P.w }, Z = j.Z, R = Math.hypot(Z.l, Z.w) / 200, zx = (Z.x + Z.l / 2) / 100, zz = (Z.y + Z.w / 2) / 100, b = Math.max(8, R * 2.9), q = j.S.planches.reduce((a, p) => (p.serre ? a : Math.hypot(p.x / 100 - zx, p.y / 100 - zz) > Math.hypot(a.x / 100 - zx, a.y / 100 - zz) ? p : a), j.S.planches[0]), pr = [q.x / 100, q.y / 100];
    // Un seul mouvement, sans arrêt ni reprise : elle tourne toujours à la même vitesse, descend vers les légumes au printemps et reprend du champ à la fin.
    const { a0, sens } = A, z0 = a0 + sens * 1.05, tr = z0 > Math.PI ? -2 * Math.PI : z0 < -Math.PI ? 2 * Math.PI : 0, k = t / 12, o1 = Math.sin(Math.PI * borne(k)) ** 2, o2 = 0.45 * o1;
    const c = { az: a0 + tr + sens * (1.05 - 2.2 * k), dec: -0.135, el: 0.6 - 0.24 * o1, dist: b * (1.04 - 0.42 * o1), x: zx + (pr[0] - zx) * o2, z: zz + (pr[1] - zz) * o2 }; if (u == null) return c; const m = doux(u), o = {}; for (const k in c) o[k] = haut[k] + (c[k] - haut[k]) * m; return o;
  }
  function troisD(j, dt, c, t, libre) { j.vague.oeil(c); if (!libre) { poserUnAUn(j, null); const U = j.vague.U, nu = borne(Math.abs(t - 6.3) / 4 - 0.35); U.uOnde.value.z = U.uOndeP.value.z = 999; U.uDans.value = 0; U.uHaut.value = RELIEF.bas; U.uTout.value = 1; U.uGris.value = 0.3 * nu; U.uLum.value = 1.14 - 0.14 * nu; const [p, q, k] = j.tempsA(t); U.uBlanc.value = 0.8 * ((p.signe === "snow" ? 1 - k : 0) + (q.signe === "snow" ? k : 0)); } V3.meteo(...(libre ? [BEAU, BEAU, 0] : j.tempsA(t))); j.brut = V3.image(dt, c, t); g.imageSmoothingQuality = "high"; g.drawImage(j.brut, 0, 0, W, H); }
  // Avant le film : tout ce que l'année montrera est dessiné une fois à l'abri des regards, pour que rien ne se prépare en route ; et la finesse se règle sur la vitesse de l'appareil.
  function chauffer(j) {
    V3.ciels([BEAU, ...j.temps]); j.nettete = Math.min(2, Math.max(1.25, devicePixelRatio || 1)); V3.nettete(j.nettete); const voir = (t) => { V3.meteo(...j.tempsA(t)); V3.image(0.016, camera(j, t), t); V3.attendre(); }; for (let m = 0; m < 12; m++) voir(m + 0.5);
    for (let k = 0; k < 5 && j.nettete > 0.8; k++) { const h = performance.now(); for (let i = 0; i < 3; i++) voir(6.4 + i * 0.02); if ((performance.now() - h) / 3 < 19) break; V3.nettete((j.nettete *= 0.8)); }
  }
  function saisons(j, t, dt, u, bascule) {
    if (bascule) { const m = doux((u - 0.05) / 0.25); if (m < 1) creation(j, 1); g.save(); g.globalAlpha = m; const c = camera(j, ((u - 1) * (j.plan.bascule[1] - j.plan.bascule[0]) * 12) / (j.plan.saisons[1] - j.plan.saisons[0]), borne((u - 0.3) / 0.7)); if (m > 0) troisD(j, dt, c, 0); g.restore(); voile(0.6); if (u > 0.5) titre("Et vous voyez toute l'année", "", doux((u - 0.5) * 6) * doux((1 - u) * 8)); return; }
    troisD(j, dt, camera(j, t), t); voile(0.72); const m = Math.min(11, Math.floor(t)), f = t - m, ic = { snow: "❄️", rain: "🌧️", fog: "☁️", partlycloudy: "⛅", clearsky: "☀️" }, nom = (i) => MOIS[i][0].toUpperCase() + MOIS[i].slice(1);
    // les légumes : ce qu'on plante (étiquette blanche), ce qu'on récolte (étiquette jaune), au-dessus de leur planche
    const montre = (e, dt0, h) => { const k = (t - e.t) / (dt0 * 1.55); if (k < 0 || k > 1) return null; const [x, y, v] = V3.ou(e.p.x / 100, h, e.p.y / 100); const bord = v ? Math.min(borne((x + 0.02) / 0.06), borne((1.02 - x) / 0.06), borne((y - 0.2) / 0.04), borne((0.5 - y) / 0.04)) : 0; return bord > 0 ? [borne(x * W, 190, W - 190), y * H, k, bord] : null; }, pris = [], place = (x, y, e) => { let z = Math.max(450, y), n = 0; const libre = () => !pris.some(([a, b]) => Math.abs(a - x) < 350 && Math.abs(b - z) < 78); while (!libre() && z > 530 && n++ < 9) z -= 80; while (!libre() && n++ < 20) z += 80; pris.push([x, z]); const d = z - Math.max(450, y); e.dec = e.vu === j.tour ? e.dec + (d - e.dec) * (1 - Math.exp(-dt * 9)) : d; e.vu = j.tour + 1; return Math.max(450, y) + e.dec; }; j.tour = (j.tour || 0) + 1; // une étiquette glisse vers sa place, elle ne saute pas
    for (const e of j.film.pousses) { const q = montre(e, 0.85, 0.5); if (q) pastille(q[0], place(q[0], q[1], e), (e.suite ? "puis " + court(e.c).toLowerCase() : court(e.c)), { n: 34, im: j.vig[e.c.idb], k: rebond(q[2] * 5), a: doux((1 - q[2]) * 5) * q[3] }); }
    for (const e of j.film.cueilles) { const q = montre(e, 0.75, 0.9); if (q) pastille(q[0], place(q[0], q[1] - q[2] * 60, e), `+${e.kg >= 9.5 ? mil(e.kg) : e.kg.toFixed(1).replace(".", ",")} kg`, { n: 42, fond: "#ffd84d", im: j.vig[e.c.idb], k: rebond(q[2] * 6), a: doux((1 - q[2]) * 5) * q[3] }); }
    // le mois : l'ancien monte et s'efface pendant que le suivant arrive
    const mois = (i, dy, a) => { if (a <= 0 || i > 11) return; g.save(); g.globalAlpha = a; texte(nom(i), 70, 196 + dy, 92, { al: "left" }); texte(`${ic[j.temps[i].signe]} ${Math.round(j.C.t[i] / 10)} °C · ${j.C.j[i]} jours de pluie`, 74, 274 + dy * 0.6, 38, { al: "left", p: 600, max: 620 }); g.restore(); }, kr = m < 11 ? doux((f - 0.8) / 0.2) : 0; mois(m, -70 * kr, 1 - kr * 1.6); mois(m + 1, 70 * (1 - kr), kr * 1.6 - 0.6);
    raison(j, t); texte(`${mil(j.X.kg(t))} kg`, W - 70, 196, 92, { al: "right", c: "#fff" }); texte(`${mil(j.X.eur(t))} €`, W - 70, 282, 62, { al: "right", c: "#ffd84d" });
    g.fillStyle = "rgba(255,255,255,.3)"; rond(70, 330, W - 140, 12, 6); g.fill(); g.fillStyle = "#ffd84d"; rond(70, 330, Math.max(12, ((W - 140) * t) / 12), 12, 6); g.fill(); for (let i = 0; i < 12; i++) { const x = 70 + ((i + 0.5) * (W - 140)) / 12, v = borne(1.6 - Math.abs(t - i - 0.5) * 2.2); texte(MOIS[i][0].toUpperCase(), x, 368, 28, { p: 600 }); if (v > 0) { g.save(); g.globalAlpha = v; texte(MOIS[i][0].toUpperCase(), x, 368, 28 + 8 * v, { c: "#ffd84d", ombre: 0 }); g.restore(); } }
  }
  // Pourquoi l'appli : une raison par saison. Rien qui ne soit dans l'appli.
  const court = (c) => c.nom.split(" (")[0].split(" / ")[0];
  // Quatre raisons de prendre l'appli, chacune avec le vrai écran qui le prouve.
  const RAISONS = [["Prévoir", "prevoir"], ["Anticiper", "anticiper"], ["Récolter plus", "recolter"], ["Plus serein", "serein"]];
  function raison(j, t) {
    const i = Math.min(3, Math.floor(t / 3)), f = t - i * 3, E = (k) => j.ecrans[RAISONS[k]?.[1]], monte = 1 - Math.pow(1 - borne(t / 0.55), 3), part = i < 3 ? borne((f - 2.72) / 0.28) : 0, y = 1085 + (1 - monte) * 900;
    const d = g.createLinearGradient(0, 850, 0, 1110); d.addColorStop(0, "rgba(8,18,8,0)"); d.addColorStop(1, "rgba(8,18,8,.72)"); g.save(); g.globalAlpha = monte; g.fillStyle = d; g.fillRect(0, 850, W, 260); g.fillStyle = "rgba(8,18,8,.72)"; g.fillRect(0, 1110, W, H - 1110); g.restore();
    telephone(E(i), y, 46 * doux((f - 0.7) / 1.9), E(i + 1), part); const k = rebond((f - 0.05) / 0.4), a = i < 3 ? borne((2.95 - f) / 0.14) : 1; if (k > 0 && a > 0) { g.save(); g.globalAlpha = a; g.translate(W / 2, 1000); g.scale(k, k); texte(RAISONS[i][0], 0, 0, 122, { c: "#ffd84d", max: 960 }); g.restore(); }
  }
  function final(j, u, dt) {
    const d = j.plan.fin[1] - j.plan.fin[0], v = 12 / (j.plan.saisons[1] - j.plan.saisons[0]), av = v * 1.6 * (1 - Math.exp((-u * d) / 1.6)), fo = doux((u * d) / 1.1); if (!j.hiver) { j.hiver = document.createElement("canvas"); j.hiver.width = W; j.hiver.height = H; } if (j.brut && !j.finie) { j.finie = true; j.avant = document.createElement("canvas"); j.avant.width = W; j.avant.height = H; j.avant.getContext("2d").drawImage(g.canvas, 0, 0); j.hiver.getContext("2d").drawImage(j.brut, 0, 0, W, H); }
    troisD(j, dt, camera(j, 12 + av), 7.2); if (fo < 1) { g.save(); g.globalAlpha = 1 - fo; g.drawImage(j.hiver, 0, 0); g.restore(); } const am = 1 - (u * d) / 0.28; if (am > 0 && j.avant) { g.save(); g.globalAlpha = am; g.drawImage(j.avant, 0, 0); g.restore(); } g.fillStyle = `rgba(6,16,8,${0.6 * doux(u * 5)})`; g.fillRect(0, 0, W, H); const a = doux(u * 5), v2 = (y, k, dessin) => { if (k <= 0) return; g.save(); g.translate(W / 2, y); g.scale(k, k); dessin(); g.restore(); }; g.save(); g.globalAlpha = a; texte("Ce jardin peut donner", W / 2, 300, 62, { max: 920 }); g.restore();
    const f = 1 - Math.pow(1 - borne((u - 0.02) * 3), 3); v2(530, rebond(u * 5), () => { texte(`${mil(j.X.kg(12) * f)} kg`, 0, -40, 250, { c: "#ffd84d" }); texte("de légumes dans l'année", 0, 124, 58, { p: 700 }); }); v2(850, rebond((u - 0.2) * 5), () => { texte(`soit ${mil(j.X.eur(12))} €`, 0, -30, 116); texte("au prix du bio au marché", 0, 58, 46, { p: 600 }); });
    v2(1090, rebond((u - 0.38) * 5), () => texte("Et chez vous ?", 0, 0, 104, { max: 900 })); if (u > 0.44) pastille(W / 2, 1225, "misterpotager.com", { n: 72, fond: "#ffd84d", k: rebond((u - 0.44) * 5) });
    v2(1375, rebond((u - 0.55) * 5), () => { texte("💬 Votre commune en commentaire", 0, -4, 54, { max: 960 }); texte("le prochain jardin sera peut-être le vôtre", 0, 58, 42, { p: 600, max: 940 }); });
    g.save(); g.globalAlpha = a * 0.8; texte(`${j.lieu}, ${mil(j.surf)} m² de potager. Estimation de l'appli. Photo aérienne : IGN. Météo : Météo-France.${j.voix ? " Voix de synthèse." : ""}`, W / 2, 1520, 26, { p: 500, max: 1000 }); g.restore();
  }
  // Dessine le film à l'instant t (en secondes). dt : temps passé depuis l'image d'avant.
  function dessiner(j, t, dt) {
    const S = j.plan, o = (k) => (t - S[k][0]) / (S[k][1] - S[k][0]); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    if (t < S.accroche[1]) debut(j, t, dt); else if (t < S.adresse[1]) adresse(j, o("adresse")); else if (t < S.zoom[1]) zoom(j, o("zoom")); else if (t < S.vois[1]) vois(j, o("vois")); else if (t < S.creation[1]) creation(j, o("creation")); else if (t < S.bascule[1]) saisons(j, 0, dt, o("bascule"), true); else if (t < S.saisons[1]) saisons(j, o("saisons") * 12, dt, 0, false); else final(j, borne(o("fin")), dt);
    if (t < S.fin[0]) { g.save(); g.globalAlpha = 0.75; texte("Photo aérienne : IGN", W / 2, t >= S.saisons[0] ? 414 : t >= S.adresse[0] && t < S.adresse[1] ? 548 : 1660, 26, { p: 500 }); g.restore(); }
  }
  // Pas trop d'étiquettes à la fois : par mois, les plus grosses récoltes et les plantations les plus parlantes.
  function trier(j) { const par = (L, n, poids) => { const M = {}; for (const e of L) (M[Math.floor(e.t)] ||= []).push(e); return Object.values(M).flatMap((l) => { const vus = new Set(); return l.sort((a, b) => poids(b) - poids(a)).filter((e) => !vus.has(e.c.idb) && vus.add(e.c.idb)).slice(0, n); }).map((e, i) => ({ ...e, t: Math.floor(e.t) + ((i * 0.61803) % 1) * 0.97 })).sort((a, b) => a.t - b.t); }; return { cueilles: par(j.X.cueilles, 2, (e) => e.kg), pousses: par(j.X.pousses, 1, (e) => (e.suite ? 9 : 1)) }; }
  // Les instants du film, pour que chaque son tombe sur son image : ce que l'appli reconnaît (part de la scène) et les étiquettes de l'année qu'on voit vraiment (mois, et place à l'écran).
  function oeil(c, x, y, z) { // le calcul de la caméra de la 3D (vue3d.js, placer), sans rien dessiner
    const cy = 0.3 + 1.3 * Math.max(0, 1 - c.el / 0.6), se = Math.sin(c.el), ce = Math.cos(c.el), sa = Math.sin(c.az), ca = Math.cos(c.az), d = [x - c.x - c.dist * ce * sa, y - cy - c.dist * se, z - c.z - c.dist * ce * ca], av = -d[0] * ce * sa - d[1] * se - d[2] * ce * ca, k = 1 / (av * Math.tan((25 * Math.PI) / 180));
    return [(1 + ((d[0] * ca - d[2] * sa) * k * H) / W) / 2, (1 - (-d[0] * se * sa + d[1] * ce - d[2] * se * ca) * k) / 2 + c.dec, av > 0];
  }
  function instants(j) {
    const T = cadreT(j), s = W / T.w, y = (cm) => T.my + (cm / 100 - j.K.w / 2) * s, y0 = y(0) - 60, y1 = y(j.K.w * 100) + 60, part = (v) => { let a = 0, b = 1; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (doux(m) < v) a = m; else b = m; } return a; };
    const vus = formesVues(j).F.map((e) => ({ u: 0.03 + 0.62 * part((y(e.y) + 55 - y0) / (y1 - y0)), type: e.type, S: e.S, x: 0.5 + ((e.x / 100 - j.K.l / 2) * s) / W })).sort((a, b) => a.u - b.u);
    const vues = (L, duree, h) => L.flatMap((e) => { for (let t = e.t; t < e.t + duree * 0.6; t += 0.03) { const [x, v, ok] = oeil(camera(j, t), e.p.x / 100, h, e.p.y / 100); if (ok && x > 0 && x < 1 && v > 0.21 && v < 0.49) return [{ t, x, kg: e.kg || 0, suite: !!e.suite, idb: e.c.idb }]; } return []; });
    return { vus, plante: vues(j.film.pousses, 1.32, 0.5), cueille: vues(j.film.cueilles, 1.16, 0.9), planches: j.S.planches.map((p) => ({ x: p.x / 100 / j.K.l, y: p.y / 100 })), noms: formesVues(j).T.map(([f]) => FAM[f][0]), parole: j.dites && { mots: [0, 1, 2, 3, 4].map((k) => MOTS.find((m) => m[2] === k)[1]), chutes: chutes(j).map((c) => ({ t: c.t, type: c.type })), fini: FINI } };
  }
  function installer(j) { g = $("#film").getContext("2d", { alpha: false }); j.plan = decouper(j); j.film ||= trier(j); j.finie = false; j.nVus = formesVues(j).T.length + 1; j.nCreation = [...j.posees.filter((o) => o.type !== "arbre").map((o) => o.type), ...j.S.planches.map(() => "planche"), ...j.posees.filter((o) => o.type === "arbre").map(() => "arbre")]; j.instants = instants(j); V3.nettete(j.nettete); }
  // Le son se réveille dans le geste même, sinon l'iPhone le refuse ; il passe même téléphone en silencieux, puisqu'on vient ici pour faire une vidéo.
  let ctx = null; function reveiller() { if ($("#sSon").value === "0") return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { if (navigator.audioSession) navigator.audioSession.type = "playback"; ctx ||= new C(); ctx.resume().catch(() => {}); SONS.charger(ctx); } catch { ctx = null; } }
  async function jouer(garder) {
    if (!J || occupe) return; const j = J; installer(j); stop = false; $("#simu").className = "joue"; let enr = null, couper = null; const morceaux = [], son = ctx && $("#sSon").value !== "0" ? ctx : null;
    if (son) await Promise.race([Promise.all([SONS.charger(son), son.resume().catch(() => {})]), dodo(3000)]); const parle = !!son && son.state === "running" && SONS.prets() > 0; let prise = null;
    if (garder) { const T = ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1.640028,opus", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"].find((x) => window.MediaRecorder && MediaRecorder.isTypeSupported(x)); if (T) { const f = $("#film").captureStream(30); if (parle) { prise = son.createMediaStreamDestination(); prise.stream.getAudioTracks().forEach((p) => f.addTrack(p)); } enr = new MediaRecorder(f, { mimeType: T, videoBitsPerSecond: 14e6, audioBitsPerSecond: 160000 }); enr.ondataavailable = (e) => e.data.size && morceaux.push(e.data); enr.type = T; } }
    dessiner(j, 0, 0); if (enr) enr.start(1000); let t = 0, dernier = 0, lent = 0, t0 = 0;
    if (parle) { t0 = son.currentTime + 0.12; const sortie = son.createGain(); sortie.connect(son.destination); if (prise) sortie.connect(prise); couper = SONS.poser(son, sortie, j, t0); }
    // Avec le son, c'est lui qui donne l'heure : image et bruitages ne se décalent jamais.
    await new Promise((fini) => { const tour = (h) => { if (stop) return fini(); const dt = dernier ? Math.min(0.25, (h - dernier) / 1000) : 0; dernier = h; if (parle && son.state === "running") t = Math.max(t, son.currentTime - t0); else t += Math.min(enr ? 0.25 : 0.1, dt); if (t > j.plan.bascule[1] && dt > 0.06) { if (++lent > 30 && j.nettete > 0.7) { lent = 0; V3.nettete((j.nettete *= 0.8)); } } dessiner(j, Math.min(t, j.plan.total - 0.001), dt); if (t >= j.plan.total) return fini(); requestAnimationFrame(tour); }; requestAnimationFrame(tour); });
    if (stop && couper) couper(); if (enr) { const f = new Promise((r) => { enr.onstop = r; }); enr.stop(); await f; } if (stop) return; $("#simu").className = "fini"; if (enr) donner(new Blob(morceaux, { type: enr.type.split(";")[0] }), j); else if (garder) $("#sVideo").textContent = "Filmez l'écran : cet appareil ne sait pas garder la vidéo";
  }
  function donner(b, j) { const f = new File([b], `potager-${j.t.ville.normalize("NFD").replace(/[^a-zA-Z]+/g, "-").toLowerCase()}.${/mp4/.test(b.type) ? "mp4" : "webm"}`, { type: b.type }), v = $("#sVideo"); v.textContent = "Enregistrer le fichier"; v.onclick = async () => { if (navigator.canShare?.({ files: [f] }) && matchMedia("(pointer: coarse)").matches) { try { await navigator.share({ files: [f] }); } catch { /* annulé */ } } else { const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); } v.textContent = "Garder la vidéo"; v.onclick = () => { reveiller(); jouer(true); }; }; }
  window.SIMU.essais = { preparer: async () => (J = await preparer()), installer: () => installer(J), dessiner: (t, dt) => dessiner(J, t, dt), jeu: () => J, son: () => SONS.rendre(J) };
  document.addEventListener("DOMContentLoaded", page);
})();
