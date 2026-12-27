{
  const $ = (id) => document.getElementById(id), CLE = "choix-serre-1";
  const { euros, m2 } = Moteur;
  let lu = null;
  try { lu = JSON.parse(localStorage.getItem(CLE)); } catch { /* navigation privée */ }
  let r, compare, haut; // compare et haut : null tant que la personne n'y a pas touché

  function charger(d) {
    r = Moteur.nettoyer(d?.r);
    compare = Array.isArray(d?.compare) ? d.compare.filter((i) => TYPES.some((t) => t.id === i)).slice(0, 3) : null;
    if (compare && !compare.length) compare = null;
    haut = typeof d?.haut === "number" && d.haut >= 0.5 && d.haut <= 4.5 ? d.haut : null;
    $("protege").checked = d?.protege === true;
  }
  const etat = () => ({ r, compare, haut, protege: $("protege").checked });

  /* Questions */
  function questions() {
    $("questions").innerHTML = QUESTIONS.map((q) => q.pas
      ? `<div><label class="curseur" for="q-${q.id}">${q.titre}<output id="v-${q.id}" for="q-${q.id}"></output></label>
         <input type="range" id="q-${q.id}" data-q="${q.id}" min="0" max="${q.pas.length - 1}" step="1">
         ${q.id === "surface" ? `<label class="coche"><input type="checkbox" id="q-mur"><span>J'ai un mur libre, au soleil</span></label>` : ""}</div>`
      : `<fieldset><legend>${q.titre}${q.aide ? ` <small>${q.aide}</small>` : ""}</legend><div class="puces">${q.choix.map((c) =>
        `<label><input type="${q.multi ? "checkbox" : "radio"}" id="q-${q.id}-${c.v}" name="${q.id}" value="${c.v}"><span>${c.t}</span></label>`).join("")}</div></fieldset>`).join("")
      + `<button type="button" id="recommencer">Remettre les réponses de départ</button>`;
    poser();
  }
  function poser() {
    for (const q of QUESTIONS) {
      if (q.pas) $("q-" + q.id).value = q.pas.indexOf(r[q.id]);
      else for (const c of q.choix) $(`q-${q.id}-${c.v}`).checked = q.multi ? r[q.id].includes(c.v) : r[q.id] === c.v;
    }
    $("q-mur").checked = r.mur;
  }
  $("questions").addEventListener("input", (e) => {
    const el = e.target;
    if (el.id === "q-mur") r.mur = el.checked;
    else if (el.dataset.q) r[el.dataset.q] = QUESTIONS.find((q) => q.id === el.dataset.q).pas[+el.value];
    else if (el.type === "checkbox") r.usage = [...document.querySelectorAll("[name=usage]:checked")].map((x) => x.value);
    else r[el.name] = el.value;
    compare = haut = null;
    rendre();
  });
  $("questions").addEventListener("click", (e) => {
    if (e.target.id !== "recommencer") return;
    charger(null); poser(); rendre();
  });

  /* Résultats */
  const fourchette = (f) => (f[0] === f[1] ? euros(f[0]) : `${euros(f[0])} à ${euros(f[1])}`);
  const liste = (x) => `<ul>${x.plus.map((p) => `<li class="oui">${p}</li>`).join("")}${x.moins.map((p) => `<li class="non">${p}</li>`).join("")}</ul>`;
  const surfaceDe = (t) => Math.max(t.surf[0], Math.min(t.surf[1], r.surface));

  function rendre() {
    const { retenues, ecartees, piste } = Moteur.classer(r), top = retenues.slice(0, 3), g = top[0];
    for (const q of QUESTIONS) if (q.pas) {
      const v = q.id === "budget" ? euros(r.budget) : m2(r.surface);
      $("v-" + q.id).textContent = v; $("q-" + q.id).setAttribute("aria-valuetext", v);
    }

    const vedette = g?.type || piste.type;
    $("scene").innerHTML = Dessin.dessiner(vedette, g ? r.surface : piste.reponses.surface || r.surface);
    if (g) {
      const c = Moteur.cout(g.type, r.surface);
      $("gagnante").innerHTML = `<h2>${g.type.nom}</h2><p>${g.type.resume}</p><div class="prix"><div><b>${fourchette(g.achat)}</b>installée par vous, ${m2(r.surface)}</div><div><b>${euros(c.total / 10)} par an</b>sur dix ans, rechanges compris</div></div>`;
    } else {
      const n = piste.reponses, quoi = [n.surface && `une surface de ${m2(n.surface)}`, n.budget && `un budget de ${euros(n.budget)}`, n.montage && "du temps pour bricoler"].filter(Boolean);
      const phrase = quoi.length > 1 ? quoi.slice(0, -1).join(", ") + " et " + quoi.at(-1) : quoi[0];
      $("gagnante").innerHTML = `<h2>Aucune serre ne va avec tout ça</h2><p>La plus proche est ${piste.type.art}. Il faudrait ${phrase}.</p><button type="button" id="debloquer">Changer ces réponses</button>`;
      $("debloquer").onclick = () => { Object.assign(r, n); poser(); rendre(); };
    }
    $("barre").innerHTML = `${g ? g.type.nom : "Aucune serre ne convient"}<span>Voir</span>`;

    $("titre-podium").textContent = ["Aucune serre ne passe pour l'instant", "Une seule serre vous convient", "Les deux serres qui vous conviennent"][top.length] || "Les trois serres qui vous vont le mieux";
    $("podium").innerHTML = top.map((x) => `<article>${Dessin.dessiner(x.type, r.surface)}<h3>${x.type.nom}</h3><p class="petit">${fourchette(x.achat)} installée par vous</p>${liste(x)}</article>`).join("");
    const reste = [...retenues.slice(3).map((x) => ({ ...x, motifs: ["Possible, mais moins adaptée à vos réponses."] })), ...ecartees];
    const ouvert = $("ecartees").open;
    $("ecartees").innerHTML = `<summary>Pourquoi pas les autres&nbsp;?</summary><ul>${reste.map((x) => `<li><b>${x.type.nom}.</b> ${x.motifs.join(" ")}</li>`).join("")}</ul>`;
    $("ecartees").open = ouvert || !g;

    const tous = [...retenues, ...ecartees].map((x) => x.type.id), ids = compare || tous.slice(0, 3);
    comparer(ids); demarches(vedette); verifs();
    garder();
  }

  function comparer(ids) {
    const T = ids.map((i) => TYPES.find((t) => t.id === i)), cs = T.map((t) => Moteur.cout(t, surfaceDe(t)));
    $("choix").innerHTML = TYPES.map((t) => `<label><input type="checkbox" id="c-${t.id}" value="${t.id}" ${ids.includes(t.id) ? "checked" : ""}><span>${t.nom}</span></label>`).join("");
    const rang = (titre, f) => `<tr><th scope="row">${titre}</th>${T.map((t, i) => `<td>${f(t, i)}</td>`).join("")}</tr>`;
    $("tableau").innerHTML = `<table style="--n:${T.length}"><thead><tr><td></td>${T.map((t) => `<th scope="col" data-t="${t.id}">${t.nom}</th>`).join("")}</tr></thead><tbody>`
      + rang("Prix de la serre au m²", (t) => fourchette(t.pm2)) + rang("Surfaces courantes", (t) => `${String(t.surf[0]).replace(".", ",")} à ${m2(t.surf[1])}`)
      + Object.entries(CRITERES).map(([k, nom]) => rang(nom, (t) => `<div class="note ${t.note[k] <= 2 ? "bas" : ""}" role="img" aria-label="${t.note[k]} sur 5">${[1, 2, 3, 4, 5].map((n) => `<i class="${n <= t.note[k] ? "p" : ""}"></i>`).join("")}</div>${t.faits[k]}`)).join("") + `</tbody></table>`;

    const max = Math.max(...cs.map((c) => c.total)), bas = cs.indexOf(cs.reduce((a, b) => (b.total / surfaceDe(T[cs.indexOf(b)]) < a.total / surfaceDe(T[cs.indexOf(a)]) ? b : a)));
    $("phrase-cout").textContent = T.length > 1 ? `Au m² et sur dix ans, ${T[bas].art} revient le moins cher de cette comparaison : environ ${euros(cs[bas].total / surfaceDe(T[bas]) / 10)} par m² et par an.` : "Choisissez une deuxième serre plus haut pour comparer les coûts.";
    $("couts").innerHTML = `<div class="barres">${T.map((t, i) => {
      const s = surfaceDe(t), c = cs[i], p = c.postes.map((x, j) => ({ ...x, j })).filter((x) => x.milieu);
      return `<div><h3><span>${t.nom}, ${m2(s)}</span><b>${euros(c.total)}</b></h3><div class="pile" aria-hidden="true" style="width:${(c.total / max) * 100}%">${p.map((x) => `<i class="p${x.j}" style="flex:${x.milieu}"></i>`).join("")}</div><ul>${p.map((x) => `<li style="--c:var(--k${x.j})">${x.nom} : ${euros(x.milieu)}</li>`).join("")}</ul></div>`;
    }).join("")}</div>`;
  }
  $("choix").addEventListener("change", (e) => {
    // Une quatrième serre prend la place de la plus ancienne ; il en reste toujours une.
    const v = e.target.value, avant = [...$("tableau").querySelectorAll("thead th")].map((x) => x.dataset.t);
    compare = e.target.checked ? [...avant, v].slice(-3) : avant.length > 1 ? avant.filter((i) => i !== v) : avant;
    comparer(compare); garder(); $(e.target.id)?.focus();
  });

  function demarches(t) {
    const h = haut ?? Math.round((t ? Dessin.taille(t, r.surface).h : 2.2) * 10) / 10, d = Moteur.demarche(h, r.surface, $("protege").checked);
    $("haut").value = h; $("haut-v").textContent = h.toLocaleString("fr-FR", { minimumFractionDigits: 1 }) + "\u00a0m"; $("haut").setAttribute("aria-valuetext", $("haut-v").textContent);
    $("surf-v").textContent = m2(r.surface);
    const titre = { rien: "Non, aucune formalité", dp: "Oui, une déclaration préalable", pc: "Oui, un permis de construire" }[d.code];
    const texte = { rien: "Jusqu'à 1,80 m de haut, hors secteur protégé, une serre est dispensée de formalité.", dp: $("protege").checked ? "En secteur protégé, même une serre basse se déclare." : "C'est le cas de toute serre de plus de 1,80 m et jusqu'à 4 m de haut, quelle que soit sa surface en dessous de 2 000 m².", pc: $("protege").checked ? "En secteur protégé, le permis est demandé à partir de 4 m de haut." : "Au-delà de 4 m de haut, le permis est obligatoire." }[d.code];
    const taxe = { non: "Pas de taxe d'aménagement : sous 1,80 m, la surface ne compte pas.", exo: "Pas de taxe d'aménagement : les constructions de 5 m² ou moins en sont exonérées.", oui: "La taxe d'aménagement peut s'appliquer, sauf si votre commune exonère les petites serres de jardin." }[d.taxe];
    $("verdict").innerHTML = `<h3>${titre}</h3><p>${texte}</p><p>${taxe}</p><p>Une serre installée moins de trois mois est dispensée de formalité (quinze jours en secteur protégé). Dans tous les cas, votre commune peut avoir ses propres règles&nbsp;: demandez-lui le plan local d'urbanisme.</p><p class="petit"><a href="${SOURCES.urbanisme[1]}" target="_blank" rel="noopener">${SOURCES.urbanisme[0]}</a></p>`;
  }
  $("haut").addEventListener("input", () => { haut = +$("haut").value; demarches(); garder(); });
  $("protege").addEventListener("change", () => { const { retenues, piste } = Moteur.classer(r); demarches(retenues[0]?.type || piste.type); garder(); });

  function verifs() {
    const o = (x) => (r.surface * x).toLocaleString("fr-FR", { maximumFractionDigits: 1 });
    $("verifs").innerHTML = [
      ["Les ouvertures", `Portes et lucarnes doivent faire au moins 20 % du sol : ${o(.2)} m² pour ${m2(r.surface)}. Sinon, elle surchauffe dès le printemps.`],
      ["L'ancrage", "Demandez s'il est fourni. Les valeurs de vent annoncées ne valent que pour une serre bien ancrée."],
      ["Le traitement anti-UV", "Sans lui, le polycarbonate jaunit en 3 à 5 ans. Cherchez une garantie de 10 ans écrite."],
      ["La base et la livraison", "La base est souvent vendue à part, surtout pour le verre. Demandez son prix, et celui de la livraison."],
      ["La hauteur sur les bords", "Mesurez-la : une serre haute au milieu peut obliger à se baisser le long des parois."],
      ["La taille", "On conseille 8 à 12 m² pour le potager d'une famille de quatre."],
    ].map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join("");
  }
  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(etat())); } catch { /* sans mémoire */ } };

  $("releve").textContent = RELEVE;
  $("sources").innerHTML = Object.values(SOURCES).map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join("");
  const demarrer = (d) => {
    charger(d && d.r ? d : lu); questions(); rendre();
    const vue = new IntersectionObserver(([e]) => { $("barre").hidden = e.isIntersecting; }, { threshold: 0.25 });
    vue.observe($("reponse"));
  };
  window.claude?.hot?.snapshot(etat);
  if (window.claude?.hot?.ready) window.claude.hot.ready(demarrer); else demarrer(window.claude?.hot?.data);
}
