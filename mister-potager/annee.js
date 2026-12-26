"use strict";
/* Le jardin de la première page, mois par mois. Images et textes viennent de l'application (son potager d'exemple). */
{
  // nom, kilos déjà récoltés, semer, planter, récolter, couleur du fond
  const MOIS = [
    ["Mi-janvier", 0, "", "", "poireau", "#1b3440"],
    ["Mi-février", 1, "carotte", "", "poireau", "#1b3a42"],
    ["Mi-mars", 1, "carotte, laitue, radis", "oignon, laitue", "poireau", "#1a4038"],
    ["Mi-avril", 1, "carotte, betterave, laitue et 1 autre", "tomate, aubergine, oignon et 3 autres", "radis", "#18452f"],
    ["Mi-mai", 2, "courge, courgette, carotte et 4 autres", "tomate, courge, courgette et 6 autres", "carotte, laitue, basilic et 1 autre", "#1a4a29"],
    ["Mi-juin", 3, "courge, courgette, carotte et 4 autres", "courge, courgette, chou pommé et 3 autres", "tomate, carotte, laitue et 2 autres", "#1b4b26"],
    ["Mi-juillet", 8, "carotte, haricot vert, laitue", "chou pommé, poireau, laitue", "tomate, courgette, carotte et 8 autres", "#1c4a26"],
    ["Mi-août", 17, "laitue, radis", "laitue", "tomate, courgette, chou pommé et 8 autres", "#2a4a20"],
    ["Mi-septembre", 28, "radis", "laitue", "tomate, courge, courgette et 10 autres", "#3a441d"],
    ["Mi-octobre", 39, "", "", "tomate, courge, courgette et 10 autres", "#47391c"],
    ["Mi-novembre", 45, "", "", "chou pommé, carotte, poireau", "#3f3022"],
    ["Mi-décembre", 47, "", "", "chou pommé, poireau, carotte", "#1c333d"],
  ];
  const $ = (id) => document.getElementById(id), vue = $("vue"), curseur = $("curseur"), jouer = $("jouer"), doux = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const petit = innerWidth * Math.min(devicePixelRatio || 1, 2) * (innerWidth > 860 ? .58 : 1) <= 760, images = [];
  images[6] = vue.querySelector("img");
  const charger = (m) => {
    if (!images[m]) { const i = images[m] = new Image(1046, 842); i.alt = ""; i.src = `img/jardin-${String(m + 1).padStart(2, "0")}${petit ? "-p" : ""}.webp`; vue.append(i); }
    return images[m].decode().catch(() => {});
  };
  let vu = 6, voulu = 6, minuterie = 0;
  function dire(m) {
    const [nom, kg, ...g] = MOIS[m], s = document.createElement("small");
    s.textContent = kg ? `${kg} kg récolté${kg > 1 ? "s" : ""}` : "Début de l'année"; $("mois").replaceChildren(nom, s);
    curseur.value = m; curseur.setAttribute("aria-valuetext", nom); $("haut").style.setProperty("--saison", MOIS[m][5]);
    $("gestes").replaceChildren(...["Semer", "Planter", "Récolter"].flatMap((t, i) => { if (!g[i]) return []; const d = document.createElement("div"), a = document.createElement("dt"), b = document.createElement("dd"); a.textContent = t; b.textContent = g[i]; d.append(a, b); return [d]; }));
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
  curseur.addEventListener("input", () => { arreter(); aller(+curseur.value); });
  jouer.addEventListener("click", () => (minuterie ? arreter() : defiler(voulu)));
  bouton();
  // Une fois la page prête, les autres mois se chargent ; puis l'année défile une fois, si la première page est encore à l'écran.
  addEventListener("load", async () => {
    for (let m = 0; m < 12; m++) await charger((6 + m) % 12);
    if (!doux && !minuterie && vu === 6 && voulu === 6 && scrollY < 200) defiler(6);
  });
}
