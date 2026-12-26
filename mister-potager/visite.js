"use strict";
/* Une visite du site : comptée une fois par jour et par appareil, sans identifiant, comme dans l'appli (planif-potager/attente.php). */
addEventListener("load", () => {
  const K = "planif-potager-site", d = new Date(), auj = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; let avant;
  try { if (navigator.webdriver || localStorage.getItem("planif-potager-moi") === "1") return; avant = localStorage.getItem(K); if (avant === auj) return; } catch { return; }
  fetch(document.documentElement.dataset.appli + "attente.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ quoi: "site", ...(avant ? { retour: true } : {}) }) }).then((r) => { if (r.ok) localStorage.setItem(K, auj); }).catch(() => {});
}, { once: true });
/* La 3D : deux films courts tournent en boucle. Au doigt ou à la souris, le film laisse place, dans le même cadre, à la vraie vue 3D
   de l'application (./?demo3d&cadre, voir planif-potager/demo3d.js). Hors de l'écran, elle se range et le film reprend. */
{
  const APPLI = document.documentElement.dataset.appli, doux = matchMedia("(prefers-reduced-motion: reduce)"), souris = matchMedia("(hover: hover) and (pointer: fine)").matches;
  let vif = null; // un seul jardin vivant à la fois : { film, cadre, pret, minuterie }
  const INVITE = souris ? "Attrapez le jardin pour le tourner" : "Touchez pour prendre la main";
  const dire = (film, t) => { film.querySelector(".film-mot").textContent = t; };

  function ranger(mot) {
    if (!vif) return; const { film, cadre, minuterie } = vif; vif = null; clearTimeout(minuterie); cadre.remove(); film.classList.remove("arrive", "vivant"); dire(film, mot || INVITE);
    if (!doux.matches) film.querySelector("video").play().catch(() => {});
  }
  function animer(film) {
    if (vif && vif.film === film) return; ranger();
    const cadre = document.createElement("iframe"); cadre.title = "Le potager d'exemple en 3D"; cadre.src = `${APPLI}?demo3d${film.dataset.visite ? "=" + film.dataset.visite : ""}&cadre`;
    vif = { film, cadre, pret: false, minuterie: setTimeout(() => rate(), 25000) }; film.classList.add("arrive"); dire(film, "Le jardin arrive…"); film.append(cadre);
  }
  function rate() { const f = vif && vif.film; ranger("La 3D ne s'ouvre pas sur cet appareil"); if (f) f.dataset.rate = "1"; }
  addEventListener("message", (e) => {
    if (!vif || e.source !== vif.cadre.contentWindow || !e.data || !e.data.demo3d) return;
    if (e.data.demo3d === "pret") { clearTimeout(vif.minuterie); vif.pret = true; vif.film.classList.add("vivant"); vif.film.querySelector("video").pause(); dire(vif.film, vif.film.dataset.visite ? "Glissez pour tourner" : `Glissez pour tourner, ${souris ? "cliquez sur" : "touchez"} un légume`); }
    else if (vif.pret) ranger(); else rate(); // fermée avant d'avoir été prête : l'appareil ne sait pas l'afficher
  });
  const vus = new IntersectionObserver((l) => {
    for (const { target: film, isIntersecting: i } of l) { const v = film.querySelector("video"); if (!i) { if (vif && vif.film === film) ranger(); v.pause(); } else if (!doux.matches && !(vif && vif.film === film)) v.play().catch(() => {}); }
  }, { rootMargin: "80px" });
  for (const film of document.querySelectorAll(".film")) {
    film.querySelector("video").muted = true; dire(film, INVITE); vus.observe(film);
    film.querySelector("button").addEventListener("click", () => animer(film));
    if (souris) film.addEventListener("pointerenter", () => { if (!film.dataset.rate) animer(film); }); // à la souris, la 3D est prête avant le clic
  }
}
