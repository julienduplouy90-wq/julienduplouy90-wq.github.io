"use strict";
/* Sur téléphone, le bouton « Créer mon potager » suit en bas de l'écran, sauf quand un autre bouton de la page est déjà visible. */
{
  const barre = document.querySelector("#suivre"), vus = new Set();
  if (barre && "IntersectionObserver" in window) {
    const o = new IntersectionObserver((l) => { for (const e of l) vus[e.isIntersecting ? "add" : "delete"](e.target); barre.hidden = vus.size > 0; });
    for (const b of document.querySelectorAll("a.bouton:not(.petit), .adresse")) if (!barre.contains(b)) o.observe(b);
    o.observe(document.querySelector("footer"));
  }
}
