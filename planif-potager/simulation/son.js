"use strict";
/* Les bruitages du film (page de simulation) : de vrais enregistrements libres de droits (simulation/sons/, docs/SOURCES.md), posés d'avance sur le film.
   partition(j) dit quoi jouer et quand, en secondes du film ; poser(...) le programme dans un AudioContext (écoute, vidéo gardée) ou un OfflineAudioContext (essais). */
const SONS = (() => {
  const COURTS = ["tic", "note", "trait", "pop", "pose", "terre", "swoosh", "feuilles", "craque", "poule", "piece", "caisse", "pousse"], BOUCLES = ["oiseaux", "rouge", "grillons", "cigales", "pluie", "vent"], B = {}; let charge = null;
  const base = (document.currentScript?.src || "simulation/son.js").replace(/son\.js.*/, "sons/"), GAMME = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], demi = (n) => Math.pow(2, n / 12), borne = (x) => Math.max(0, Math.min(1, x));
  const charger = (ctx) => (charge ||= Promise.all([...COURTS, ...BOUCLES].map(async (n) => { try { const r = await fetch(`${base}${n}.mp3`); if (r.ok) { const o = await r.arrayBuffer(); B[n] = await new Promise((f, g) => ctx.decodeAudioData(o, f, g)); } } catch { /* un son manque : le film continue */ } })).then(() => { if (!Object.keys(B).length) charge = null; }));
  function partition(j) {
    const S = j.plan, L = [], met = (t, n, v = 1, r = 1, p = 0) => L.push({ t, n, v, r, p }), a = (k, u) => S[k][0] + (S[k][1] - S[k][0]) * u, note = (t, i, v = 0.5, p = 0) => met(t, "note", v, demi(GAMME[Math.max(0, Math.min(GAMME.length - 1, i))]), p); let h = 7; const has = (x, y) => { h = (h * 16807) % 2147483647; return x + ((y - x) * h) / 2147483647; };
    // le tirage : un tic à chaque commune, de plus en plus lent, puis trois notes
    const n = j.noms.length; for (let k = 1; k <= n; k++) met(a("tirage", 0.08 + 0.62 * (1 - Math.pow(Math.max(0, 1 - (k - 0.5) / n), 1 / 2.6))), "tic", 0.34 + (0.2 * k) / n, 0.9 + (0.25 * k) / n); [0, 2, 3].forEach((i, k) => note(a("tirage", 0.7) + k * 0.09, i, 0.6)); met(a("tirage", 0.7), "pop", 0.35);
    met(a("zoom", 0) - 0.15, "swoosh", 0.5, 0.6); met(a("zoom", 0.9), "swoosh", 0.35, 0.85); note(a("zoom", 1), 5, 0.4);
    // les mesures : le crayon trace, chaque étiquette saute
    met(a("mesures", 0), "trait", 0.3, 2.2 / (a("mesures", 0.4) - a("mesures", 0))); j.nCotes.forEach((_, i) => met(a("mesures", 0.25 + i * 0.05), "pop", 0.3, 1.1 + i * 0.06, i % 2 ? 0.25 : -0.25)); j.bats.forEach((b, i) => { met(a("mesures", 0.52 + i * 0.09), "pose", i ? 0.35 : 0.6, i ? 1.2 : 0.95); }); note(a("mesures", 0.78), 3, 0.5); note(a("mesures", 0.78) + 0.1, 5, 0.5);
    const o = j.nOptions, pas = 0.52 / o; for (let i = 0; i < o; i++) { met(a("options", 0.055 + i * pas), "pop", 0.32, 0.9 + i * 0.04); note(a("options", 0.125 + i * pas), i, 0.42); } j.ids.slice(0, 14).forEach((_, i) => met(a("options", 0.61 + i * 0.018), "pop", 0.17, 1.5 + (i % 7) * 0.05, (i % 7) / 6 - 0.5));
    // la création : chaque chose se pose dans le jardin
    const C = j.nCreation; C.forEach((c, i) => { const t = a("creation", 0.2 + (i * 0.62) / C.length + 0.05), v = C.length > 16 ? 0.75 : 1; met(t, c === "arbre" ? "feuilles" : "terre", 0.38 * v, has(0.85, 1.15), has(-0.4, 0.4)); met(t, "pose", 0.3 * v, has(0.9, 1.25)); if (c === "poulailler") met(t + 0.25, "poule", 0.3); }); note(a("creation", 0.93), 2, 0.4); note(a("creation", 0.93) + 0.12, 5, 0.45);
    met(a("bascule", 0.12), "swoosh", 0.45, 0.62); met(a("bascule", 0.42), "swoosh", 0.35, 0.5);
    // l'année : on gratte la terre pour planter, ça craque et une note monte pour récolter, une pièce tous les 100 €
    const s = (t) => a("saisons", t / 12), pris = []; const libre = (t, e) => { if (pris.some((x) => Math.abs(x - t) < e)) return false; pris.push(t); return true; }; const ck = j.film.cueilles, total = Math.max(1, j.X.kg(12));
    ck.forEach((e) => { const t = s(e.t); if (!libre(t, 0.1)) return; met(t, "craque", 0.6, has(0.9, 1.2), has(-0.3, 0.3)); note(t + 0.02, Math.round((j.X.kg(e.t) / total) * 7) + (Math.round(has(0, 1)) ? 0 : 2), 0.38 + 0.2 * borne(e.kg / 4)); }); j.film.pousses.forEach((e) => { const t = s(e.t); if (libre(t, 0.12)) met(t, e.suite ? "terre" : "feuilles", 0.34, has(0.9, 1.2), has(-0.3, 0.3)); });
    let der = -9; [...j.film.pousses].sort((x, y) => x.t - y.t).forEach((e) => { const t = s(e.t + 0.15); if (t - der < 1.5) return; der = t; met(t, "pousse", e.suite ? 0.42 : 0.55, 0.94 + 0.03 * Math.round(has(0, 4)), has(-0.25, 0.25)); }); // le jardin pousse : la tige s'étire, les notes montent
    let cent = 100; for (let t = 0; t < 12; t += 0.02) if (j.X.eur(t) >= cent) { met(s(t), "piece", 0.3); cent += 100; } if (j.poules) for (const t of [1.6, 5.3, 8.7]) met(s(t), "poule", 0.16, has(0.9, 1.1), 0.4);
    // la fin : le compte tombe
    met(a("fin", 0), "swoosh", 0.35, 0.7); [0, 2, 3, 5].forEach((i, k) => note(a("fin", 0.03) + k * 0.1, i, 0.55)); met(a("fin", 0.17), "caisse", 0.42); met(a("fin", 0.39), "pop", 0.4); [3, 5, 7].forEach((i, k) => note(a("fin", 0.4) + k * 0.1, i, 0.5));
    // les ambiances : leur force suit le mois et le temps qu'il fait
    const D = {}, pt = (n, t, v) => (D[n] ||= []).push([t, v]), sud = /m[ée]diterran/i.test(j.climat || ""); for (const x of BOUCLES) pt(x, 0, 0); pt("vent", a("zoom", 0), 0.05); pt("vent", a("zoom", 0.35), 0.5); pt("vent", a("zoom", 0.75), 0.22); pt("vent", a("zoom", 1), 0.03); pt("vent", a("bascule", 0.1), 0.03); pt("oiseaux", a("zoom", 0.65), 0); pt("oiseaux", a("zoom", 1), 0.28); pt("oiseaux", a("bascule", 0.2), 0.24);
    for (let t = 0; t <= 12.001; t += 0.25) { const [A, B2, k] = j.tempsA(t), sig = (x) => (A.signe === x ? 1 - k : 0) + (B2.signe === x ? k : 0), eau = sig("rain"), neige = sig("snow"), brume = sig("fog"), sec = 1 - Math.max(eau, neige), prin = Math.exp(-Math.pow((t - 4.6) / 2.1, 2)), ete = Math.exp(-Math.pow((t - 7.4) / 1.35, 2)), T = s(t) + (t ? 0 : 0.01); pt("oiseaux", T, (0.1 + 0.3 * prin) * (0.25 + 0.75 * sec)); pt("rouge", T, 0.3 * prin * sec); pt(sud ? "cigales" : "grillons", T, (sud ? 0.2 : 0.34) * ete * sec); pt("pluie", T, 0.5 * eau); pt("vent", T, 0.05 + 0.26 * neige + 0.12 * brume + 0.1 * eau); }
    for (const x of BOUCLES) { const l = D[x][D[x].length - 1][1]; pt(x, a("fin", 0.75), l * 0.5); pt(x, S.total, 0); } return { L: L.sort((x, y) => x.t - y.t), D };
  }
  // Programme tout à partir de l'heure t0 du contexte. Rend de quoi couper.
  function poser(ctx, sortie, j, t0) {
    const { L, D } = partition(j), g = ctx.createGain(), c = ctx.createDynamicsCompressor(), N = []; c.threshold.value = -13; c.ratio.value = 7; c.attack.value = 0.004; c.release.value = 0.18; g.gain.value = 1.75; g.connect(c); c.connect(sortie);
    for (const e of L) { if (!B[e.n]) continue; const s = ctx.createBufferSource(), v = ctx.createGain(); s.buffer = B[e.n]; s.playbackRate.value = e.r; v.gain.value = e.v; let x = v; if (e.p && ctx.createStereoPanner) { x = ctx.createStereoPanner(); x.pan.value = e.p; v.connect(x); } s.connect(v); x.connect(g); s.start(t0 + Math.max(0, e.t)); N.push(s); }
    for (const n in D) { if (!B[n]) continue; const s = ctx.createBufferSource(), v = ctx.createGain(); s.buffer = B[n]; s.loop = true; s.loopStart = 0.03; s.loopEnd = Math.min(B[n].duration, 12.03); v.gain.setValueAtTime(0, t0); for (const [t, x] of D[n]) v.gain.linearRampToValueAtTime(x, t0 + Math.max(0.001, t)); s.connect(v); v.connect(g); s.start(t0, 0.03); s.stop(t0 + j.plan.total + 0.1); N.push(s); }
    return () => { g.gain.setTargetAtTime(0, ctx.currentTime, 0.05); setTimeout(() => N.forEach((s) => { try { s.stop(); } catch { /* déjà fini */ } }), 300); };
  }
  async function rendre(j) { const C = window.OfflineAudioContext, f = 44100, x = new C(2, Math.ceil((j.plan.total + 0.2) * f), f); await charger(x); poser(x, x.destination, j, 0); return x.startRendering(); }
  return { charger, partition, poser, rendre, prets: () => Object.keys(B).length };
})();
