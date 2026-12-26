"use strict";
/* Une visite du site : comptée une fois par jour et par appareil, sans identifiant, comme dans l'appli (planif-potager/attente.php). */
addEventListener("load", () => {
  const K = "planif-potager-site", d = new Date(), auj = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; let avant;
  try { if (navigator.webdriver || localStorage.getItem("planif-potager-moi") === "1") return; avant = localStorage.getItem(K); if (avant === auj) return; } catch { return; }
  fetch(document.documentElement.dataset.appli + "attente.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ quoi: "site", ...(avant ? { retour: true } : {}) }) }).then((r) => { if (r.ok) localStorage.setItem(K, auj); }).catch(() => {});
}, { once: true });
/* La 3D : deux films courts qui tournent quand on les voit, et la vraie vue 3D de l'application en plein écran (./?demo3d, voir planif-potager/demo3d.js). */
{
  const APPLI = document.documentElement.dataset.appli, dlg = document.getElementById("visite"), attente = document.getElementById("visiteAttente"), mot = document.getElementById("visiteMot");
  let cadre = null, minuterie = 0, bouton = null;
  const doux = matchMedia("(prefers-reduced-motion: reduce)");

  function fermer() { clearTimeout(minuterie); if (cadre) { cadre.remove(); cadre = null; } if (dlg.open) dlg.close(); document.documentElement.style.overflow = ""; if (bouton) bouton.focus({ preventScroll: true }); }
  const quitter = () => (history.state && history.state.visite ? history.back() : fermer()); // la touche « retour » du téléphone ferme aussi
  function ouvrir(ou) {
    if (dlg.open) return;
    mot.textContent = "Le jardin arrive…"; attente.hidden = false; attente.classList.remove("rate");
    cadre = document.createElement("iframe"); cadre.title = "Le potager d'exemple en 3D"; cadre.allow = "web-share"; cadre.src = `${APPLI}?demo3d${ou ? "=" + ou : ""}`;
    dlg.append(cadre); dlg.showModal(); document.documentElement.style.overflow = "hidden"; history.pushState({ visite: true }, "");
    minuterie = setTimeout(rate, 25000);
  }
  function rate() { clearTimeout(minuterie); if (cadre) { cadre.remove(); cadre = null; } attente.hidden = false; attente.classList.add("rate"); mot.textContent = "La 3D n'a pas pu s'ouvrir sur cet appareil. Essayez depuis un autre téléphone ou un ordinateur."; }
  addEventListener("message", (e) => {
    if (!cadre || e.source !== cadre.contentWindow || !e.data || !e.data.demo3d) return;
    if (e.data.demo3d === "pret") { clearTimeout(minuterie); attente.hidden = true; cadre.focus(); }
    else if (attente.hidden) quitter(); else rate(); // fermée avant d'avoir été prête : l'appareil ne sait pas l'afficher
  });
  addEventListener("popstate", () => { if (dlg.open) fermer(); });
  dlg.addEventListener("cancel", (e) => { e.preventDefault(); quitter(); });
  document.getElementById("visiteFermer").addEventListener("click", quitter);
  if (history.state && history.state.visite) history.replaceState(null, ""); // page rechargée pendant la visite
  for (const b of document.querySelectorAll("[data-visite]")) b.addEventListener("click", () => { bouton = b; ouvrir(b.dataset.visite); });

  // Les films : chargés à l'approche, arrêtés hors de l'écran, jamais lancés d'office si l'appareil demande moins de mouvement.
  const vus = new IntersectionObserver((l) => { for (const { target: v, isIntersecting: i } of l) { if (i && !doux.matches) v.play().catch(() => {}); else v.pause(); } }, { rootMargin: "80px" });
  for (const v of document.querySelectorAll("video")) { v.muted = true; vus.observe(v); }
}
