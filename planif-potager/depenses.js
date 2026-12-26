"use strict";
/* Mes dépenses (docs/DEPENSES.md) : ce que coûte le potager chaque année, face à la valeur des récoltes.
   S.depenses = [{ id, t, p (€), d (jour d'achat), n? (nom), a? (nombre d'années, pour ce qui dure) }].
   Ce qui dure est réparti en parts égales dès l'année de l'achat. */
const DEPENSES = {
  graines: ["Graines et plants"], terre: ["Terreau et compost"], engrais: ["Engrais et soins"], paillage: ["Paillage"], eau: ["Eau"], grain: ["Nourriture des poules"], autre: ["Autre, pour l'année"],
  // second nombre : durée proposée, en années (ordre de grandeur, modifiable)
  serre: ["Serre ou tunnel", 10], bacs: ["Bacs et bordures", 8], outils: ["Outils", 10], arrosage: ["Arrosage", 5], cuve: ["Récupérateur d'eau", 10], voiles: ["Voiles et filets", 3], tuteurs: ["Tuteurs et supports", 5], composteur: ["Composteur", 10], poulailler: ["Poulailler et clôture", 10], arbres: ["Arbres et arbustes", 15], dure: ["Autre, qui dure", 5],
};
const PRIX_MAX = 100000, ANS_MAX = 50;
function nettoyerDepenses(l, uid) {
  return (Array.isArray(l) ? l : []).filter((x) => x && Object.hasOwn(DEPENSES, x.t) && x.p > 0 && x.p <= PRIX_MAX && /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(x.d)).map((x) => {
    const a = DEPENSES[x.t][1];
    return { id: uid(), t: x.t, p: Math.round(x.p * 100) / 100, d: x.d, ...(x.n ? { n: String(x.n).slice(0, 40) } : {}), ...(a ? { a: Math.max(1, Math.min(ANS_MAX, Math.round(x.a) || a)) } : {}) };
  }).filter((x) => x.p > 0);
}
const anDep = (x) => +x.d.slice(0, 4), finDep = (x) => anDep(x) + (x.a || 1) - 1;
// Part d'une dépense qui compte pour une année, en centimes. Les centimes en trop vont aux premières années : le total des parts est le prix exact.
function partDep(x, an) {
  const c = Math.round(x.p * 100), n = x.a || 1, i = an - anDep(x), part = Math.floor(c / n);
  return i < 0 || i >= n ? 0 : part + (i < c - part * n ? 1 : 0);
}
function comptesDep(l, an) {
  const L = [...l].sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
  return {
    cout: L.reduce((s, x) => s + partDep(x, an), 0), sorti: L.reduce((s, x) => s + (anDep(x) === an ? Math.round(x.p * 100) : 0), 0),
    annee: L.filter((x) => !DEPENSES[x.t][1] && anDep(x) === an), dure: L.filter((x) => x.a && anDep(x) <= an && finDep(x) >= an), fini: L.filter((x) => x.a && finDep(x) < an),
  };
}
// « 1 020,50 € » → 1020.5 ; null si ce n'est pas un prix
function lirePrix(t) {
  const s = String(t).replace(/[\s\u00a0\u202f€]/g, "").replace(",", ".");
  return /^\d+(\.\d{1,2})?$/.test(s) && +s > 0 && +s <= PRIX_MAX ? +s : null;
}

