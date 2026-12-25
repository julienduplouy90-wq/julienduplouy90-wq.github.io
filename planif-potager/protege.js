"use strict";
/* Les protections posées sur une planche (voiles, tunnel nantais, filet) et les conseils selon le légume, la saison et le climat.
   p.protec = [{ t, d }] : t une clé de PROTECS, d le jour de la pose. Sources et parts d'usage courant : docs/SOURCES.md. */
const PROTECS = {
  hiver: { nom: "Voile d'hivernage", aide: "épais (30 g/m²), contre le gel" },
  forcage: { nom: "Voile de forçage", aide: "léger (17 g/m²), pour démarrer plus tôt" },
  tunnel: { nom: "Tunnel nantais", aide: "arceaux et plastique, à ouvrir quand il fait doux" },
  filet: { nom: "Filet anti-insectes", aide: "mailles fines, bords bien plaqués au sol" },
};
function nettoyerProtec(l) {
  const vus = new Set();
  return (Array.isArray(l) ? l : []).filter((x) => x && Object.hasOwn(PROTECS, x.t) && /^\d{4}-\d{2}-\d{2}$/.test(x.d) && !vus.has(x.t) && vus.add(x.t)).map((x) => ({ t: x.t, d: x.d }));
}
/* Règles : ids concernés, protections possibles (la première d'abord), périodes [début, fin[ sur l'axe 0-12 (0 = 1er janvier).
   gel : la période suit le climat (printemps et automne décalés) ; plante : les premières semaines après la plantation. */
