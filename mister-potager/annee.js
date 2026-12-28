"use strict";
/* Le film du haut de page : une année au potager, tournée image par image dans la vraie vue 3D de l'application.
   L'image d'attente est prise en août ; le film commence début avril et boucle ; le curseur va de janvier à décembre. L'image fixe reste tant que le film n'est pas prêt, ou si l'appareil demande moins de mouvement ou moins de données. */
{
  const MOIS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
  // Kilos récoltés, relevés dans l'application au début, au milieu et à la fin de chaque mois.
  const KILOS = [0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 3, 5, 6, 10, 14, 19, 24, 29, 35, 42, 50, 58, 64, 69, 74, 75, 77, 78, 78, 79];
  const $ = (id) => document.getElementById(id), fond = $("fond"), film = fond.querySelector("video"), curseur = $("curseur"), jouer = $("jouer");
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches || !!(navigator.connection && navigator.connection.saveData), tel = matchMedia("(max-width: 860px)").matches;
  // Même formule que le tournage : place dans la boucle (0 à 1) -> moment de l'année en mois. Le film ralentit pendant la pousse.
  const DEBUT = 3.35, P = 2 * Math.PI, moment = (s) => DEBUT + 12 * (s - (0.3 / P) * (Math.sin(P * (s - 0.25)) + 1));
  const place = (t) => { let a = 0, b = 1; const v = t < DEBUT ? t + 12 : t; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (moment(m) < v) a = m; else b = m; } return (a + b) / 2; };
  let charge = false, veut = false, tenu = false, vu = "", reprise = 0, attend = null;

  function charger() {
    if (charge) return; charge = true;
    film.src = `img/annee${tel ? "-tel" : ""}.mp4`; film.preload = "auto"; film.load();
  }
  function dire(t) {
    const m = Math.min(11, Math.floor(t)), kg = KILOS[Math.min(35, Math.floor(t * 3))] || 0, mot = MOIS[m] + "|" + kg; if (mot === vu) return; vu = mot;
    $("nomMois").textContent = MOIS[m]; curseur.setAttribute("aria-valuetext", MOIS[m]); $("kilos").textContent = kg ? `${kg} kg récolté${kg > 1 ? "s" : ""}` : "Le potager se repose";
  }
  function suivre() {
    if (film.duration && !tenu) { const t = moment(film.currentTime / film.duration) % 12; curseur.value = t; dire(t); }
    if (!film.paused) requestAnimationFrame(suivre);
  }
  const dessin = (d) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
  function bouton() { jouer.innerHTML = dessin(veut ? "M7 5h4v14H7zM13 5h4v14h-4z" : "M8 5v14l11-7z"); jouer.setAttribute("aria-label", veut ? "Arrêter le film" : "Faire défiler l'année"); }
  function lire() { veut = true; bouton(); charger(); film.play().catch((e) => { if (e.name === "NotAllowedError") { veut = false; bouton(); } }); }
  function arreter() { veut = false; clearTimeout(reprise); film.pause(); bouton(); }

  // Une recherche à la fois : le film suit le doigt sans s'engorger.
  function aller(t) {
    dire(t); charger(); film.classList.add("la"); const s = place(Math.min(11.99, t)); if (!film.duration || film.seeking) { attend = s; return; }
    attend = null; film.currentTime = Math.min(film.duration - 0.05, s * film.duration);
  }
  for (const e of ["seeked", "loadedmetadata"]) film.addEventListener(e, () => { if (attend !== null) { const s = attend; attend = null; film.currentTime = Math.min(film.duration - 0.05, s * film.duration); } });
  film.addEventListener("playing", () => { film.classList.add("la"); requestAnimationFrame(suivre); });

  curseur.addEventListener("input", () => { tenu = true; clearTimeout(reprise); film.pause(); aller(+curseur.value); });
  curseur.addEventListener("change", () => { reprise = setTimeout(() => { tenu = false; if (veut) lire(); }, 1200); }); // on relâche : l'année repart d'elle-même, sauf si on l'avait arrêtée
  curseur.addEventListener("keydown", (e) => {
    const v = +curseur.value, r = { ArrowLeft: v - 1, ArrowDown: v - 1, ArrowRight: v + 1, ArrowUp: v + 1, Home: 0, End: 11.9 }[e.key]; if (r === undefined) return;
    e.preventDefault(); arreter(); tenu = true; curseur.value = Math.max(0, Math.min(11.9, r)); aller(+curseur.value); reprise = setTimeout(() => { tenu = false; }, 1200);
  });
  jouer.addEventListener("click", () => (veut ? arreter() : (tenu = false, lire())));
  bouton();
  if (!calme) addEventListener("load", lire, { once: true });
  // Hors de l'écran, le film s'arrête ; il reprend au retour.
  new IntersectionObserver(([x]) => { if (!veut) return; if (x.isIntersecting) { if (charge) film.play().catch(() => {}); } else film.pause(); }).observe(fond);
}