function creerDepenses({ $, etat, esc, uid, isoJour, jourTxt, valeur, anPlan, memo, rendre: toutRendre, info, demander, ouvrirDlg }) {
  let vu = null, enCours = null, dureeChoisie = false;
  const liste = () => etat().depenses || [];
  const euros = (c) => { const s = c < 0 ? "− " : ""; c = Math.abs(c); return s + (c / 100).toLocaleString("fr-FR", { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 }) + " €"; };
  const nom = (x) => x.n || DEPENSES[x.t][0], ans = (n) => `${n} an${n > 1 ? "s" : ""}`;
  const ici = () => +isoJour().slice(0, 4);

  // L'estimation du plan vaut pour l'année en cours (comme dans le carnet), sauf si le potager démarre plus tard.
  function rendre(B) {
    const L = liste(), max = ici(), min = Math.min(max, ...L.map(anDep), ...(etat().recoltes || []).map((r) => +r.d.slice(0, 4))), an = vu && vu >= min && vu <= max ? vu : max;
    const C = comptesDep(L, an), note = Math.round(valeur(an)), debut = etat().debut, prevu = an === max && (!debut || anPlan() === an || +debut.slice(0, 4) < an) ? Math.round(B.eur) : 0, estime = !note && prevu > 0, rec = note || prevu, reste = rec * 100 - C.cout;
    const ligne = (x, sous, droite) => `<li><button type="button" data-dep="${x.id}"><span><b>${esc(nom(x))}</b><small>${sous}</small></span><strong>${droite}</strong></button></li>`;
    const groupe = (titre, l, f) => (l.length ? `<h3>${titre}</h3><ul class="deps">${l.map(f).join("")}</ul>` : "");
    $("#depenses").innerHTML = `<div class="notes-tete"><h2>Mes dépenses</h2><button type="button" class="btn" data-dep="">+ Dépense</button></div>` +
      (!L.length ? `<p class="note">Notez ce que le potager vous coûte : l'app vous dira s'il vous fait économiser. Ce qui dure (serre, bacs, outils) est réparti sur plusieurs années.</p>` :
      (min < max ? `<div class="dep-an"><button type="button" class="rond" data-an="${an - 1}" aria-label="Année précédente"${an <= min ? " disabled" : ""}>‹</button><b aria-live="polite">${an}</b><button type="button" class="rond" data-an="${an + 1}" aria-label="Année suivante"${an >= max ? " disabled" : ""}>›</button></div>` : "") +
      `<dl class="dep-bilan">${rec ? `<div><dt>${estime ? "Récoltes prévues par le plan" : `Récolté en ${an}`}</dt><dd>${euros(rec * 100)}</dd></div>` : ""}<div><dt>Dépenses de ${an}</dt><dd>${euros(rec ? -C.cout : C.cout)}</dd></div>` +
      (rec ? `<div class="dep-solde${reste < 0 ? " dep-moins" : ""}"><dt>${reste < 0 ? (estime ? "Il manquerait" : "Il manque") + " pour couvrir les dépenses" : `Le potager vous ${estime ? "rapporterait" : "rapporte"}`}</dt><dd>${euros(Math.abs(reste))}</dd></div>` : "") + `</dl>` +
      `<p class="note">${!rec ? `Aucune récolte notée en ${an}.` : estime ? "Aucune récolte notée cette année : c'est l'estimation du plan, au prix du bio au marché." : `Récoltes notées, au prix du bio au marché.${an === max && prevu > note ? ` Sur l'année entière, le plan en prévoit environ ${euros(prevu * 100)}.` : ""}`}</p>` +
      groupe("Pour l'année", C.annee, (x) => ligne(x, (x.n ? DEPENSES[x.t][0] + " · " : "") + jourTxt(x.d), euros(partDep(x, an)))) +
      groupe("Ce qui dure", C.dure, (x) => ligne(x, `${euros(Math.round(x.p * 100))} sur ${ans(x.a)}, jusqu'en ${finDep(x)}`, `${euros(partDep(x, an))}<small> / an</small>`)) +
      groupe("Entièrement compté", C.fini, (x) => ligne(x, `${euros(Math.round(x.p * 100))}, de ${anDep(x)} à ${finDep(x)}`, euros(0))) +
      (C.dure.length || C.sorti !== C.cout ? `<p class="note">Payé en ${an} : ${euros(C.sorti)}</p>` : ""));
  }

  const f = (q) => $("#depDlg").querySelector(q);
  function apercu() {
    const a = DEPENSES[f("#depType").value][1], p = lirePrix(f("#depPrix").value), n = +f("#depAns").value, d = f("#depDate").value;
    f("#depAnsBloc").hidden = !a;
    const x = a && p && Number.isInteger(n) && n >= 1 && n <= ANS_MAX && d ? { p, a: n, d } : null;
    f("#depSoit").hidden = !a; f("#depSoit").textContent = x ? `Soit ${Number.isInteger(p * 100 / n) ? "" : "environ "}${euros(partDep(x, finDep(x)))} par an, ${n > 1 ? `de ${anDep(x)} à ${finDep(x)}` : `en ${anDep(x)}`}.` : "Le prix sera réparti sur ces années.";
  }
  function ouvrir(x) {
    enCours = x || null; dureeChoisie = !!x;
    f("h2").textContent = x ? "Modifier la dépense" : "Nouvelle dépense";
    f("#depType").value = x ? x.t : "graines"; f("#depPrix").value = x ? String(x.p).replace(".", ",") : ""; f("#depDate").max = isoJour(); f("#depDate").value = x ? x.d : isoJour(); f("#depNom").value = x?.n || ""; f("#depAns").value = x?.a || "";
    f("#depSuppr").hidden = !x; apercu(); ouvrirDlg("#depDlg");
  }
  function garder() {
    const t = f("#depType").value, a = DEPENSES[t][1], p = lirePrix(f("#depPrix").value), d = f("#depDate").value, n = f("#depNom").value.trim(), y = Number(f("#depAns").value);
    const non = (q, m) => { info(m); f(q).focus(); };
    if (!p) return non("#depPrix", "Indiquez le prix payé, par exemple 45 ou 12,50.");
    if (a && !(Number.isInteger(y) && y >= 1 && y <= ANS_MAX)) return non("#depAns", `Indiquez une durée entre 1 et ${ANS_MAX} ans.`);
    if (!d || d > isoJour() || d < "2000") return non("#depDate", "Indiquez la date de l'achat, aujourd'hui au plus tard.");
    const x = { id: enCours?.id || uid(), t, p, d, ...(n ? { n } : {}), ...(a ? { a: y } : {}) };
    memo();
    etat().depenses = enCours ? liste().map((o) => (o.id === x.id ? x : o)) : [...liste(), x];
    if (!enCours) vu = anDep(x);
    $("#depDlg").close(); toutRendre(); info("Dépense gardée ✔");
  }
  $("#depType").innerHTML = [["Pour l'année", (x) => !x[1]], ["Ce qui dure", (x) => x[1]]].map(([g, ok]) => `<optgroup label="${g}">${Object.entries(DEPENSES).filter(([, x]) => ok(x)).map(([k, x]) => `<option value="${k}">${x[0]}</option>`).join("")}</optgroup>`).join("");
  $("#depType").onchange = () => { const a = DEPENSES[$("#depType").value][1]; if (a && (!dureeChoisie || !f("#depAns").value)) f("#depAns").value = a; apercu(); };
  $("#depAns").oninput = () => { dureeChoisie = true; apercu(); };
  $("#depPrix").oninput = $("#depDate").oninput = apercu;
  $("#depDlg form").addEventListener("submit", (e) => { e.preventDefault(); garder(); });
  $("#depFermer").onclick = () => $("#depDlg").close();
  $("#depSuppr").onclick = async () => {
    const x = enCours; $("#depDlg").close();
    if (!x || !(await demander(`Supprimer « ${nom(x)} », ${euros(Math.round(x.p * 100))} ?`))) return;
    memo(); etat().depenses = liste().filter((o) => o.id !== x.id); toutRendre(); info("Dépense supprimée");
  };
  $("#depenses").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.an) { vu = +b.dataset.an; return toutRendre(); }
    ouvrir(b.dataset.dep ? liste().find((x) => x.id === b.dataset.dep) : null);
  });
  return { rendre };
}
