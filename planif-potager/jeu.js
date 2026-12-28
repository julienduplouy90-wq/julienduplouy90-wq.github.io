"use strict";
/* Ma progression : grades, défi du mois, objectif de l'année, collection et trophées (docs/JEU.md).
   Tout se calcule avec ce que la personne note déjà (« C'est fait », carnet de récolte) : rien n'est à remplir en plus, et ce qui
   était noté avant compte aussi. Aucune récompense pour ouvrir l'app. Tous les potagers de l'appareil comptent ensemble.
   S.jeu = { vise: { année: [kg, moment du choix] }, defis: { "AAAA-MM": défi relevé }, g: gestes cochés d'un plan effacé depuis }. */
const GRADES = [
  // nom, gestes qu'il faut, ce que Mister Potager reçoit
  ["Graine", 0, ""],
  ["Jeune pousse", 5, "Mister Potager gagne son chapeau de paille."],
  ["Jardinier", 15, "Mister Potager gagne ses gants."],
  ["Bon jardinier", 40, "Mister Potager gagne son arrosoir."],
  ["Expert", 80, "Mister Potager gagne une cagette de légumes."],
  ["Maître du potager", 150, "Mister Potager gagne l'arrosoir doré et le ruban d'or."],
];
/* Un défi par mois et par niveau. Le premier possible dans le climat est retenu ; il ne demande jamais de récolter un légume précis qui n'est pas au plan.
   sa : semis au chaud, sd : semis en place, pla : plantation, rec : récolte, div : nombre de légumes différents récoltés dans le mois. */
const DEFIS = {
  debutant: [["note"], ["pla:ail", "sd:pois", "note"], ["sd:radis", "pla:oignon", "sa:tomate", "sa:laitue"], ["pla:pdt", "sd:radis", "pla:oignon", "sa:laitue"], ["pla:tomate", "sd:haricot", "sd:radis", "sd:laitue"], ["sd:haricot"], ["rec:courgette", "rec:haricot", "rec:fraisier", "div:1"], ["rec:tomate", "rec:haricot", "div:2"], ["pla:fraisier", "sd:radis", "rec:courge", "div:2"], ["rec:carotte", "rec:poireau", "div:1"], ["pla:ail", "rec:poireau", "note"], ["note"]],
  intermediaire: [["rec:panais", "note"], ["sd:feve", "pla:echalote", "sa:poireau", "note"], ["sd:carotte", "pla:pdt", "sa:poireau"], ["sd:betterave", "sd:carotte", "sd:pois"], ["pla:courge", "sd:betterave"], ["pla:poireau"], ["sd:navet", "pla:chou", "sd:laitue", "div:4"], ["sd:epinard", "sd:navet", "div:5"], ["sd:epinard", "rec:betterave", "div:4"], ["rec:poireau", "div:4"], ["sd:feve", "sd:pois", "rec:panais", "note"], ["rec:poireau", "note"]],
  avance: [["sa:laitue", "rec:poireau", "note"], ["sa:poivron", "sa:tomate", "sa:celeri", "note"], ["sa:celeri"], ["sa:melon", "sa:chou-fleur", "sd:panais"], ["pla:aubergine", "pla:chou-fleur", "sd:blette"], ["sd:chicoree"], ["div:5"], ["div:8"], ["rec:celeri", "div:7"], ["div:6"], ["div:3"], ["div:2"]],
};
const NOTES_DEFI = { 0: "Notez les légumes que vous voulez cette année", 1: "Notez vos envies pour le printemps", 10: "Notez ce qui a bien marché cette année", 11: "Notez ce que vous changerez l'an prochain" };
// « Semez des radis » ; le nombre conseillé change avec le niveau quand on plante pied par pied.
const DES = { ail: "de l'ail", pdt: "des pommes de terre", chou: "des choux", "chou-fleur": "des choux-fleurs", feve: "des fèves", pois: "des petits pois", celeri: "du céleri", chicoree: "de la chicorée", echalote: "des échalotes", poireau: "des poireaux", panais: "des panais", radis: "des radis", laitue: "des salades", haricot: "des haricots", courge: "des courges", epinard: "des épinards", fraisier: "des fraisiers", tomate: "des tomates" };
const COMBIEN = { "pla:tomate": "3 tomates", "pla:fraisier": "6 fraisiers", "pla:courge": "2 courges", "pla:aubergine": "4 aubergines", "rec:fraisier": "des fraises" };
function nettoyerJeu(j) {
  if (!j || typeof j !== "object") return null;
  const vise = Object.fromEntries(Object.entries(j.vise || {}).filter(([a, v]) => /^20\d\d$/.test(a) && Array.isArray(v) && v[0] >= 1 && v[0] <= 9999).map(([a, v]) => [a, [Math.round(v[0]), +v[1] || 0]]));
  const defis = Object.fromEntries(Object.entries(j.defis || {}).filter(([m, d]) => /^20\d\d-(0[1-9]|1[0-2])$/.test(m) && /^(note|(sa|sd|pla|rec|div):[\w-]{1,20})$/.test(d)));
  const g = Math.max(0, Math.min(9999, Math.round(j.g) || 0));
  return Object.keys(vise).length || Object.keys(defis).length || g ? { ...(Object.keys(vise).length ? { vise } : {}), ...(Object.keys(defis).length ? { defis } : {}), ...(g ? { g } : {}) } : null;
}
// Le plan est effacé ou l'année recommence : les gestes cochés, qui partent avec lui, restent acquis.
function jeuGarde(s) { const n = Object.keys(s.faits || {}).length; return s.jeu || n ? { jeu: { ...(s.jeu || {}), g: (s.jeu?.g || 0) + n } } : {}; }

