"use strict";
/* Le jardin de la première page, mois par mois. Images et textes viennent de l'application (son potager d'exemple). */
{
  // nom, kilos déjà récoltés, couleur du fond
  const MOIS = [
    ["Mi-janvier", 0, "#1b3440"],
    ["Mi-février", 1, "#1b3a42"],
    ["Mi-mars", 1, "#1a4038"],
    ["Mi-avril", 1, "#18452f"],
    ["Mi-mai", 2, "#1a4a29"],
    ["Mi-juin", 3, "#1b4b26"],
    ["Mi-juillet", 8, "#1c4a26"],
    ["Mi-août", 17, "#2a4a20"],
    ["Mi-septembre", 28, "#3a441d"],
    ["Mi-octobre", 39, "#47391c"],
    ["Mi-novembre", 45, "#3f3022"],
    ["Mi-décembre", 47, "#1c333d"],
  ];
  const $ = (id) => document.getElementById(id), vue = $("vue"), curseur = $("curseur"), jouer = $("jouer"), doux = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const petit = innerWidth <= 860 || innerWidth * Math.min(devicePixelRatio || 1, 2) * (innerWidth > 860 ? .58 : 1) <= 760, images = [];
  images[6] = vue.querySelector("img");
  const charger = (m) => {
    if (!images[m]) { const i = images[m] = new Image(1046, 842); i.alt = ""; i.src = `img/jardin-${String(m + 1).padStart(2, "0")}${petit ? "-p" : ""}.webp`; vue.append(i); }
    return images[m].decode().catch(() => {});
  };
  let vu = 6, voulu = 6, minuterie = 0;
  function dire(m) {
    const [nom, kg, fond] = MOIS[m], s = document.createElement("small");
    s.textContent = kg ? `${kg} kg récolté${kg > 1 ? "s" : ""}` : "Début de l'année"; $("mois").replaceChildren(nom, s);
    curseur.value = m; curseur.setAttribute("aria-valuetext", nom); $("haut").style.setProperty("--saison", fond);
  }
  async function aller(m) {
    voulu = m; dire(m); await charger(m);
    if (voulu !== m) return; // le doigt est déjà plus loin
    images[vu].classList.remove("la"); images[m].classList.add("la"); vu = m;
  }
  const dessin = (d) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
  const bouton = () => { jouer.innerHTML = dessin(minuterie ? "M7 5h4v14H7zM13 5h4v14h-4z" : "M8 5v14l11-7z"); jouer.setAttribute("aria-label", minuterie ? "Arrêter" : "Faire défiler l'année"); };
  const arreter = () => { clearTimeout(minuterie); minuterie = 0; bouton(); };
  function defiler(fin) {
    const suite = async () => { const debut = minuterie; await aller((voulu + 1) % 12); if (minuterie !== debut) return; if (voulu === fin) return arreter(); minuterie = setTimeout(suite, 950); };
    minuterie = setTimeout(suite, 350); bouton();
  }
  let touche = false;
  curseur.addEventListener("input", () => { touche = true; arreter(); aller(+curseur.value); });
  jouer.addEventListener("click", () => (touche = true, minuterie ? arreter() : defiler(voulu)));
  bouton();
  // Une fois la page prête, trois autres saisons passent une fois, si la première page est encore à l'écran. Les autres mois ne se chargent qu'à la demande.
  addEventListener("load", async () => {
    const saisons = [9, 0, 3, 6], libre = () => !minuterie && scrollY < 200; if (doux) return;
    await Promise.all(saisons.map(charger));
    for (const m of saisons) { await new Promise((f) => setTimeout(f, 1300)); if (!libre() || voulu !== vu || touche) return; await aller(m); }
  });
}
