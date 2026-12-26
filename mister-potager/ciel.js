"use strict";
/* « Vu du ciel » : quand la section arrive à l'écran, on descend sur le terrain, son contour se trace, puis le potager apparaît dans la photo.
   La poignée passe de la photo au potager : au doigt, à la souris (n'importe où sur le terrain) ou aux flèches du clavier.
   Sans JavaScript, ou si l'appareil demande moins de mouvement, l'image finale reste affichée, à moitié révélée. */
{
  const C = document.querySelector("#ciel"), vue = document.querySelector("#cielVue"), terrain = C.querySelector(".ciel-terrain"), poignee = document.querySelector("#cielPoignee"), pas = [...document.querySelectorAll("#cielPas li")];
  const REPOS = 42, doux = matchMedia("(prefers-reduced-motion: reduce)"); let p = REPOS, image = 0, minuteries = [], touche = false, vu = false;
  const poser = (v) => { p = Math.max(0, Math.min(100, v)); C.style.setProperty("--p", p + "%"); const n = Math.round(100 - p); poignee.setAttribute("aria-valuenow", Math.round(p)); poignee.setAttribute("aria-valuetext", n < 2 ? "Photo aérienne" : n > 98 ? "Potager dessiné" : `${n} % du potager dessiné`); };
  const zoom = (z) => C.style.setProperty("--z", z), etape = (n) => pas.forEach((l, i) => l.classList.toggle("la", i === n));
  const douceur = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  function glisser(de, a, duree, dire, fin) { const t0 = performance.now(); cancelAnimationFrame(image); const f = (t) => { const u = Math.min(1, Math.max(0, (t - t0) / duree)); dire(de + (a - de) * douceur(u)); if (u < 1) image = requestAnimationFrame(f); else if (fin) fin(); }; image = requestAnimationFrame(f); }
  const apres = (ms, f) => minuteries.push(setTimeout(f, ms));
  function arreter() { cancelAnimationFrame(image); minuteries.forEach(clearTimeout); minuteries = []; C.classList.remove("joue", "trace"); zoom(1); etape(-1); }
  // Aussi loin que la photo couvre encore tout le cadre.
  function loin() { const a = vue.getBoundingClientRect(), b = C.querySelector(".ciel-photo"), t = C.querySelector(".ciel-monde"), x = t.offsetLeft, y = t.offsetTop; return Math.min(1, Math.max(0.3, (2 * Math.max(x, a.width - x)) / b.offsetWidth, (2 * Math.max(y, a.height - y)) / b.offsetHeight) * 1.02); }
  function jouer() {
    arreter(); C.classList.add("joue"); poser(100); const z = loin(); zoom(z); etape(0);
    apres(900, () => glisser(z, 1, 2300, zoom, () => {
      etape(1); C.classList.add("trace");
      apres(1700, () => { etape(2); glisser(100, 0, 2200, poser, () => apres(1500, () => { C.classList.remove("joue", "trace"); etape(-1); glisser(0, REPOS, 1100, poser); })); });
    }));
  }
  const ou = (e) => { const r = terrain.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * 100; };
  let pris = null;
  vue.addEventListener("pointerdown", (e) => { if (e.button) return; const r = terrain.getBoundingClientRect(), dedans = e.clientX > r.left - 30 && e.clientX < r.right + 30 && e.clientY > r.top - 30 && e.clientY < r.bottom + 30; if (!dedans) return; touche = true; if (C.classList.contains("joue")) arreter(); cancelAnimationFrame(image); pris = e.pointerId; try { vue.setPointerCapture(pris); } catch { /* rien */ } if (e.pointerType === "mouse") { e.preventDefault(); poignee.focus({ preventScroll: true }); poser(ou(e)); } });
  vue.addEventListener("pointermove", (e) => { if (e.pointerId === pris) poser(ou(e)); });
  for (const f of ["pointerup", "pointercancel"]) vue.addEventListener(f, (e) => { if (e.pointerId === pris) { if (f === "pointerup") poser(ou(e)); pris = null; } });
  poignee.addEventListener("keydown", (e) => { const d = { ArrowLeft: -4, ArrowDown: -4, ArrowRight: 4, ArrowUp: 4, Home: -100, End: 100 }[e.key]; if (!d) return; e.preventDefault(); touche = true; arreter(); poser(p + d); });
  poser(REPOS);
  // Rejouée à chaque retour sur la section, tant que la personne n'a pas pris la poignée.
  new IntersectionObserver(([x]) => {
    if (x.isIntersecting && x.intersectionRatio >= 0.45) { if (vu || touche || doux.matches) return; vu = true; const i = [...C.querySelectorAll("img")]; Promise.race([Promise.all(i.map((q) => q.decode().catch(() => {}))), new Promise((f) => setTimeout(f, 2500))]).then(() => { if (vu && !touche) jouer(); }); }
    else if (!x.isIntersecting && vu) { vu = false; if (!touche) { arreter(); poser(REPOS); } }
  }, { threshold: [0, 0.45] }).observe(vue);
}