function creerJeu({ $, etat, tous, culture, cultures, calPlein, abri, moitie, ico, nomBas, kgTxt, fmt, isoJour, jourTxt, bilan, memo, rendre: toutRendre, info, ouvrirDlg, ouvrirQuand, ouvrirRecolte, ouvrirNote, MOIS_LONG }) {
  const LEG = cultures.filter((c) => c.rdt), trait = (d) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const kilos = (x) => fmt(x, x < 100 && Math.round(x * 10) % 10 ? 1 : 0);
  const niveau = () => { try { const n = localStorage.getItem("planif-potager-niveau"); return DEFIS[n] ? n : "debutant"; } catch { return "debutant"; } };
  const ici = () => isoJour().slice(0, 4), mois = () => isoJour().slice(0, 7);

  /* ---------- Les comptes ---------- */
  function comptes() {
    const E = tous(), rec = E.flatMap((s) => s.recoltes || []).filter((r) => culture(r.c)), faits = new Map(), vise = {}, defis = {};
    let g = 0; // le même geste, dans un potager et dans sa copie, ne compte qu'une fois
    for (const s of E) {
      for (const [k, d] of Object.entries(s.faits || {})) { const p = k.split("|"); faits.set(k + d, { id: p[0], quoi: p[p.length - 1], d }); }
      for (const [a, v] of Object.entries(s.jeu?.vise || {})) if (!vise[a] || v[1] > vise[a][1]) vise[a] = v;
      Object.assign(defis, s.jeu?.defis); g += s.jeu?.g || 0;
    }
    const F = [...faits.values()], L = {}, A = {}, paniers = new Set();
    for (const r of rec) {
      const l = (L[r.c] ||= { g: 0, d: r.d }), a = (A[r.d.slice(0, 4)] ||= { kg: 0, eur: 0, mois: new Set() });
      l.g += r.g; if (r.d < l.d) l.d = r.d; a.kg += r.g / 1000; a.eur += (r.g / 1000) * culture(r.c).prix; a.mois.add(+r.d.slice(5, 7)); paniers.add(r.c + r.d);
    }
    const gestes = F.length + g + paniers.size; let grade = 0; while (GRADES[grade + 1] && gestes >= GRADES[grade + 1][1]) grade++;
    return { rec, F, g, L, A, vise, defis, gestes, grade, notes: E.flatMap((s) => s.notes || []) };
  }

  /* ---------- Le défi du mois ---------- */
  const auPlan = () => new Set(tous().flatMap((s) => s.planches.flatMap((p) => [...Object.values(p.cases), ...Object.values(p.sous || {}), ...Object.values(p.apres || {})])).map((x) => culture(x)?.idb));
  function possible(d, m) {
    const [q, id] = d.split(":"); if (q === "note" || q === "div") return true; const c = culture(id); if (abri(c, false)) return false;
    if (q === "rec" && !auPlan().has(id)) return false; // on ne récolte pas ce qu'on n'a pas planté
    // tout le mois, ou au moins toute sa seconde moitié : un défi ne doit pas devenir un mauvais conseil en route
    return calPlein(c, false)[q].some(([a, b]) => [0, 12].some((k) => Math.min(b - k, m + 1) - Math.max(a - k, m + 0.5) > 0.4));
  }
  function defiDe(m, niv = niveau()) { const l = DEFIS[niv][m]; return l.find((d) => possible(d, m)) || "note"; }
  function texteDefi(d, m) {
    const [q, id] = d.split(":"); if (q === "note") return NOTES_DEFI[m] || "Notez une idée pour votre potager"; if (q === "div") return +id > 1 ? `Récoltez ${id} légumes différents` : "Récoltez un légume de votre potager";
    const c = culture(id), quoi = COMBIEN[d] || DES[id] || `des ${nomBas(c)}s`, quand = q === "rec" ? "" : moitie(calPlein(c, false)[q], m);
    return `${q === "rec" ? "Récoltez" : q === "pla" ? "Plantez" : "Semez"} ${quoi}${q === "sa" ? " au chaud" : ""}${quand ? ", " + quand : ""}`;
  }
  function avance(d, M, C) { // [fait, but]
    const [q, id] = d.split(":"), la = (x) => x.d.startsWith(M);
    if (q === "note") return [C.notes.some(la) ? 1 : 0, 1]; if (q === "div") return [new Set(C.rec.filter(la).map((r) => r.c)).size, +id];
    if (q === "rec") return [C.rec.some((r) => r.c === id && la(r)) ? 1 : 0, 1];
    return [C.F.some((f) => f.id === id && f.quoi === (q === "pla" ? "pla" : "sem") && la(f)) ? 1 : 0, 1];
  }
  function defi(C) {
    const M = mois(), m = +M.slice(5) - 1, garde = C.defis[M]; let d = garde || defiDe(m), [n, but] = avance(d, M, C);
    if (garde && n < but) { d = defiDe(m); [n, but] = avance(d, M, C); } // décoché ou effacé depuis
    const [q, id] = d.split(":"), tot = ["sa", "sd", "pla"].includes(q) && moitie(calPlein(culture(id), false)[q], m) === "après le 15" && +isoJour().slice(8) <= 15;
    return { M, m, d, q, id, n, but, ok: n >= but, tot, txt: texteDefi(d, m) };
  }
  const releves = (C) => Object.keys(C.defis).length;

  /* ---------- Les trophées ---------- */
  function trophees(C) {
    const an = Object.values(C.A), haut = (k) => Math.max(0, ...an.map((a) => a[k])), nb = Object.keys(C.L).length, plein = (l) => Math.max(0, ...an.map((a) => l.filter((m) => a.mois.has(m)).length)), sais = (l) => (an.some((a) => l.some((m) => a.mois.has(m))) ? 1 : 0);
    const vises = Object.entries(C.vise).map(([a, [kg]]) => Math.min(1, (C.A[a]?.kg || 0) / kg)), T = (id, nom, sous, n, but, dessin, dire) => ({ id, nom, sous, n: Math.min(n, but), but, ok: n >= but - 1e-9, dessin, dire: dire || ((x) => `${fmt(Math.floor(x))} sur ${but}`) });
    return [
      T("semis", "Premier semis", "Un semis coché « C'est fait »", C.F.some((f) => f.quoi === "sem") || C.g ? 1 : 0, 1, "M12 21v-9M12 12C12 7 9 5 4 5c0 5 3 7 8 7M12 14c0-4 3-6 8-6 0 4-3 6-8 6"),
      T("recolte", "Première récolte", "Un légume noté dans le carnet", C.rec.length ? 1 : 0, 1, "M4 10h16l-2 9H6zM8 10l3-6M16 10l-3-6M9 13v3M15 13v3"),
      T("cinq", "Panier varié", "5 légumes différents récoltés", nb, 5, "M7 21c-3-4-3-8 0-10 3 2 3 6 0 10zM7 11V7M17 21c-3-4-3-8 0-10 3 2 3 6 0 10zM17 11V7M12 9V3"),
      T("quinze", "Grand maraîcher", "15 légumes différents récoltés", nb, 15, "M3 12h18l-2 8H5zM6 12a3 3 0 0 1 5-2 3 3 0 0 1 6 0 2 2 0 0 1 1 2M12 7V3"),
      T("dix", "10 kilos", "10 kg récoltés dans l'année", haut("kg"), 10, "M5 20h14l-2-11H7zM9 9a3 3 0 1 1 6 0M10 14h4", (x) => `${kilos(x)} kg sur 10`),
      T("cinquante", "50 kilos", "50 kg récoltés dans l'année", haut("kg"), 50, "M12 4v16M7 20h10M5 7h14M5 7l-3 6h6zM19 7l-3 6h6z", (x) => `${kilos(x)} kg sur 50`),
      T("cent", "100 € de légumes", "Au prix du bio, dans l'année", haut("eur"), 100, "M17 6.500A7 7 0 1 0 17 17.500M4 10h9M4 14h9", (x) => `${fmt(Math.floor(x))} € sur 100`),
      T("ete", "Tout un été", "Une récolte en juin, juillet et août", plein([6, 7, 8]), 3, "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300 19 19M19 5l-1.700 1.700M6.700 17.300 5 19", (x) => `${x} mois sur 3`),
      T("hiver", "Récolte d'hiver", "Un légume en décembre, janvier ou février", sais([12, 1, 2]), 1, "M12 2v20M3.300 7l17.400 10M20.700 7 3.300 17M9 4l3 2.500L15 4M9 20l3-2.500 3 2.500"),
      T("saisons", "Les quatre saisons", "Une récolte à chaque saison, dans l'année", Math.max(0, ...an.map((a) => [[3, 4, 5], [6, 7, 8], [9, 10, 11], [12, 1, 2]].filter((l) => l.some((m) => a.mois.has(m))).length)), 4, "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3v18M3 12h18", (x) => `${x} saison${x > 1 ? "s" : ""} sur 4`),
      T("defis", "Trois défis", "3 défis du mois relevés", releves(C), 3, "M6 21V4M6 4h11l-2 4 2 4H6"),
      T("but", "Objectif atteint", "Les kilos que vous visiez, dans l'année", Math.max(0, ...vises), 1, "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 12h.01", (x) => (vises.length ? `${Math.floor(x * 100)} %` : "Choisissez d'abord un objectif")),
    ];
  }
  const medaille = (t) => `<i class="medaille${t.ok ? " ok" : ""}">${trait(t.dessin)}</i>`;

  /* ---------- Morceaux de page ---------- */
  const image = (g, l) => `<img src="icones/jeu-${g}.webp" width="${l}" height="${l}" alt="">`;
  const jauge = (n, but, dit) => `<div class="jauge" role="progressbar" aria-label="${dit}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.min(100, Math.floor((n / but) * 100))}"><i style="width:${Math.min(100, (n / but) * 100)}%"></i></div>`;
  function prochain(C) { const s = GRADES[C.grade + 1]; if (!s) return "Vous avez atteint le plus haut grade."; const r = s[1] - C.gestes; return `Encore ${r} geste${r > 1 ? "s" : ""} pour devenir ${s[0]}`; }
  const versGrade = (C) => { const a = GRADES[C.grade][1], s = GRADES[C.grade + 1]; return s ? jauge(C.gestes - a, s[1] - a, "Vers le grade suivant") : ""; };
  function blocDefi(D) {
    const b = (f, t) => `<button type="button" class="btn${f === "comment" ? "" : " plein"}" data-jeu="${f}">${t}</button>`;
    const quoi = D.ok ? "" : D.tot ? b("comment", "Comment faire") : D.q === "note" ? b("note", "Écrire une note") : D.q === "rec" || D.q === "div" ? b("recolte", "J'ai récolté") : b("fait", "C'est fait") + b("comment", "Comment faire");
    return `<div class="defi${D.ok ? " ok" : ""}"><small>Défi ${/^[ao]/.test(MOIS_LONG[D.m]) ? "d'" : "de "}${MOIS_LONG[D.m]}</small><b>${D.txt}</b>${D.ok ? `<p class="gagne">✓ Défi relevé</p>` : D.q === "div" && D.but > 1 ? `<p>${D.n} sur ${D.but} ce mois-ci</p>` : ""}${quoi ? `<div class="actions">${quoi}</div>` : ""}</div>`;
  }
  let enEdition = false;
  const conseil = () => { const kg = bilan().kg, k = { debutant: 0.5, intermediaire: 0.75, avance: 1 }[niveau()], v = kg * k; return { kg, v: kg < 1 ? 20 : v < 10 ? Math.max(1, Math.round(v)) : Math.round(v / 5) * 5 }; };
  function blocBut(C, ou) {
    const an = ici(), v = C.vise[an], kg = C.A[an]?.kg || 0;
    if (!v || enEdition === ou) {
      const c = conseil();
      return `<h3>Mon objectif ${an}</h3><p class="note">${c.kg >= 1 && !etat().exemple ? `Votre plan peut donner environ ${fmt(c.kg)} kg sur une saison entière.${c.v < Math.round(c.kg) ? ` À votre niveau, ${fmt(c.v)} kg serait déjà très bien.` : ""}` : "Combien de kilos de légumes voulez-vous récolter cette année ?"}</p>
        <form class="viser" data-ou="${ou}"><label>Je vise<span><input type="number" inputmode="numeric" min="1" max="9999" step="1" value="${v ? v[0] : c.v}" aria-label="Kilos visés"> kg</span></label><button class="btn plein">${v ? "Changer" : "C'est parti"}</button></form>`;
    }
    const reste = v[0] - kg;
    return `<h3>Mon objectif ${an}</h3><p class="but"><b>${kilos(kg)}</b> kg sur ${fmt(v[0])}</p>${jauge(kg, v[0], "Vers l'objectif de l'année")}<p class="note">${reste <= 0 ? "Objectif atteint. Bravo !" : kg ? `Encore ${kilos(reste)} kg.` : "La jauge avance à chaque récolte notée."} <button type="button" class="lien" data-jeu="viser" data-ou="${ou}">Changer</button></p>`;
  }
  function carte(C) {
    const D = defi(C), nb = LEG.filter((c) => C.L[c.id]).length, T = trophees(C);
    $("#jeu").innerHTML = `<div class="jeu-tete">${image(C.grade, 96)}<div><h2>${GRADES[C.grade][0]}</h2>${versGrade(C)}<p class="note">${prochain(C)}</p></div></div>${blocDefi(D)}
      <button type="button" class="jeu-plus" data-jeu="ouvrir"><span><b>Ma progression</b><small>${nb} légume${nb > 1 ? "s" : ""} sur ${LEG.length} · ${T.filter((t) => t.ok).length} trophée${T.filter((t) => t.ok).length > 1 ? "s" : ""} sur ${T.length}</small></span><i aria-hidden="true">›</i></button>`;
  }
  function fenetre(C) {
    const D = defi(C), T = trophees(C), plan = new Set(etat().exemple ? [] : etat().planches.flatMap((p) => Object.values(p.cases)).map((x) => culture(x)?.idb)), rang = (c) => (C.L[c.id] ? 0 : plan.has(c.id) ? 1 : 2);
    const L = LEG.map((c, i) => [c, i]).sort((a, b) => rang(a[0]) - rang(b[0]) || a[1] - b[1]).map((x) => x[0]), nb = LEG.filter((c) => C.L[c.id]).length, d = releves(C);
    $("#jeuPage").innerHTML = `<section class="jeu-haut">${image(C.grade, 180)}<h3>${GRADES[C.grade][0]}</h3><p>${C.gestes} geste${C.gestes > 1 ? "s" : ""} au jardin</p>${versGrade(C)}<p class="note">${prochain(C)}</p>
        <ol class="grades">${GRADES.map(([n, s], i) => `<li class="${i <= C.grade ? "ok" : ""}"${i === C.grade ? ' aria-current="step"' : ""}>${image(i, 64)}<b>${n}</b><small>${i <= C.grade ? "obtenu" : `${s} gestes`}</small></li>`).join("")}</ol>
        <p class="note">Un geste, c'est un semis ou une plantation cochés « C'est fait », ou une récolte notée.</p></section>
      <section>${blocDefi(D)}${d ? `<p class="note">${d} défi${d > 1 ? "s" : ""} relevé${d > 1 ? "s" : ""} en tout.</p>` : ""}</section>
      <section>${blocBut(C, "page")}</section>
      <section><h3>Ma collection <small>${nb} sur ${LEG.length}</small></h3><p class="note">Un légume prend ses couleurs à la première récolte notée.</p><ul class="collec">${L.map((c) => { const x = C.L[c.id]; return `<li><button type="button" data-carte="${c.id}" class="${x ? "ok" : ""}"><i>${ico(c)}</i><b>${c.court || c.nom.split(" (")[0]}</b><small>${x ? kgTxt(Math.round(x.g)) : plan.has(c.id) ? "au potager" : "à récolter"}</small></button></li>`; }).join("")}</ul></section>
      <section><h3>Mes trophées <small>${T.filter((t) => t.ok).length} sur ${T.length}</small></h3><ul class="trophees">${[...T.filter((t) => t.ok), ...T.filter((t) => !t.ok)].map((t) => `<li class="${t.ok ? "ok" : ""}">${medaille(t)}<div><b>${t.nom}</b><small>${t.sous}</small>${t.ok ? `<em>Obtenu</em>` : t.but > 1 || t.id === "but" ? `<em>${t.dire(t.n)}</em>` : ""}</div></li>`).join("")}</ul></section>`;
  }

  /* ---------- Ce qu'on vient de gagner : dit une fois, après le geste, jamais au démarrage ---------- */
  const deja = new Set(); let avant = null, file = [], minuterie = 0;
  function annoncer(C) {
    const T = trophees(C).filter((t) => t.ok), M = mois(), acquis = new Set([...GRADES.slice(1, C.grade + 1).map((_, i) => "g" + (i + 1)), ...T.map((t) => "t" + t.id), ...(C.defis[M] ? ["d" + M] : [])]);
    // d'un coup, beaucoup de gestes : une sauvegarde chargée, un potager venu du compte. On ne dérange pas pour ça.
    if (avant && C.gestes - avant.gestes < 13 && C.gestes >= avant.gestes) for (const k of acquis) if (!avant.acquis.has(k) && !deja.has(k)) file.push(k[0] === "g" ? { g: +k.slice(1) } : k[0] === "d" ? { d: 1 } : { t: T.find((t) => "t" + t.id === k) });
    for (let g = 1; g <= C.grade; g++) compter("grade" + g); for (const k of acquis) deja.add(k); avant = { gestes: C.gestes, acquis }; if (file.length) attendre();
  }
  function attendre() { clearTimeout(minuterie); minuterie = setTimeout(() => (document.querySelector("dialog[open]:not(#jeuDlg)") || !$("#carte") ? attendre() : feter()), 700); }
  function feter() {
    const L = file; file = []; const g = Math.max(-1, ...L.map((x) => x.g ?? -1)), T = L.filter((x) => x.t).map((x) => x.t), d = L.some((x) => x.d); if (!L.length) return;
    if (d && g < 0 && !T.length) return info("Défi du mois relevé ✔"); // le petit message suffit
    $("#fetTxt").innerHTML = (g > 0 ? `${image(g, 200)}<h2>Vous voilà ${GRADES[g][0]}</h2><p>${GRADES[g][2]}</p>` : `<h2>${T.length > 1 ? "Nouveaux trophées" : "Nouveau trophée"}</h2>`) + (d ? `<p class="gagne">✓ Défi du mois relevé</p>` : "") + (T.length ? `<ul class="trophees">${T.map((t) => `<li class="ok">${medaille(t)}<div><b>${t.nom}</b><small>${t.sous}</small></div></li>`).join("")}</ul>` : "");
    ouvrirDlg("#fetDlg");
  }
  // Pour le tableau de bord : « un défi relevé », « un objectif choisi »… une fois par appareil et par sujet, sans rien sur la personne ni sur ses récoltes.
  const tente = new Set();
  function compter(quoi) {
    const K = "planif-potager-jeu-dit", cle = quoi + (quoi === "defi" ? mois() : quoi === "objectif" ? ici() : "");
    try {
      if (window.DEMO3D || navigator.webdriver || !/^http/.test(location.protocol) || localStorage.getItem("planif-potager-moi") === "1") return; const dit = (localStorage.getItem(K) || "").split(" "); if (dit.includes(cle) || tente.has(cle)) return; tente.add(cle);
      fetch("attente.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ quoi: "jeu", geste: quoi }) }).then((r) => r.ok && localStorage.setItem(K, [...(localStorage.getItem(K) || "").split(" ").filter(Boolean), cle].slice(-60).join(" "))).catch(() => {});
    } catch { /* rien */ }
  }

  /* ---------- Chaque changement du potager passe ici ---------- */
  // Avant l'enregistrement : le défi du mois est retenu dès qu'il est relevé, et oublié si on décoche.
  let C = null;
  function suivre() {
    C = comptes(); const D = defi(C), S = etat(), la = S.jeu?.defis?.[D.M];
    if (D.ok && C.defis[D.M] !== D.d) { S.jeu = { ...S.jeu, defis: { ...S.jeu?.defis, [D.M]: D.d } }; compter("defi"); }
    else if (!D.ok && la) { const { [D.M]: _, ...r } = S.jeu.defis; S.jeu = { ...S.jeu, defis: r }; } else return;
    C = comptes();
  }
  function rendre() {
    if (!C) C = comptes(); carte(C); $("#jeuBut").hidden = !!etat().exemple; $("#jeuBut").innerHTML = blocBut(C, "recoltes"); if ($("#jeuDlg").open) fenetre(C); annoncer(C);
  }
  function ouvrir() { enEdition = false; C = comptes(); fenetre(C); ouvrirDlg("#jeuDlg"); compter("vu"); }
  function agir(e) {
    const b = e.target.closest("[data-jeu], [data-carte]"); if (!b) return; const a = b.dataset.jeu, D = defi(comptes());
    if (b.dataset.carte) { const c = culture(b.dataset.carte), x = C.L[c.id]; return x ? info(`${c.nom.split(" (")[0]} : ${kgTxt(Math.round(x.g))} en tout, première récolte le ${jourTxt(x.d)} ${x.d.slice(0, 4)}`) : ouvrirQuand(c, false); }
    if (a === "ouvrir") ouvrir(); else if (a === "comment") ouvrirQuand(culture(D.id), false); else if (a === "recolte") ouvrirRecolte(D.q === "rec" ? D.id : undefined); else if (a === "note") ouvrirNote({});
    else if (a === "viser") { enEdition = b.dataset.ou; rendre(); document.querySelector(`.viser[data-ou="${b.dataset.ou}"] input`)?.focus(); }
    else if (a === "fait") { memo(); (etat().faits ||= {})[D.id + "|" + (D.q === "pla" ? "pla" : "sem")] = isoJour(); toutRendre(); }
  }
  function viser(e) {
    const f = e.target.closest(".viser"); if (!f) return; e.preventDefault(); const kg = Math.round(+f.querySelector("input").value); if (!(kg >= 1 && kg <= 9999)) return info("Écrivez un nombre de kilos, de 1 à 9 999.");
    memo(); const S = etat(); S.jeu = { ...S.jeu, vise: { ...S.jeu?.vise, [ici()]: [kg, Date.now()] } }; enEdition = false; toutRendre(); info(`Objectif ${ici()} : ${fmt(kg)} kg ✔`); compter("objectif");
  }
  for (const z of ["#jeu", "#jeuBut", "#jeuDlg"]) { $(z).addEventListener("click", agir); $(z).addEventListener("submit", viser); }
  $("#jeuFermer").onclick = () => $("#jeuDlg").close(); $("#fetOk").onclick = () => $("#fetDlg").close(); $("#fetVoir").onclick = () => { $("#fetDlg").close(); if (!$("#jeuDlg").open) ouvrir(); };
  addEventListener("mister-niveau", () => toutRendre()); // le défi suit le niveau
  return { suivre, rendre, ouvrir, nouvelle: (id) => comptes().rec.filter((r) => r.c === id).length === 1, defiDe, texteDefi };
}
