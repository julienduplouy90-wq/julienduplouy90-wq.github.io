"use strict";
/* « Écrivez votre adresse » : on cherche l'adresse auprès de l'IGN (service public, sans clé), puis l'application s'ouvre sur la photo du jardin.
   L'adresse passe d'une page à l'autre dans sessionStorage, que l'application efface aussitôt lu : jamais dans le lien, jamais envoyée à notre serveur. */
{
  const f = document.querySelector("#adresse"), q = document.querySelector("#ou"), l = document.querySelector("#ouListe"), a = document.querySelector("#ouAide");
  let trouve = [], tour = 0, tempo = 0, cherche = null;
  const dire = (t) => { a.textContent = t; }, vider = () => { trouve = []; l.replaceChildren(); };
  const PRECIS = /housenumber|street|locality/;
  function chercher() {
    clearTimeout(tempo); const v = q.value.trim(), moi = ++tour; if (v.length < 4) { vider(); dire(""); return (cherche = null); }
    return (cherche = (async () => {
      try {
        const r = await fetch(`https://data.geopf.fr/geocodage/search?limit=5&autocomplete=1&q=${encodeURIComponent(v)}`, { signal: AbortSignal.timeout?.(10000) }); if (!r.ok) throw 0; const L = (await r.json()).features || []; if (moi !== tour) return;
        trouve = L; l.replaceChildren(...L.map((x, i) => { const li = document.createElement("li"), b = document.createElement("button"); b.type = "button"; b.dataset.i = i; b.textContent = x.properties.label; li.append(b); return li; }));
        dire(L.length ? "" : "Adresse introuvable. Essayez la rue et la ville.");
      } catch { if (moi === tour) { vider(); dire("La recherche ne répond pas. Réessayez, ou commencez sans adresse."); } }
    })());
  }
  function partir(x) {
    const p = x.properties, dep = String(p.depcode || p.citycode || p.postcode || "").slice(0, 2);
    if (dep === "97" || dep === "98") return dire("Mister Potager ne connaît pour l'instant que les climats de France métropolitaine.");
    const [lon, lat] = x.geometry.coordinates;
    try { sessionStorage.setItem("planif-potager-adresse", JSON.stringify({ lon, lat, dep, texte: p.label, large: PRECIS.test(p.type) ? 0 : 300, t: Date.now() })); } catch { /* sans stockage : l'application s'ouvre normalement */ }
    dire("On va voir votre jardin…"); location.href = f.action;
  }
  q.addEventListener("input", () => { clearTimeout(tempo); tour++; cherche = null; tempo = setTimeout(chercher, 250); });
  f.addEventListener("keydown", (e) => { // flèches : du champ à la liste, et retour
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return; const B = [q, ...l.querySelectorAll("button")], i = B.indexOf(e.target); if (i < 0 || B.length < 2) return;
    e.preventDefault(); B[(i + (e.key === "ArrowDown" ? 1 : B.length - 1)) % B.length].focus();
  });
  l.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) partir(trouve[b.dataset.i]); });
  f.addEventListener("submit", async (e) => {
    e.preventDefault(); if (q.value.trim().length < 4) { dire("Écrivez au moins la rue et la ville."); return q.focus(); }
    const attendu = cherche || chercher(); await attendu; if (cherche !== attendu || !trouve.length) return;
    if (trouve.length === 1 || PRECIS.test(trouve[0].properties.type) && trouve[0].properties.score > 0.9) return partir(trouve[0]);
    dire("Touchez votre adresse dans la liste."); l.querySelector("button").focus();
  });
  // « Créer mon potager », plus bas dans la page ou depuis une page de conseils : on revient au champ, prêt à écrire.
  const la = () => q.focus({ preventScroll: true });
  document.addEventListener("click", (e) => { if (e.target.closest('a[href="#adresse"]')) { e.preventDefault(); f.scrollIntoView({ block: "center" }); la(); } });
  if (location.hash === "#adresse") addEventListener("load", () => setTimeout(() => { f.scrollIntoView({ block: "center" }); la(); }, 60)); // après le saut du navigateur, qui enlève le curseur du champ
  addEventListener("pageshow", (e) => { if (e.persisted) dire(""); });
}
