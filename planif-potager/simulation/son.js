"use strict";
/* Les sons du film (page de simulation) : de vrais enregistrements libres de droits (simulation/sons/, docs/SOURCES.md, recette docs/film-sons.py).
   Une seule règle, demandée par l'utilisateur (2026-12-27) : on entend ce qu'on voit, au moment où on le voit. Une porte pour la maison, une cisaille pour la haie, des pas dans la neige en janvier.
   Rien pour habiller : ni clic, ni note, ni bruit posé sur un titre ou une page. Si une chose à l'écran n'a pas de bruit à elle, elle se tait. Et pas trop fort, sauf deux moments voulus énormes (2026-12-27 : « des sons impactants, mémorables, qui scotchent ») : la maison qui sort de terre et la plongée sur la parcelle. Montée, un dixième de seconde de vide, choc.
   partition(j) dit quoi jouer et quand, en secondes du film (j.instants, calculé par simu.js, dit quand les choses se voient) ; poser(...) le programme dans un AudioContext (écoute, vidéo gardée) ou un OfflineAudioContext (essais). */
const SONS = (() => {
  const FONDS = ["jardin", "vent", "pluie", "grillons", "marche"], B = {}; let charge = null;
  // Les bruits : [combien de prises, durée]. Une prise tous les (durée + 0,15 s) dans le fichier, l'attaque 0,02 s après le début.
  const BRUITS = { craque: [1, 1.07], maison: [1, 2], jaillit: [1, 1.3], arret: [1, 0.5], pique: [1, 1.5], atterrit: [1, 1.1], arbre: [1, 1], patates: [1, 0.95], saisie: [1, 0.87], ruban: [1, 0.6], porte: [1, 0.8], cisaille: [1, 1.2], gravier: [1, 0.95], portillon: [1, 0.8], croque: [1, 0.7], vitre: [1, 0.65], eau: [2, 0.95], pelle: [6, 0.45], poule: [1, 1.6],
    neige: [1, 3.4], graines: [3, 0.6], casse: [5, 0.28], coupe: [5, 0.65], merle: [3, 2.6], coucou: [2, 0.75], bourdon: [1, 1.4], corneille: [1, 2.2], pieces: [1, 0.85], toc: [1, 0.75],
    voix: [5, 2], pose: [1, 1.3], tronc: [1, 0.9], planches: [1, 1.1], affole: [1, 1.1], plouf: [1, 1.3] };
  const base = (document.currentScript?.src || "simulation/son.js").replace(/son\.js.*/, "sons/"), borne = (x) => Math.max(0, Math.min(1, x)), cloche = (t, m, l) => Math.exp(-Math.pow((t - m) / l, 2));
  const charger = (ctx) => (charge ||= Promise.all([...FONDS, ...Object.keys(BRUITS)].map(async (n) => { try { const r = await fetch(`${base}${n}.mp3`); if (r.ok) { const o = await r.arrayBuffer(); B[n] = await new Promise((f, g) => ctx.decodeAudioData(o, f, g)); } } catch { /* un son manque : le film continue */ } })).then(() => { if (!Object.keys(B).length) charge = null; }));
  // Le geste de chaque récolte : on casse un fruit net sur sa tige, on déterre une racine à la bêche, on coupe les feuilles.
  const recolte = (id) => (/tomat|courg|concomb|cornich|haric|pois|feve|fève|poivr|piment|auberg|mais|maïs|potir|melon|frais/.test(id) ? "casse" : /carot|radis|better|navet|panais|terre|ail|oignon|echal|échal|poireau|celeri|céleri/.test(id) ? "pelle" : "coupe");
  const seme = (id) => /pois|haric|feve|fève|carot|radis|better|navet|panais|epinard|épinard|mache|mâche|roquet/.test(id); // semé en place (des graines), sinon planté (un coup de bêche)
  function partition(j) {
    const S = j.plan, I = j.instants, L = [], D = {}, rang = {}, a = (k, u) => S[k][0] + (S[k][1] - S[k][0]) * u, s = (t) => a("saisons", t / 12), fond = (n, t, v) => (D[n] ||= []).push([t, n === "jardin" ? v * 0.5 : v]);
    // un bruit, l'attaque à l'instant t (0,02 s de marge dans le fichier, 0,006 s de retard du compresseur) ; x : sa place à l'écran ; vers : où il finit ; d : coupé en fondu après d secondes ; n° de prise à tour de rôle
    const bruit = (t, n, v, { x = 0.5, vers = x, d = 0, i } = {}) => { const [c, l] = BRUITS[n], k = i ?? (rang[n] = ((rang[n] ?? -1) + 1) % c), p = (z) => (z - 0.5) * 1.1; L.push({ t: t - 0.026, n, i: k, v, p: p(x), vers: p(vers), d: d ? Math.min(d, l + 0.02) : l + 0.02, coupe: !!d }); };
    const VU = 0.05; // une étiquette se voit vraiment un vingtième de seconde après sa première image

    // l'ouverture où l'on parle à son jardin : on dit la chose, elle tombe du ciel avec son bruit à elle (la serre de métal et de verre, les trois arbres un par un, le poulailler de planches et ses poules, la mare), puis tout le potager jaillit
    if (j.dites) {
      const { mots, chutes, fini } = I.parole; if (j.voix) mots.forEach((t, k) => bruit(t, "voix", 1.5, { i: k, d: 1.4 })); bruit(0.02, "craque", 0.1, { d: 1.02 });
      let na = 0; for (const c of chutes) { if (c.type === "serre") bruit(c.t, "pose", 0.62, { d: 0.62 }); else if (c.type === "arbre") { const x = [0.3, 0.7, 0.5][na++ % 3]; bruit(c.t, "tronc", 0.5, { x, d: na < 3 ? 0.3 : 0.45 }); } else if (c.type === "poulailler") { bruit(c.t, "planches", 0.6, { d: 0.42 }); bruit(c.t + 0.16, "affole", 0.8, { x: 0.6, d: 0.5 }); } else if (c.type === "mare") bruit(c.t, "plouf", 0.62); }
      bruit(fini + 0.05, "arbre", 0.9, { x: 0.35, vers: 0.65 }); bruit(fini + 0.03, "pelle", 0.7, { x: 0.35 }); bruit(fini + 0.24, "pelle", 0.6, { x: 0.65 });
      fond("jardin", 0, 0); fond("jardin", 1.3, 0.12); fond("jardin", fini, 0.16); fond("jardin", fini + 0.5, 0.5); fond("vent", 0, 0);
    } else {
    // l'ouverture : la terre et le bois craquent dès la première image, de plus en plus fort ; un vide ; la maison s'abat sur son terrain ; le potager jaillit ; tout s'arrête net sur « ? »
    bruit(0.01, "craque", 0.3); bruit(1.2, "maison", 0.64, { d: 0.85 }); bruit(2.85 - 1.3, "jaillit", 0.42, { x: 0.4, vers: 0.6 }); bruit(2.86, "arret", 0.4);
    fond("jardin", 0, 0); fond("jardin", 2.95, 0); fond("jardin", 3.15, 0.5); fond("vent", 0, 0); }
    // l'adresse : on l'entend se taper
    fond("jardin", a("adresse", 0), 0.3); fond("jardin", a("adresse", 0.1), 0); bruit(a("adresse", 0.15), "saisie", 1.3);
    // la plongée depuis l'espace : un avion en piqué et le vent, de plus en plus aigus ; un vide ; on percute la parcelle, puis le silence du jardin
    const vide = a("zoom", 1) - 0.11; bruit(vide - 1.5, "pique", 0.36); bruit(a("zoom", 1), "atterrit", 0.72, { d: 0.5 });
    fond("jardin", a("zoom", 0.06), 0); fond("jardin", a("vois", 0.05), 0); fond("jardin", a("vois", 0.2), 0.42); fond("jardin", a("vois", 0.6), 0.36); fond("jardin", a("creation", 0.2), 0.3); fond("vent", a("bascule", 0), 0);
    // ce que l'appli reconnaît : le mètre ruban pour le terrain, puis le bruit de chaque chose quand son étiquette arrive
    const nb = I.noms.length + 1, quand = (i) => a("vois", 0.14 + (i * 0.6) / nb) + VU; bruit(quand(0), "ruban", 1.1, { x: 0.35, vers: 0.65, d: 0.48 });
    I.noms.forEach((n, k) => { const t = quand(k + 1), x = (k + 1) % 2 ? 0.65 : 0.35; if (n === "bati") bruit(t, "porte", 0.95, { x }); else if (n === "arbre") bruit(t, "arbre", 1, { x, d: 0.46 }); else if (n === "haie") bruit(t, "cisaille", 1.9, { x }); else if (n === "sol") bruit(t, "gravier", 0.8, { x }); else if (n === "eau") bruit(t, "eau", 0.8, { x, i: 0 }); else bruit(t, "portillon", 0.7, { x }); });
    // « Dites ce que vous aimez » : on croque dedans ; puis chaque chose arrive dans le jardin avec son bruit, et chaque rangée de planches avec un coup de bêche
    bruit(a("creation", 0.05), "croque", 1, { d: 0.48 }); const C = j.nCreation, pose = (i) => a("creation", 0.29 + (i * 0.62) / C.length); let der = 0, rangee = null, np = 0;
    C.forEach((c, i) => { const t = pose(i); if (c === "planche") { const p = I.planches[np++]; if (!p || t - der < 0.17 || (rangee != null && Math.abs(p.y - rangee) < 0.5 && t - der < 0.42)) return; der = t; rangee = p.y; return bruit(t, "pelle", 0.62, { x: p.x }); }
      if (c === "eau") der = t + 0.35; if (c === "serre") bruit(t - 0.28, "vitre", 0.75, { x: 0.3, d: 0.5 }); else if (c === "eau") bruit(t + 0.1, "eau", 1.3, { x: 0.3, i: 0 }); else if (c === "poulailler") bruit(t, "poule", 0.5, { x: 0.7 }); else if (c === "arbre") bruit(t, "arbre", 0.5, { d: 0.6 }); else if (/cabanon|abri/.test(c)) bruit(t, "porte", 0.6); else if (/portail|portillon/.test(c)) bruit(t, "portillon", 0.6); });
    // l'année : le temps qu'il fait à l'écran, les bêtes de la saison, et le geste de chaque étiquette
    const ciel = (x, t) => { const [A, C2, k] = j.tempsA(t); return (A.signe === x ? 1 - k : 0) + (C2.signe === x ? k : 0); }, neige = ciel("snow", 0.4) > 0.3;
    fond("jardin", a("bascule", 0), 0.3); fond("jardin", a("bascule", 0.25), neige ? 0 : 0.1); fond("vent", a("bascule", 0.04), 0); fond("vent", a("bascule", 0.35), 0.42); fond("vent", a("bascule", 0.95), 0.3); if (neige) bruit(a("bascule", 0.25), "neige", 0.85, { x: 0.3, vers: 0.6, d: s(0.75) - a("bascule", 0.25) });
    for (let t = 0; t <= 12.001; t += 0.1) { const T = s(t) + (t ? 0 : 0.01), eau = ciel("rain", t); fond("jardin", T, (0.04 + 0.36 * cloche(t, 4, 2) + 0.12 * cloche(t, 8.8, 1)) * (1 - 0.85 * eau)); fond("grillons", T, 1.2 * cloche(t, 7.45, 0.7)); fond("vent", T, 0.3 * borne(1 - t / 1.4) + 0.12 * borne((t - 9.6) / 1.2)); fond("pluie", T, 1.6 * eau); }
    for (const [t, n, v, o] of [[2.25, "merle", 0.3, { x: 0.25, d: 1 }], [4.15, "coucou", 0.5, { x: 0.7, i: 0 }], [4.95, "bourdon", 0.7, { x: 0.05, vers: 0.95, d: 0.8 }], [9.95, "corneille", 0.8, { x: 0.6, d: 1.1 }]]) bruit(s(t), n, v, o); if (j.poules) bruit(s(8.4), "poule", 0.35, { x: 0.8 });
    bruit(s(3.02), "eau", 1.3, { x: 0.5, i: 0 }); // « Combien d'eau prévoir ? »
    // le geste de chaque étiquette, un seul à la fois : quand plusieurs s'affichent ensemble, celui de la plus grosse récolte ; et rien par-dessus une bête ni l'eau. Entre deux gestes, on entend le temps qu'il fait
    const pris = L.filter((e) => e.t + e.d > S.saisons[0] && !/merle|poule/.test(e.n)).map((e) => [e.t - 0.42, e.t + e.d]);
    for (const e of [...I.plante.map((e) => ({ ...e, n: seme(e.idb) ? "graines" : "pelle", kg: 1 })), ...I.cueille.map((e) => ({ ...e, n: recolte(e.idb) }))].sort((x, y) => y.kg - x.kg)) { const t = s(e.t) + VU; if (pris.some(([x, y]) => t > x && t < y)) continue; pris.push([t - 0.6, t + 0.6]); bruit(t, e.n, /coupe|casse/.test(e.n) ? 1.9 : 0.8, { x: e.x, d: 0.42 }); }
    // la fin : la récolte se déverse tant que le compte monte, le marché et ses pièces arrivent avec « au prix du bio au marché », on frappe à la porte sur « Et chez vous ? », et un commentaire se tape
    bruit(a("fin", 0.02), "patates", 0.9, { d: 0.85 }); fond("marche", a("fin", 0.18), 0); fond("marche", a("fin", 0.24), 0.6); fond("marche", a("fin", 0.35), 0.6); fond("marche", a("fin", 0.39), 0); bruit(a("fin", 0.2) + VU, "pieces", 0.85);
    bruit(a("fin", 0.38) + VU, "toc", 1.05); bruit(a("fin", 0.55) + VU, "saisie", 1.3); bruit(a("fin", 0.76), "merle", 0.4, { x: 0.3, d: 1.05, i: 2 });
    fond("vent", a("fin", 0.12), 0); fond("pluie", a("fin", 0.01), 0); fond("grillons", a("fin", 0.05), 0); fond("jardin", a("fin", 0.3), 0.1); fond("jardin", a("fin", 0.5), 0.2); fond("jardin", a("fin", 0.75), 0.42); fond("jardin", a("fin", 0.9), 0.36); for (const n of FONDS) fond(n, S.total, 0); for (const n in D) D[n].sort((x, y) => x[0] - y[0]);
    L.sort((x, y) => x.t - y.t); const calme = []; for (const e of L) { if (/merle|coucou|bourdon|corneille/.test(e.n)) continue; const q = calme[calme.length - 1], fin = e.t + e.d; if (q && e.t < q[1] + 0.1) q[1] = Math.max(q[1], fin); else calme.push([e.t, fin]); } // le jardin, la pluie et les grillons s'effacent le temps d'un geste
    return { L, D, calme };
  }
  // Programme tout à partir de l'heure t0 du contexte. Rend de quoi couper.
  function poser(ctx, sortie, j, t0) {
    const { L, D, calme } = partition(j), g = ctx.createGain(), recul = ctx.createGain(), fort = ctx.createGain(), moitie = ctx.createGain(), borneur = ctx.createWaveShaper(), c = ctx.createDynamicsCompressor(), N = []; c.threshold.value = -12; c.ratio.value = 3; c.attack.value = 0.005; c.release.value = 0.2; g.gain.value = 1; g.connect(c); c.connect(moitie); fort.connect(moitie);
    moitie.gain.value = 0.5; borneur.curve = Float32Array.from({ length: 4097 }, (_, i) => { const x = i / 1024 - 2, y = Math.abs(x); return Math.sign(x) * (y < 0.7 ? y : 0.7 + 0.25 * Math.tanh((y - 0.7) / 0.25)); }); moitie.connect(borneur); borneur.connect(sortie); // rien ne sature : au-dessus de 0,7 le son s'arrondit
     recul.connect(g); recul.gain.setValueAtTime(1, t0); for (const [x, y] of calme) { recul.gain.setTargetAtTime(0.28, t0 + Math.max(0, x - 0.08), 0.03); recul.gain.setTargetAtTime(1, t0 + y - 0.12, 0.07); }
    for (const e of L) {
      if (!B[e.n]) continue; const s = ctx.createBufferSource(), v = ctx.createGain(), t = t0 + Math.max(0, e.t); let x = v; s.buffer = B[e.n]; v.gain.setValueAtTime(e.v, t);
      if (e.coupe) { v.gain.setValueAtTime(e.v, t + e.d - Math.min(0.25, e.d / 3)); v.gain.linearRampToValueAtTime(0, t + e.d); }
      if (ctx.createStereoPanner) { x = ctx.createStereoPanner(); x.pan.setValueAtTime(e.p, t); if (e.vers !== e.p) x.pan.linearRampToValueAtTime(e.vers, t + e.d); v.connect(x); }
      s.connect(v); x.connect(/craque|maison|pique|atterrit|voix|pose|tronc|planches|plouf/.test(e.n) ? fort : g); s.start(t, e.i * (BRUITS[e.n][1] + 0.15), e.d); N.push(s);
    }
    for (const n in D) { if (!B[n]) continue; const s = ctx.createBufferSource(), v = ctx.createGain(); s.buffer = B[n]; s.loop = true; s.loopStart = 0.03; s.loopEnd = Math.min(B[n].duration, 20.02); v.gain.setValueAtTime(0, t0); for (const [t, x] of D[n]) v.gain.linearRampToValueAtTime(x, t0 + Math.max(0.03, t)); s.connect(v); v.connect(/jardin|pluie|grillons/.test(n) ? recul : g); s.start(t0, 0.03); s.stop(t0 + j.plan.total + 0.1); N.push(s); }
    return () => { for (const z of [g, fort]) z.gain.setTargetAtTime(0, ctx.currentTime, 0.05); setTimeout(() => N.forEach((s) => { try { s.stop(); } catch { /* déjà fini */ } }), 300); };
  }
  async function rendre(j) { const C = window.OfflineAudioContext, f = 44100, x = new C(2, Math.ceil((j.plan.total + 0.2) * f), f); await charger(x); poser(x, x.destination, j, 0); return x.startRendering(); }
  return { charger, partition, poser, rendre, prets: () => Object.keys(B).length };
})();
