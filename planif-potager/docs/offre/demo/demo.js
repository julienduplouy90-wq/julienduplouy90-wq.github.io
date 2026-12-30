"use strict";
{
  const $ = (s) => document.querySelector(s);
  const L = { radis: "Radis", laitue: "Laitues", feve: "Fèves", epinard: "Épinards", pois: "Petits pois", navet: "Navets", ail: "Ail", pdt: "Pommes de terre", roquette: "Roquette", mache: "Mâche" };
  // Mêmes légumes que les images : à l'automne, puis au printemps. x, y : place du nom sous le bac, en % de l'image.
  const CLASSES = [["CP", 19, 57, "radis epinard", "radis laitue"], ["CE1", 50, 57, "epinard mache", "feve epinard"], ["CE2", 81, 57, "mache roquette", "pois navet"], ["CM1", 12.5, 77.5, "ail mache", "ail laitue"], ["CM2", 50, 77.5, "epinard roquette", "pdt"], ["Tous ensemble", 84, 77.5, "mache radis", "laitue roquette"]];
  const MOIS = "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split(" ");
  // D'après le calendrier de l'application, climat Bassin parisien et Centre.
  const FAIRE = { 8: [["Semer", "dès la rentrée : radis, roquette, épinards et mâche"]], 9: [["Planter", "l'ail, après le 15"], ["Récolter", "radis et roquette, puis les premiers épinards"]], 10: [["Planter", "l'ail"], ["Récolter", "mâche, derniers épinards"]], 11: [["Récolter", "la mâche"]], 0: [["Récolter", "la mâche"]], 1: [["Semer", "fèves et petits pois, après le 15"], ["Récolter", "la mâche"]], 2: [["Semer", "épinards, radis, navets"], ["Planter", "laitues et pommes de terre, après le 15"]], 3: [["Récolter", "radis et épinards, après le 15"]], 4: [["Récolter", "laitues, radis, épinards, roquette"]], 5: [["Récolter", "fèves et petits pois, puis ail et pommes de terre en fin de mois"]] };

  /* ---------- Onglets ---------- */
  const VUES = ["classe", "enseignant", "parents", "pancarte"];
  function aller(v, focus) { if (!VUES.includes(v)) v = "classe"; for (const x of VUES) { $("#" + x).hidden = x !== v; const t = $("#t-" + x); t.setAttribute("aria-selected", x === v); t.tabIndex = x === v ? 0 : -1; if (focus && x === v) t.focus(); } if (v !== "classe") arreter(); scrollTo(0, 0); }
  $("nav").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) location.hash = b.id.slice(2); });
  $("nav").addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const i = VUES.findIndex((v) => !$("#" + v).hidden); const v = VUES[(i + d + 4) % 4]; aller(v, true); history.replaceState(null, "", "#" + v); });
  addEventListener("hashchange", () => aller(location.hash.slice(1)));

  /* ---------- En classe ---------- */
  const fichier = (i) => `img/tout-${String(i === 29 ? 30 : i).padStart(2, "0")}.webp`, JOUE = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l14 8-14 8z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';
  let film = 0, choisie = -1, place = 18; const images = Array.from({ length: 30 }, (_, i) => { const x = new Image(); x.src = fichier(i); return x; });
  $("#noms").innerHTML = CLASSES.map(([n, x, y], i) => `<button data-i="${i}" aria-pressed="false" style="left:${x}%;top:${y}%">${n}</button>`).join("");
  function montrer(i) {
    const t = (8.5 + i / 3 + 0.001) % 12, m = Math.floor(t), repos = i === 29, avant = $("#photo").src; place = i;
    if (avant) $("#fondu").src = avant; const p = $("#photo"); if (avant !== images[i].src) { p.style.transition = "none"; p.style.opacity = 0; p.src = images[i].src; p.offsetWidth; p.style.transition = ""; p.style.opacity = 1; }
    const nom = repos ? "Juillet et août" : ["Début ", "Mi-", "Fin "][Math.floor((t % 1) * 3 + 0.01)] + MOIS[m];
    $("#temps").value = i; $("#temps").setAttribute("aria-valuetext", nom); $("#quand").textContent = nom;
    $("#gestes").innerHTML = repos ? "L'école est fermée : les bacs sont vides et se reposent sous un paillage." : FAIRE[m].map(([a, b]) => `<b>${a}</b> ${b}`).join(". ") + ".";
    document.querySelectorAll("#noms button").forEach((b, k) => { const c = CLASSES[k], ici = k === choisie; b.setAttribute("aria-pressed", ici); b.innerHTML = c[0] + (ici ? `<small>${repos ? "Au repos" : c[i < 18 ? 3 : 4].split(" ").map((x) => L[x]).join(", ")}</small>` : ""); });
  }
  function arreter() { clearInterval(film); film = 0; $("#jouer").innerHTML = JOUE; $("#jouer").setAttribute("aria-label", "Faire défiler l'année"); }
  $("#jouer").onclick = () => { if (film) return arreter(); if (place === 29) montrer(0); $("#jouer").innerHTML = PAUSE; $("#jouer").setAttribute("aria-label", "Pause"); film = setInterval(() => { montrer(place + 1); if (place === 29) arreter(); }, 650); };
  $("#temps").oninput = (e) => { arreter(); montrer(+e.target.value); };
  $("#noms").onclick = (e) => { const b = e.target.closest("button"); if (b) { choisie = choisie === +b.dataset.i ? -1 : +b.dataset.i; montrer(place); } };

  /* ---------- L'enseignant ---------- */
  const trait = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICO = { semer: trait('<path d="M12 21v-9M12 12C12 7 9 5 4 5c0 5 3 7 8 7M12 14c0-4 3-6 8-6 0 4-3 6-8 6"/>'), arroser: trait('<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>'), desherber: trait('<path d="M12 15V8M12 11C9 11 7 9 7 6c3 0 5 2 5 5M12 9c0-3 2-5 5-5 0 3-2 5-5 5M4 15h16M12 15v3M12 18l-3 3M12 18l3 3"/>'), pailler: trait('<path d="M3 19h18M5 15l6-3M13 15l6-3M4 10l5 2M12 9l6 1M9 16l5 1"/>'), observer: trait('<circle cx="10" cy="10" r="6"/><path d="M15 15l6 6"/>'), recolter: trait('<path d="M3 10h18l-2 10H5zM7 10a5 5 0 0 1 10 0"/>') };
  const GESTES = { semer: ["Semé", "semé"], arroser: ["Arrosé", "arrosé"], desherber: ["Désherbé", "désherbé autour des"], pailler: ["Paillé", "paillé autour des"], observer: ["Observé", "observé"], recolter: ["Récolté", "récolté"] }, LES = { feve: "les fèves", epinard: "les épinards" };
  const NEWS = [{ d: "15 mars", t: "Les fèves sont sorties de terre." }, { d: "8 mars", t: "Nous avons semé les épinards." }]; let quoi = "epinard", geste = "arroser", image = "";
  function enseignant() {
    $("#legumes").innerHTML = ["feve", "epinard"].map((x) => `<button data-x="${x}" aria-pressed="${x === quoi}"><img src="img/${x}.webp" alt="">${L[x]}</button>`).join("");
    $("#actions").innerHTML = Object.entries(GESTES).map(([k, g]) => `<button data-x="${k}" aria-pressed="${k === geste}">${ICO[k]}${g[0]}</button>`).join("");
  }
  const garder = (z, x) => { enseignant(); $(`${z} [data-x="${x}"]`).focus(); $("#publier").disabled = false; $("#etat").textContent = ""; };
  $("#legumes").onclick = (e) => { const b = e.target.closest("button"); if (b) { quoi = b.dataset.x; garder("#legumes", quoi); } };
  $("#actions").onclick = (e) => { const b = e.target.closest("button"); if (b) { geste = b.dataset.x; garder("#actions", geste); } };
  $("#fichier").onchange = (e) => { const f = e.target.files[0]; if (!f) return; image = URL.createObjectURL(f); $("#fichierMot").textContent = "Photo prête ✓"; $("#publier").disabled = false; };
  $("#publier").onclick = () => {
    NEWS.unshift({ d: "22 mars", t: `Nous avons ${GESTES[geste][1]} ${/ des$/.test(GESTES[geste][1]) ? LES[quoi].slice(4) : LES[quoi]}.`, image, neuf: true }); image = ""; $("#fichier").value = ""; $("#fichierMot").textContent = "Ajouter une photo de la planche"; $("#publier").disabled = true; nouvelles();
    $("#etat").innerHTML = 'C\'est noté ✓ <button type="button">Voir la page des parents</button>'; $("#etat button").onclick = () => { location.hash = "parents"; };
  };

  /* ---------- Les parents ---------- */
  function nouvelles() { $("#nouvelles").replaceChildren(...NEWS.map((n) => { const li = document.createElement("li"), d = document.createElement("time"), t = document.createElement("span"); d.textContent = n.d; t.textContent = n.t; li.append(d, t); if (n.neuf) li.className = "neuf"; if (n.image) { const i = new Image(); i.src = n.image; i.alt = "Photo de la planche"; li.append(i); } return li; })); }
  const devenir = (b) => { $("#devenir").src = b ? "img/ce1-25.webp" : "img/ce1-18.webp"; $("#devenir").alt = b ? "La planche des CE1 début mai : grandes fèves et épinards bien fournis" : "La planche des CE1 en ce moment : jeunes fèves et épinards"; $("#bientot").setAttribute("aria-pressed", b); $("#maintenant").setAttribute("aria-pressed", !b); };
  $("#bientot").onclick = () => devenir(true); $("#maintenant").onclick = () => devenir(false);
  let vient = false; const fete = () => { $("#venir").setAttribute("aria-pressed", vient); $("#venir").textContent = vient ? "Nous venons ✓" : "Nous venons"; $("#familles").textContent = `${11 + vient} familles viennent. Aucun nom n'est affiché.`; }; $("#venir").onclick = () => { vient = !vient; fete(); };

  /* ---------- Au jardin ---------- */
  const uneCase = (k, mot) => `<div class="case"><i>${ICO[k]}</i>${mot}</div>`;
  $("#affiche").innerHTML = `<p class="titre">La planche des CE1</p>` + [["feve", "Récolte en juin"], ["epinard", "Récolte dès la mi-avril"]].map(([x, r]) => `<div class="ligne"><img src="img/${x}.webp" alt=""><b>${L[x]}<small>${r}</small></b>${uneCase("semer", "Semé")}${uneCase("arroser", "Levé").replace(ICO.arroser, trait('<path d="M12 21V10M12 13c-4 0-6-2-6-5 4 0 6 2 6 5zM12 11c0-3 2-5 6-5 0 3-2 5-6 5z"/>'))}${uneCase("recolter", "Récolté")}</div>`).join("") + `<div class="semaine"><b></b>${["Lundi", "Mardi", "Jeudi", "Vendredi"].map((j) => `<b>${j}</b>`).join("")}${[["arroser", "Arrosé"], ["desherber", "Désherbé"], ["observer", "Observé"]].map(([k, m]) => `<span>${ICO[k]}${m}</span>` + "<i></i>".repeat(4)).join("")}</div>`;

  arreter(); montrer(18); enseignant(); nouvelles(); fete(); aller(location.hash.slice(1));
}
