"use strict";
/* Les sons du film (page de simulation) : de vrais enregistrements libres de droits (simulation/sons/, docs/SOURCES.md, recette docs/film-sons.py).
   Demandes de l'utilisateur (2026-12-27) : du réalisme, pas de petits bruits électroniques ; chaque chose qui apparaît a son bruit, exactement au bon moment ; et pas trop fort.
   Donc de vrais objets (planche de bois, terre, feuillage, carte posée, page tournée, panier, pièces sur une table), jamais ni note ni clic, sur un fond de jardin discret qui suit la saison.
   partition(j) dit quoi jouer et quand, en secondes du film (j.instants, calculé par simu.js, dit quand les choses se voient) ; poser(...) le programme dans un AudioContext (écoute, vidéo gardée) ou un OfflineAudioContext (essais). */
const SONS = (() => {
  const FONDS = ["jardin", "ete", "rafale", "pluie"], GESTES = ["merle1", "merle2", "merle3", "creuse", "arrose", "feuillage", "abeille", "neige", "feuilles", "rateau", "noix", "poule"], B = {}; let charge = null;
  // Le même geste refait plusieurs fois, bout à bout dans un seul fichier : [combien de prises, durée]. Une prise tous les (durée + 0,15 s), l'attaque 0,02 s après le début.
  const PRISES = { carte: [7, 0.28], page: [5, 0.5], doigt: [8, 0.15], planche: [10, 0.32], beche: [4, 0.7], terre: [9, 0.4], feuille: [7, 0.45], panier: [9, 0.4], casse: [5, 0.25], arrache: [4, 0.4], coupe: [1, 0.6], crayon: [6, 0.35], glisse: [4, 0.55], pieces: [1, 0.9], portillon: [1, 0.8], serre: [3, 0.5] };
  const base = (document.currentScript?.src || "simulation/son.js").replace(/son\.js.*/, "sons/"), borne = (x) => Math.max(0, Math.min(1, x)), cloche = (t, m, l) => Math.exp(-Math.pow((t - m) / l, 2));
  const charger = (ctx) => (charge ||= Promise.all([...GESTES, ...FONDS, ...Object.keys(PRISES)].map(async (n) => { try { const r = await fetch(`${base}${n}.mp3`); if (r.ok) { const o = await r.arrayBuffer(); B[n] = await new Promise((f, g) => ctx.decodeAudioData(o, f, g)); } } catch { /* un son manque : le film continue */ } })).then(() => { if (!Object.keys(B).length) charge = null; }));
  // Comment on récolte : ça casse net (fruits), on tire de terre (racines), ou on coupe (feuilles).
  const recolte = (id) => (/tomat|courg|concomb|cornich|haric|pois|feve|fève|poivr|piment|auberg|mais|maïs|courge|potir|melon|frais/.test(id) ? "casse" : /carot|radis|better|navet|panais|terre|ail|oignon|echal|échal|poireau|celeri|céleri/.test(id) ? "arrache" : "coupe");
  function partition(j) {
    const S = j.plan, I = j.instants, L = [], D = {}, rang = {}, a = (k, u) => S[k][0] + (S[k][1] - S[k][0]) * u, s = (t) => a("saisons", t / 12), fond = (n, t, v) => (D[n] ||= []).push([t, v]); let h = 11; const has = (x, y) => { h = (h * 16807) % 2147483647; return x + ((y - x) * h) / 2147483647; };
    const geste = (t, n, v, { p = 0, vers = p, d = 0, fin = v } = {}) => L.push({ t, n, v, p, vers, d, fin }); // un son long ; vers : où il finit (gauche, droite) ; d : coupé en fondu après d secondes ; fin : sa force à la fin
    const prise = (t, n, v, x = 0.5) => { const [c, d] = PRISES[n], i = (rang[n] = ((rang[n] ?? -1) + 1) % c), p = (x - 0.5) * 1.1; L.push({ t: t - 0.026, n, i, v: v * has(0.88, 1.12), p, vers: p, d: d + 0.02, fin: v }); }; // un geste court, l'attaque à l'instant t (0,02 s de marge dans le fichier, 0,006 s de retard du compresseur) ; x : sa place à l'écran
    const VU = 0.05; // une étiquette se voit vraiment un vingtième de seconde après sa première image

    // l'ouverture : la terre remue sous la photo, les planches se posent à mesure que la vague passe, les feuilles poussent, le compteur roule puis s'arrête net
    fond("jardin", 0, 0.12); fond("jardin", 0.15, 0.3); fond("rafale", 0, 0.05); fond("rafale", 0.3, 0.06); fond("rafale", 0.7, 0.34); fond("rafale", 1.25, 0.05); geste(0.02, "merle1", 0.12, { p: -0.35 }); geste(0.3, "creuse", 0.42, { d: 0.95 }); prise(1.04, "beche", 0.75);
    let der = 0; [...I.planches].sort((x, y) => x.d - y.d).forEach((p) => { const t = 1 + (0.9 * (p.d + 1.7)) / (I.R * 1.2); if (t - der < 0.055) return; der = t; prise(t, "planche", 0.5, p.x); }); geste(1.4, "feuillage", 0.2, { p: -0.2, vers: 0.2, d: a("accroche", 1) - 1.4 }); for (let m = 2; m <= 7; m++) prise(1.35 + ((m - 1.2) / 5.9) * 1.65, "feuille", 0.3 + m * 0.03, m % 2 ? 0.25 : 0.75);
    prise(2.05 + VU, "carte", 0.6); geste(2.1, "noix", 0.2, { d: 0.75 }); prise(2.85, "planche", 0.75); prise(2.87, "panier", 0.5);
    // l'adresse : le téléphone glisse sur la table, un doigt tape, puis valide
    const lettres = 15 + (j.t.ville || "").length; prise(a("adresse", -0.05), "glisse", 0.42); for (let k = 2; k < lettres; k += 3) prise(a("adresse", 0.14 + (0.58 * k) / lettres), "doigt", 0.62, 0.35 + (0.3 * k) / lettres); prise(a("adresse", 0.77), "doigt", 0.95); fond("jardin", a("accroche", 0.97), 0.3); fond("jardin", a("adresse", 0.12), 0.5); fond("jardin", a("adresse", 0.92), 0.5);
    const filtre = [[0, 18000], [a("accroche", 0.99), 18000], [a("adresse", 0.12), 1200], [a("adresse", 0.92), 1200], [a("zoom", 0.15), 18000]]; // le jardin entendu de l'intérieur, comme derrière une vitre
    // la descente : la carte se déplie, le vent suit la vitesse, et le jardin revient quand on se pose
    prise(a("zoom", 0) + 0.02, "page", 0.55); fond("rafale", a("adresse", 0.9), 0.04); fond("rafale", a("zoom", 0.25), 0.36); fond("rafale", a("zoom", 0.5), 0.55); fond("rafale", a("zoom", 0.75), 0.36); fond("rafale", a("zoom", 0.97), 0.04); fond("jardin", a("zoom", 0.2), 0.02); fond("jardin", a("zoom", 0.6), 0.04); fond("jardin", a("vois", 0), 0.45); fond("jardin", a("vois", 0.4), 0.3); prise(a("zoom", 0.96), "feuille", 0.35);
    // ce que l'appli reconnaît : le crayon trace le contour, puis chaque chose croisée fait son bruit, et chaque étiquette se pose
    [0.01, 0.06, 0.115].forEach((u, k) => prise(a("vois", u), "crayon", 0.85, 0.35 + k * 0.15)); for (let i = 0; i < j.nVus; i++) prise(a("vois", 0.14 + (i * 0.6) / j.nVus) + VU, "carte", 0.95, i % 2 ? 0.73 : 0.27);
    for (const e of I.vus) { const t = a("vois", e.u); if (/maison|cabanon/.test(e.type)) prise(t, "planche", 0.45 + 0.4 * borne(e.S / 120), e.x); else if (/arb|haie/.test(e.type)) prise(t, "feuille", 0.45, e.x); else if (/allee|terrasse/.test(e.type)) prise(t, "terre", 0.5, e.x); else if (/mare/.test(e.type)) geste(t, "arrose", 0.3, { d: 0.5 }); else prise(t, "portillon", 0.4, e.x); }
    // la création : les légumes tombent dans le panier, puis chaque chose se pose dans le jardin
    prise(a("creation", 0.015), "page", 0.4); geste(a("creation", 0.03), "noix", 0.14, { d: 0.8 }); for (let i = 0; i < Math.min(12, j.ids.length); i += 2) prise(a("creation", 0.03 + i * 0.018) + VU, "panier", 0.36, 0.2 + (i % 6) * 0.12); prise(a("creation", 0.3) + VU, "page", 0.38);
    const C = j.nCreation; let pose = 0; der = 0; C.forEach((c, i) => { const t = a("creation", 0.29 + (i * 0.62) / C.length), x = has(0.25, 0.75); if (c === "serre") return prise(t, "serre", 0.6, x); if (c === "arbre") return prise(t, "feuille", 0.5, x); if (c === "eau") geste(t, "arrose", 0.3, { d: 0.6 }); if (c === "poulailler") geste(t, "poule", 0.2, { p: 0.4 }); if (t - der < 0.095) return; der = t; pose++; prise(t, c === "planche" && pose % 2 ? "terre" : "planche", has(0.24, 0.42), x); }); prise(a("creation", 0.29 + (0.62 * (C.length - 1)) / C.length), "beche", 0.5);
    // la bascule vers l'hiver
    fond("jardin", a("bascule", 0), 0.28); fond("jardin", a("bascule", 0.25), 0.05); fond("rafale", a("bascule", 0.04), 0.04); fond("rafale", a("bascule", 0.3), 0.4); fond("rafale", a("bascule", 0.75), 0.22); prise(a("bascule", 0.52) + VU, "page", 0.38); fond("ete", a("bascule", 0.9), 0); fond("pluie", a("bascule", 0.9), 0);
    // l'année : le fond suit le mois, la pluie tombe quand on la voit
    const ciel = (x, t) => { const [A, C2, k] = j.tempsA(t); return (A.signe === x ? 1 - k : 0) + (C2.signe === x ? k : 0); };
    for (let t = 0; t <= 12.001; t += 0.1) { const T = s(t) + (t ? 0 : 0.01), froid = borne(1 - t / 2.4) + borne((t - 10.2) / 1.6); fond("jardin", T, 0.03 + 0.3 * cloche(t, 4.2, 2.1) + 0.1 * cloche(t, 8.6, 1.4)); fond("ete", T, 0.5 * cloche(t, 7, 1.7)); fond("rafale", T, 0.04 + 0.2 * froid); fond("pluie", T, 0.22 * ciel("rain", t)); }
    prise(s(0) + 0.02, "glisse", 0.7); for (let m = 1; m < 12; m++) if (m % 3) prise(s(m - 0.1), "page", 0.3, 0.25); else { prise(s(m - 0.26), "glisse", 0.6); prise(s(m - 0.1), "page", 0.34, 0.6); } for (let i = 0; i < 4; i++) prise(s(i * 3 + 0.05) + VU, "carte", 0.65); // le mois tourne comme une page ; l'écran suivant glisse ; la raison se pose
    for (const e of I.plante) { prise(s(e.t) + VU, "terre", 0.5, e.x); if (e.suite) prise(s(e.t) + VU + 0.06, "feuille", 0.26, e.x); } // on plante
    for (const e of I.cueille) { const t = s(e.t) + VU, v = 0.45 + 0.3 * borne(e.kg / 6); const g = recolte(e.idb); prise(t, g, g === "coupe" ? v * 1.7 : v, e.x); prise(t + 0.17, "panier", v * 0.75, e.x); } // on récolte, et ça tombe dans le panier
    const sec = [4.2, 5, 6, 7].sort((x, y) => ciel("rain", x) + ciel("rain", x + 1) - ciel("rain", y) - ciel("rain", y + 1))[0]; geste(s(sec), "arrose", 0.26, { p: 0.2, vers: -0.1, d: 1.5 }); geste(s(6.1), "abeille", 0.1, { p: -0.8, vers: 0.8, d: 1.6 }); geste(s(3.3), "merle3", 0.11, { p: -0.4 }); if (ciel("snow", 0.5) > 0.2) geste(s(0.1), "neige", 0.2, { p: -0.2, vers: 0.2, d: 1.4 }); geste(s(9.4), "feuilles", 0.16, { p: -0.3, vers: 0.1, d: 1.4 }); geste(s(10.6), "rateau", 0.18, { p: 0.25, d: 1 }); if (j.poules) geste(s(7.6), "poule", 0.12, { p: 0.5 });
    // la fin : le panier se remplit au rythme du compte (vite, puis de plus en plus lentement), les pièces tombent avec le prix, le portillon s'ouvre sur « Et chez vous ? »
    geste(a("fin", 0.02), "noix", 0.26, { d: (S.fin[1] - S.fin[0]) * 0.3, fin: 0.05 }); for (let k = 1; k < 8; k++) prise(a("fin", 0.02 + (1 - Math.cbrt(1 - k / 8)) / 3), "panier", 0.4 + k * 0.03, 0.35 + (k % 3) * 0.15); prise(a("fin", 0.285), "panier", 0.8); prise(a("fin", 0.287), "planche", 0.55);
    prise(a("fin", 0.2) + VU, "pieces", 1.3); prise(a("fin", 0.38) + VU, "portillon", 0.75); prise(a("fin", 0.44) + VU, "doigt", 0.9); prise(a("fin", 0.44) + VU, "carte", 0.45); prise(a("fin", 0.55) + VU, "carte", 0.6); for (let k = 0; k < 5; k++) prise(a("fin", 0.58) + k * 0.13 + has(0, 0.04), "doigt", 0.5, 0.4 + k * 0.05); geste(a("fin", 0.66), "merle3", 0.13, { p: -0.3 });
    fond("rafale", a("fin", 0.2), 0.03); fond("pluie", a("fin", 0.06), 0); fond("ete", a("fin", 0.2), 0); fond("jardin", a("fin", 0.25), 0.34); fond("jardin", a("fin", 0.86), 0.3); for (const n of FONDS) fond(n, S.total, 0); for (const n in D) D[n].sort((x, y) => x[0] - y[0]);
    return { L: L.sort((x, y) => x.t - y.t), D, filtre };
  }
  // Programme tout à partir de l'heure t0 du contexte. Rend de quoi couper.
  function poser(ctx, sortie, j, t0) {
    const { L, D, filtre } = partition(j), g = ctx.createGain(), c = ctx.createDynamicsCompressor(), vitre = ctx.createBiquadFilter(), N = []; c.threshold.value = -12; c.ratio.value = 3; c.attack.value = 0.005; c.release.value = 0.2; g.gain.value = 1; vitre.type = "lowpass"; vitre.Q.value = 0.4; vitre.connect(g); g.connect(c); c.connect(sortie);
    filtre.forEach(([t, f], i) => (i ? vitre.frequency.exponentialRampToValueAtTime(f, t0 + t) : vitre.frequency.setValueAtTime(f, t0)));
    for (const e of L) {
      if (!B[e.n]) continue; const s = ctx.createBufferSource(), v = ctx.createGain(), t = t0 + Math.max(0, e.t), court = e.i != null, l = court ? e.d : Math.min(e.d || 99, B[e.n].duration); let x = v; s.buffer = B[e.n]; v.gain.setValueAtTime(e.v, t);
      if (!court && l < B[e.n].duration) { v.gain.linearRampToValueAtTime(e.fin, t + l - Math.min(0.35, l / 3)); v.gain.linearRampToValueAtTime(0, t + l); }
      if (ctx.createStereoPanner) { x = ctx.createStereoPanner(); x.pan.setValueAtTime(e.p, t); if (e.vers !== e.p) x.pan.linearRampToValueAtTime(e.vers, t + l); v.connect(x); }
      s.connect(v); x.connect(g); s.start(t, court ? e.i * (PRISES[e.n][1] + 0.15) : 0, l); N.push(s);
    }
    for (const n in D) { if (!B[n]) continue; const s = ctx.createBufferSource(), v = ctx.createGain(); s.buffer = B[n]; s.loop = true; s.loopStart = 0.03; s.loopEnd = Math.min(B[n].duration, 20.02); v.gain.setValueAtTime(0, t0); for (const [t, x] of D[n]) v.gain.linearRampToValueAtTime(x, t0 + Math.max(0.03, t)); s.connect(v); v.connect(vitre); s.start(t0, 0.03); s.stop(t0 + j.plan.total + 0.1); N.push(s); }
    return () => { g.gain.setTargetAtTime(0, ctx.currentTime, 0.05); setTimeout(() => N.forEach((s) => { try { s.stop(); } catch { /* déjà fini */ } }), 300); };
  }
  async function rendre(j) { const C = window.OfflineAudioContext, f = 44100, x = new C(2, Math.ceil((j.plan.total + 0.2) * f), f); await charger(x); poser(x, x.destination, j, 0); return x.startRendering(); }
  return { charger, partition, poser, rendre, prets: () => Object.keys(B).length };
})();