const REGLES_PROTEC = [
  { k: "chou", ids: ["chou", "brocoli", "chou-fleur", "navet", "radis", "roquette"], t: ["filet"], p: [[3, 10]], txt: "contre les altises, la piéride et la mouche du chou" },
  { k: "carotte", ids: ["carotte", "panais", "celeri", "persil", "aneth"], t: ["filet"], p: [[3.4, 5], [7.7, 9.5]], txt: "contre la mouche de la carotte" },
  { k: "poireau", ids: ["poireau", "oignon", "ail", "echalote"], t: ["filet"], p: [[3, 6], [7.7, 10.2]], txt: "contre la mouche mineuse du poireau ; les feuilles ne doivent pas toucher le filet" },
  { k: "primeur", ids: ["radis", "carotte", "navet", "laitue", "epinard", "roquette", "betterave", "blette", "pois", "feve", "pdt", "oignon"], t: ["forcage", "tunnel"], p: [[1, 4]], gel: true, txt: "pour lever plus vite et passer les dernières gelées" },
  { k: "chaud", ids: ["tomate", "aubergine", "poivron", "courgette", "concombre", "courge", "melon", "haricot", "basilic"], t: ["tunnel", "forcage"], plante: 0.8, txt: "juste après la plantation, si les nuits restent fraîches ; à retirer dès les premières fleurs, pour les abeilles" },
  { k: "fraise", ids: ["fraisier"], t: ["hiver", "forcage"], p: [[2.3, 4]], gel: true, txt: "la nuit, s'il gèle pendant la floraison ; découvrez le jour pour les abeilles" },
  { k: "hiver", ids: ["laitue", "chicoree", "mache", "epinard", "roquette", "blette", "radis", "persil", "carotte", "feve", "pois"], t: ["hiver"], p: [[10, 12], [0, 2]], gel: true, serre: true, txt: "les nuits de gel ; soulevez-le quand il fait doux" },
];
const ABEILLES = ["courgette", "courge", "melon", "concombre", "fraisier"]; // ont besoin d'être visités par les insectes
function creerProtege({ $, esc, etat, casesValides, zone, cal, calAuj, avantDebut, isoJour, jourTxt, posAn, moisTxt, memo, rendre, info, ouvrirDlg }) {
  let p = null, b = [];
  const dans = (segs, x) => segs.some(([a, z]) => (a <= x && x < z) || (z > 12 && x < z - 12) || (a < 0 && x >= a + 12));
  // En terre à ce moment-là : semé ou planté, et la récolte n'est pas finie.
  function enTerre(c, serre, x, C = cal(c, serre)) {
    const mise = [...C.sd, ...C.pla]; if (dans([...mise, ...C.rec], x)) return true;
    const age = (segs) => Math.min(12, ...segs.map(([, z]) => (((x - z) % 12) + 12) % 12)); return age(mise) < age(C.rec);
  }
  const noms = (l) => [...new Set(l.map((id) => CULTURE[id].court || CULTURE[id].nom.split(" (")[0].split(" / ")[0]))].map((n) => n.toLowerCase());
  function periodes(r, c, serre) {
    const z = zone();
    if (r.plante) return cal(c, serre).pla.concat(cal(c, serre).pla.length ? [] : cal(c, serre).sd).slice(0, 1).map(([a]) => [a, a + r.plante]);
    return r.gel ? r.p.map(([d, f]) => [d <= 0 ? d : d + (d > 6 ? z.dA : z.dP), f >= 12 ? f : f + (f > 6 ? z.dA : z.dP)]).filter(([d, f]) => f > d) : r.p;
  }
  // Les conseils d'une planche : [{ k, t, noms, txt, segs, oui (maintenant) }]
  function conseils(q, x = posAn()) {
    const ids = [...new Set(casesValides(q).map(([, id]) => CULTURE[id].idb))], out = [];
    for (const r of REGLES_PROTEC) {
      if (q.serre && !r.serre) continue;
      const l = r.ids.filter((id) => ids.includes(id)).map((id) => ({ id, segs: periodes(r, CULTURE[id], q.serre).filter(([d, f]) => { for (let y = d + 0.05; y < f; y += 0.25) if (enTerre(CULTURE[id], q.serre, ((y % 12) + 12) % 12)) return true; return false; }) })).filter((y) => y.segs.length);
      if (!l.length) continue;
      const ici = l.filter((y) => !avantDebut() && dans(y.segs, x) && enTerre(CULTURE[y.id], q.serre, x, calAuj(CULTURE[y.id], q.serre)));
      out.push({ k: r.k, t: r.t, txt: r.txt, noms: noms((ici.length ? ici : l).map((y) => y.id)), segs: l[0].segs, oui: ici.length > 0 });
    }
    return out.sort((a, c) => c.oui - a.oui || delai(a.segs, x) - delai(c.segs, x));
  }
  const delai = (segs, x) => Math.min(...segs.map(([d]) => (((d - x) % 12) + 12) % 12));
  // Ce qui est posé et devrait être retiré ou ouvert.
  function aRetirer(q, x = posAn()) {
    const z = zone(), ids = new Set(casesValides(q).map(([, id]) => CULTURE[id].idb)), fl = ABEILLES.filter((id) => ids.has(id)), out = [];
    for (const { t } of q.protec || []) {
      if (t === "filet") { if (fl.length && x >= 4.5 && x < 9) out.push({ t, txt: `ouvrez-le quand ${noms(fl).join(", ")} fleurit : les abeilles doivent passer` }); }
      else if (x >= (t === "hiver" ? 4 : 5) + z.dP && x < 9 + z.dA) out.push({ t, txt: `il fait trop chaud dessous${fl.length ? ", et les abeilles doivent passer" : ""}` });
    }
    return out;
  }
  const manquants = (q) => conseils(q).filter((c) => c.oui && !c.t.some((t) => (q.protec || []).some((y) => y.t === t)));
  const nomP = (t) => PROTECS[t].nom, ou = (t) => t.map((y, i) => (i ? nomP(y).toLowerCase() : nomP(y))).join(" ou ");
  const quand = (segs) => segs.map(([d, f]) => { const a = moisTxt(d), z = moisTxt(f - 0.3); return a === z ? a : `${a} → ${z}`; }).join(", ").replace(/^(\S+) → décembre, janvier → (\S+)$/, "$1 → $2");
  function dessiner() {
    const L = conseils(p), R = aRetirer({ ...p, protec: b });
    $("#proConseils").innerHTML = (R.length ? R.map((r) => `<li class="ote"><b>${nomP(r.t)} : à retirer</b><span>${esc(r.txt)}.</span></li>`).join("") : "") +
      (L.length ? L.map((c) => { const mis = c.t.some((t) => b.some((y) => y.t === t)); return `<li class="${c.oui ? "oui" : ""}"><b>${ou(c.t)}</b><small>${mis && c.oui ? "En place ✓" : c.oui ? "Maintenant" : quand(c.segs)}</small><span><em>${esc(c.noms.join(", "))}</em> : ${esc(c.txt)}.</span></li>`; }).join("") : `<li><span>${casesValides(p).length ? "Rien à protéger ici : ces légumes s'en passent bien." : "Ajoutez des légumes, et les conseils apparaîtront ici."}</span></li>`);
    $("#proTypes").innerHTML = Object.entries(PROTECS).map(([t, P]) => { const x = b.find((y) => y.t === t); return `<div class="pro-ligne"><button type="button" class="puce-sol" data-t="${t}" aria-pressed="${!!x}"><i class="pro-ico ${t}"></i><span>${P.nom}<small>${P.aide}</small></span></button>${x ? `<label>posé le <input type="date" data-d="${t}" value="${x.d}" max="${isoJour()}"></label>` : ""}</div>`; }).join("");
  }
  $("#proDlg form").addEventListener("submit", (e) => e.preventDefault());
  $("#proTypes").addEventListener("click", (e) => { const t = e.target.closest("[data-t]")?.dataset.t; if (!t) return; b = b.some((y) => y.t === t) ? b.filter((y) => y.t !== t) : [...b, { t, d: isoJour() }]; dessiner(); });
  $("#proTypes").addEventListener("change", (e) => { const x = b.find((y) => y.t === e.target.dataset.d); if (x && e.target.value) x.d = e.target.value; });
  $("#proFermer").onclick = () => $("#proDlg").close();
  $("#proOk").onclick = () => {
    const net = nettoyerProtec(b); $("#proDlg").close();
    if (JSON.stringify(net) === JSON.stringify(p.protec || [])) return;
    memo(); if (net.length) p.protec = net; else delete p.protec; rendre(); info("Gardé ✔");
  };
  return {
    conseils, aRetirer, manquants,
    ouvrir(q) { p = q; b = JSON.parse(JSON.stringify(q.protec || [])); $("#proTitre").textContent = `Protéger ${q.nom}`; dessiner(); ouvrirDlg("#proDlg"); $("#proDlg .dlg").scrollTop = 0; },
    resume: (q) => (q.protec || []).map((x) => `${nomP(x.t)} depuis le ${jourTxt(x.d)}`).join(", "),
    signal: (q) => manquants(q).length + aRetirer(q).length > 0,
    // Pour « Au jardin » : [titre, [[planche, texte]]]
    semaine: () => { const P = etat().planches; return [["À protéger", P.flatMap((q) => { const G = {}; for (const c of manquants(q)) (G[c.t[0]] ||= []).push(...c.noms); return Object.entries(G).map(([t, l]) => { const n = [...new Set(l)]; return [q, `${nomP(t).toLowerCase()} (${n.slice(0, 4).join(", ")}${n.length > 4 ? "…" : ""})`]; }); })], ["À découvrir", P.flatMap((q) => aRetirer(q).map((r) => [q, nomP(r.t).toLowerCase()]))]].filter(([, l]) => l.length); },
  };
}
