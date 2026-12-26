/* Logique pure de Boussole : dates, étapes d'un choix, ce qui ressort, retours, sauvegarde.
   Aucun accès à la page ni au stockage. Testée par tests/logique.test.cjs. */
const Logique = (() => {
  const deux = (n) => String(n).padStart(2, "0");
  const jourDe = (d) => `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
  function ajouter(jour, { jours = 0, mois = 0 }) {
    const [a, m, j] = jour.split("-").map(Number);
    const fin = new Date(a, m + mois, 0).getDate();
    return jourDe(new Date(a, m - 1 + mois, Math.min(j, fin) + jours));
  }

  const lisible = (jour) => { if (!jour) return ""; const [a, m, j] = jour.split("-").map(Number); return new Date(a, m - 1, j).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }); };

  const RIEN = () => ({ id: "rien", type: "rien", texte: "" });
  const ESSAI = () => ({ id: "essai", type: "essai", texte: "" });
  const nouveauChoix = (question, id, jour) => ({
    id, question, cree: jour, statut: "encours", etape: "question", echeance: "",
    options: [RIEN(), ESSAI()], retour: "", accord: {}, pire: {},
    ami: { option: "", texte: "" },
    decision: { option: "", pourquoi: "", pas: "", revoir: "", le: "" },
    criteres: null, bilan: null,
  });

  const nomOption = (o) => !o ? "" : o.type === "rien" ? "Ne rien changer"
    : o.type === "essai" ? (o.texte.trim() ? `Un petit essai : ${o.texte.trim()}` : "Un petit essai d’abord")
    : o.texte.trim() || "Option sans nom";

  const criteresDe = (boussole) => [
    ...boussole.compte.map((c) => ({ ...c, genre: "compte" })),
    ...boussole.refus.map((c) => ({ ...c, genre: "refus" })),
  ].filter((c) => c.texte.trim());

  const etapes = (choix, criteres) => [
    "question", "options", "retour",
    ...(criteres.length ? choix.options.map((o) => `accord-${o.id}`) : []),
    "pire", "ami", "resultat", "decision",
  ];

  const cite = (t) => `« ${t} »`;
  const liste = (l) => l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} et ${l[l.length - 1]}`;

  /* Pour une option : ce dont elle rapproche, ce dont elle éloigne, ce qui reste sans réponse. */
  function accordDe(choix, criteres, o) {
    const v = choix.accord[o.id] || {};
    return {
      plus: criteres.filter((c) => v[c.id] === 1),
      moins: criteres.filter((c) => v[c.id] === -1),
      vide: criteres.filter((c) => v[c.id] === undefined),
    };
  }

  /* « t’éloigne de X et te ramène vers Y » : ce qu'on ne veut plus ne se dit pas comme ce qui compte. */
  function perte(moins) {
    const t = (g) => liste(moins.filter((c) => c.genre === g).map((c) => cite(c.texte)));
    return [t("compte") && `t’éloigne de ${t("compte")}`, t("refus") && `te ramène vers ${t("refus")}`].filter(Boolean).join(" et ");
  }

  function analyser(choix, criteres, jour) {
    const ressort = [], contradictions = [], manques = [];
    const opts = choix.options, nom = (o) => cite(nomOption(o));
    const acc = new Map(opts.map((o) => [o.id, accordDe(choix, criteres, o)]));
    const complet = criteres.length > 0 && opts.every((o) => !acc.get(o.id).vide.length);
    const val = (o, c) => choix.accord[o.id][c.id];
    let phare = null;

    if (complet) {
      phare = opts.find((o) => opts.every((p) => p === o ||
        (criteres.every((c) => val(o, c) >= val(p, c)) && criteres.some((c) => val(o, c) > val(p, c))))) || null;
      const sansPerte = opts.filter((o) => !acc.get(o.id).moins.length);
      const pareil = opts.every((o) => criteres.every((c) => val(o, c) === val(opts[0], c)));
      if (pareil) ressort.push("Ta boussole ne départage pas tes options : elles se valent sur ce qui compte pour toi. Prends la plus simple, ou cherche ce que ta boussole oublie.");
      else if (phare) ressort.push(`${nom(phare)} fait aussi bien ou mieux que les autres sur chaque point de ta boussole.`);
      else if (sansPerte.length === 1) ressort.push(`${nom(sansPerte[0])} est la seule option qui ne t’éloigne de rien d’important.`);
      else if (!sansPerte.length) ressort.push("Chaque option te coûte quelque chose d’important. La question devient : à quoi acceptes-tu de renoncer, cette fois ?");
      else ressort.push("Aucune option ne l’emporte partout. Regarde ce que chacune apporte et ce qu’elle coûte, juste en dessous.");
    }
    for (const o of opts) {
      const r = acc.get(o.id).moins.filter((c) => c.genre === "refus");
      if (r.length) ressort.push(`${nom(o)} te ramène vers ce que tu ne veux plus : ${liste(r.map((c) => cite(c.texte)))}.`);
    }
    const remise = (o) => (choix.pire[o.id] || {}).remise;
    for (const o of opts) if (remise(o) === "non") ressort.push(`Tu ne te vois pas te remettre du pire de ${nom(o)}. Si tu la choisis, prévois d’abord un filet.`);
    if (choix.retour === "facile") ressort.push("Tu peux revenir en arrière facilement. Le vrai risque est d’y passer trop de temps : décide aujourd’hui, tu corrigeras en route.");
    if (choix.retour === "couteux" || choix.retour === "impossible") ressort.push("Revenir en arrière serait difficile. Un petit essai t’apprendrait beaucoup avant de t’engager.");

    const ami = opts.find((o) => o.id === choix.ami.option);
    if (ami && phare && ami !== phare) contradictions.push(`Tu conseillerais ${nom(ami)} à un ami, mais ta boussole penche vers ${nom(phare)}. Qu’est-ce que tu t’imposes que tu n’imposerais pas à un ami ?`);
    else if (ami && acc.get(ami.id).moins.length) contradictions.push(`Tu conseillerais ${nom(ami)} à un ami, alors que cette option ${perte(acc.get(ami.id).moins)}.`);
    if (choix.retour === "facile") for (const o of opts) if (remise(o) === "non") contradictions.push(`Tu dis pouvoir revenir en arrière facilement, mais pas te remettre du pire de ${nom(o)}. L’un des deux est à revoir.`);
    if (choix.retour === "impossible" && choix.echeance && choix.echeance <= jour) contradictions.push("Tu te donnes jusqu’à aujourd’hui pour un choix sans retour possible. Cette date est-elle vraiment imposée, ou peux-tu dormir dessus ?");
    const rien = opts.find((o) => o.type === "rien"), ar = rien && acc.get(rien.id);
    if (ar && ar.moins.length && !ar.plus.length) contradictions.push(`Ne pas choisir est aussi un choix : ne rien changer ${perte(ar.moins)}, sans rien t’apporter.`);

    if (!criteres.length) manques.push("Ta boussole est vide : rien ne dit encore ce qui compte pour toi.");
    else if (!complet) manques.push(`Tu n’as pas comparé toutes tes options à ta boussole. Il reste : ${liste(opts.filter((o) => acc.get(o.id).vide.length).map(nom))}.`);
    if (opts.filter((o) => o.type === "libre").length < 2) manques.push("Tu n’as écrit qu’une option à toi. Y a-t-il une autre voie que tu écartes trop vite ?");
    if (!choix.retour) manques.push("Tu n’as pas dit si tu peux revenir en arrière.");
    const sansPire = opts.filter((o) => o.type === "libre" && !((choix.pire[o.id] || {}).texte || "").trim() && !remise(o));
    if (sansPire.length) manques.push(`Tu n’as pas regardé le pire réaliste de ${liste(sansPire.map(nom))}.`);
    if (!choix.ami.option && !choix.ami.texte.trim()) manques.push("Tu n’as pas écrit ce que tu conseillerais à un ami.");
    if (!choix.echeance) manques.push("Ce choix n’a pas de date : il peut traîner longtemps.");
    return { ressort, contradictions, manques };
  }

  /* Le résumé à écouter : une liste de phrases courtes, où les guillemets deviennent des pauses (certaines voix les prononcent). */
  function resume(choix, criteres, jour) {
    const fin = (t) => { const x = t.trim().replace(/[\s.,;:]+$/, ""); return /[?!…]$/.test(x) ? x : `${x}.`; };
    const encours = choix.statut === "encours", d = choix.decision;
    const r = analyser(choix, criteres, jour), noms = choix.options.map(nomOption);
    const p = [`Voici le résumé de ton choix. ${fin(choix.question)}`];
    if (encours && choix.echeance) p.push(choix.echeance <= jour ? "Tu veux décider aujourd’hui." : `Tu veux décider avant le ${lisible(choix.echeance)}.`);
    p.push(`Tes options : ${noms.slice(0, -1).join(", ")}, ou ${noms[noms.length - 1]}.`);
    for (const o of choix.options) {
      const a = accordDe(choix, criteres, o), pire = choix.pire[o.id] || {}, l = [];
      const mots = (x, g) => liste(x.filter((c) => c.genre === g).map((c) => c.texte.trim()));
      if (mots(a.plus, "compte")) l.push(`te rapproche de : ${mots(a.plus, "compte")}`);
      if (mots(a.plus, "refus")) l.push(`te protège de : ${mots(a.plus, "refus")}`);
      if (mots(a.moins, "compte")) l.push(`t’éloigne de : ${mots(a.moins, "compte")}`);
      if (l.length) p.push(`${nomOption(o)} : cette option ${l.join(", et ")}.`);
      if ((pire.texte || "").trim()) p.push(`${l.length ? "" : `${nomOption(o)}. `}Au pire : ${fin(pire.texte)}${{ oui: " Tu t’en remettrais.", difficile: " Tu t’en remettrais difficilement." }[pire.remise] || ""}`);
    }
    if (r.ressort.length) p.push("Ce qui ressort.", ...r.ressort);
    if (choix.ami.texte.trim()) p.push(`À un ami, tu dirais : ${fin(choix.ami.texte)}`);
    if (r.contradictions.length) p.push("Ce qui se contredit.", ...r.contradictions);
    if (encours) {
      if (r.manques.length) p.push("Ce qu’il te manque pour trancher.", ...r.manques);
      p.push("Voilà. Rien de tout ça ne décide à ta place. À toi de décider.");
    } else {
      p.push(`Tu as décidé : ${fin(nomOption(choix.options.find((o) => o.id === d.option)))}`);
      if (d.pourquoi.trim()) p.push(`Pourquoi : ${fin(d.pourquoi)}`);
      if (d.pas.trim()) p.push(`Ton premier pas : ${fin(d.pas)}`);
      if (choix.statut === "decide") p.push(`Je te demanderai si c’était un bon choix le ${lisible(d.revoir)}.`);
    }
    return p.map((t) => t.replace(/\s*«\s*/g, ", ").replace(/\s*»/g, ",").replace(/^, /, "").replace(/: ?, /g, ": ").replace(/,+\s*([.,?!])/g, "$1").replace(/\s+/g, " ").trim());
  }

  const aRevoir = (choix, jour) => choix.filter((c) => c.statut === "decide" && c.decision.revoir && c.decision.revoir <= jour);

  function tendances(choix) {
    const revus = choix.filter((c) => c.statut === "revu" && c.bilan);
    const compte = { oui: 0, mitige: 0, non: 0 };
    for (const c of revus) compte[c.bilan.note]++;
    const phrases = [];
    if (revus.length < 3) return { compte, phrases };
    const bons = revus.filter((c) => c.bilan.note === "oui"), rates = revus.filter((c) => c.bilan.note === "non");
    const frequent = (l, signe) => {
      const n = new Map();
      for (const c of l) for (const k of c.criteres || []) if ((c.accord[c.decision.option] || {})[k.id] === signe) { const x = n.get(k.texte) || { texte: k.texte, refus: k.genre === "refus", fois: 0 }; x.fois++; n.set(k.texte, x); }
      return [...n.values()].filter((x) => x.fois >= 2).sort((a, b) => b.fois - a.fois)[0];
    };
    const p = frequent(bons, 1), m = frequent(rates, -1);
    if (p) phrases.push(`${p.fois} de tes bons choix te ${p.refus ? "protégeaient" : "rapprochaient"} de ${cite(p.texte)}.`);
    if (m) phrases.push(`${m.fois} de tes mauvais choix ${m.refus ? "te ramenaient vers" : "t’éloignaient de"} ${cite(m.texte)}.`);
    const part = (l, debut) => { if (l.length >= 2) phrases.push(`${debut} : ${l.filter((c) => c.bilan.note === "oui").length} bons choix sur ${l.length}.`); };
    part(revus.filter((c) => c.ami.option && c.ami.option === c.decision.option), "Quand tu as suivi le conseil que tu donnerais à un ami");
    part(revus.filter((c) => c.ami.option && c.ami.option !== c.decision.option), "Quand tu as fait autrement que ce conseil");
    part(revus.filter((c) => c.decision.option === "essai"), "Quand tu as commencé par un petit essai");
    part(revus.filter((c) => c.decision.option === "rien"), "Quand tu n’as rien changé");
    return { compte, phrases };
  }

  /* Relit une sauvegarde. Rend un état propre, ou null si ce n'en est pas une. */
  function lire(e) {
    const objet = (x) => x && typeof x === "object" && !Array.isArray(x);
    const txt = (x) => typeof x === "string" ? x : "";
    const idOk = (x) => typeof x === "string" && /^[a-z0-9]{1,40}$/i.test(x);
    const date = (x) => /^\d{4}-\d{2}-\d{2}$/.test(txt(x)) ? x : "";
    const parmi = (x, l) => l.includes(x) ? x : "";
    if (!objet(e) || e.v !== 1 || !objet(e.boussole) || !Array.isArray(e.choix)) return null;
    const items = (l) => (Array.isArray(l) ? l : []).filter((c) => objet(c) && idOk(c.id)).map((c) => ({ id: c.id, texte: txt(c.texte) }));
    if (e.choix.some((c) => !objet(c) || !idOk(c.id) || typeof c.question !== "string")) return null;
    const choix = e.choix.map((c) => {
      const n = nouveauChoix(c.question, c.id, date(c.cree) || "2026-01-01");
      const opts = (Array.isArray(c.options) ? c.options : []).filter((o) => objet(o) && idOk(o.id) && ["libre", "rien", "essai"].includes(o.type)).map((o) => ({ id: o.id, type: o.type, texte: txt(o.texte) }));
      if (!opts.some((o) => o.id === "rien")) opts.push(RIEN());
      if (!opts.some((o) => o.id === "essai")) opts.push(ESSAI());
      n.options = opts;
      n.statut = parmi(c.statut, ["encours", "decide", "revu"]) || "encours";
      n.etape = /^[a-z0-9-]{1,60}$/i.test(txt(c.etape)) ? c.etape : "question";
      n.echeance = date(c.echeance);
      n.retour = parmi(c.retour, ["facile", "couteux", "impossible"]);
      for (const o of opts) {
        const a = objet(c.accord) && c.accord[o.id], p = objet(c.pire) && c.pire[o.id];
        if (objet(a)) n.accord[o.id] = Object.fromEntries(Object.entries(a).filter(([k, v]) => idOk(k) && [1, 0, -1].includes(v)));
        if (objet(p)) n.pire[o.id] = { texte: txt(p.texte), remise: parmi(p.remise, ["oui", "difficile", "non"]) };
      }
      const connu = (x) => opts.some((o) => o.id === x) ? x : "";
      if (objet(c.ami)) n.ami = { option: connu(c.ami.option), texte: txt(c.ami.texte) };
      if (objet(c.decision)) n.decision = { option: connu(c.decision.option), pourquoi: txt(c.decision.pourquoi), pas: txt(c.decision.pas), revoir: date(c.decision.revoir), le: date(c.decision.le) };
      if (Array.isArray(c.criteres)) n.criteres = c.criteres.filter((k) => objet(k) && idOk(k.id)).map((k) => ({ id: k.id, texte: txt(k.texte), genre: k.genre === "refus" ? "refus" : "compte" }));
      if (objet(c.bilan) && parmi(c.bilan.note, ["oui", "mitige", "non"])) n.bilan = { note: c.bilan.note, appris: txt(c.bilan.appris), le: date(c.bilan.le) };
      if (n.statut !== "encours" && !n.decision.option) n.statut = "encours";
      if (n.statut === "revu" && !n.bilan) n.statut = "decide";
      return n;
    });
    return { v: 1, boussole: { compte: items(e.boussole.compte), refus: items(e.boussole.refus) }, choix, brouillon: txt(e.brouillon) };
  }

  return { jourDe, ajouter, lisible, resume, nouveauChoix, nomOption, criteresDe, etapes, accordDe, analyser, aRevoir, tendances, lire, liste };
})();
if (typeof module !== "undefined") module.exports = Logique;
