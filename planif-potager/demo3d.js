"use strict";
/* Mode démo de la vue 3D, pour le site de présentation (mister-potager/) : ./?demo3d ouvre directement le jardin d'exemple en 3D,
   ./?demo3d=poules commence devant le poulailler ; &cadre : posé dans la page du site, un doigt fait tourner le jardin et la page défile toujours. Chargé avant tout le reste ; sans ce mot dans l'adresse, il ne fait rien.
   Rien n'est lu ni écrit sur l'appareil, rien n'est envoyé : le vrai potager du visiteur n'est jamais touché. */
if (/[?&]demo3d\b/.test(location.search)) {
  const memoire = () => { const m = new Map(); return { getItem: (k) => (m.has(String(k)) ? m.get(String(k)) : null), setItem: (k, v) => { m.set(String(k), String(v)); }, removeItem: (k) => { m.delete(String(k)); }, clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } }; };
  const parent3d = (quoi) => { if (parent !== window) parent.postMessage({ demo3d: quoi }, location.origin); else if (quoi === "ferme") location.replace("../"); };
  const faux = { localStorage: memoire(), sessionStorage: memoire() }; let sur = false;
  try { for (const k in faux) Object.defineProperty(window, k, { value: faux[k], configurable: true }); sur = window.localStorage === faux.localStorage && window.sessionStorage === faux.sessionStorage; } catch { /* navigateur qui refuse */ }
  if (!sur) { parent3d("ferme"); window.stop(); throw new Error("démo 3D impossible : mémoire à part refusée"); }
  const vraiFetch = window.fetch.bind(window);
  window.fetch = (u, o) => (o && o.method && o.method !== "GET" ? Promise.reject(new Error("démo : rien n'est envoyé")) : vraiFetch(u, o));

  // Le jardin de l'exemple (app.js), avec un poulailler, un banc et une mare de plus. Blocs : légume, colonne, rangée, longueur, largeur (carrés de 25 cm).
  const planche = (nom, cols, x, y, blocs, plus) => { const cases = {}; for (const [id, c, r, w, h] of blocs) for (let i = r; i < r + h; i++) for (let j = c; j < c + w; j++) cases[i + "," + j] = id; return { nom, cols, rows: 4, x, y, rot: 0, cases, ...plus }; };
  const jardin = {
    pid: 1, climat: "par", grille: 25, terrain: { l: 2050, w: 1150 }, recoltes: [], notes: [], faits: {},
    planches: [
      planche("Planche 1", 16, 1040, 210, [["tomate", 0, 0, 12, 2], ["poivron", 12, 0, 4, 2], ["basilic", 0, 2, 6, 2], ["carotte", 6, 2, 4, 2], ["aubergine", 10, 2, 6, 2]], { serre: true, abri: true }),
      planche("Planche 2", 16, 1000, 560, [["carotte", 0, 0, 8, 2], ["laitue", 8, 0, 4, 2], ["betterave", 12, 0, 4, 4], ["oignon", 0, 2, 8, 2], ["radis", 8, 2, 4, 2]]),
      planche("Planche 3", 16, 1000, 720, [["haricot", 0, 0, 6, 4], ["courgette", 6, 0, 4, 4], ["courge", 10, 0, 6, 4]]),
      planche("Carré d'hiver", 8, 900, 880, [["poireau", 0, 0, 8, 2], ["chou", 0, 2, 8, 2]]),
    ],
    objets: [["maison", 400, 230, 720, 400, "tuile", "Maison"], ["terrasse", 400, 505, 500, 150, "dalles"], ["allee", 700, 810, 100, 460, "beton"], ["serre", 1040, 210, 600, 260],
      ["arbre", 210, 840, 340, 340, "fruitier", "Pommier"], ["arbre", 480, 930, 220, 220, "fruitier", "Prunier"], ["haie", 1025, 1105, 2030, 70], ["compost", 1090, 890, 100, 100], ["eau", 70, 480, 80, 80],
      ["poulailler", 1710, 560, 600, 860, , "Poulailler", { poules: 5, coq: true }]]
      .map(([type, x, y, l, w, aspect, nom, plus], i) => ({ id: "demo" + i, type, x, y, l, w, rot: 0, aspect, nom, ...plus })),
  };
  localStorage.setItem("planif-potager-v2", JSON.stringify(jardin));
  localStorage.setItem("planif-potager-sondage", "passe");

  // Où regarder en arrivant : lu par vue3d.js.
  window.DEMO3D = { cadre: /[?&]cadre\b/.test(location.search), depart: /demo3d=poules/.test(location.search) ? { az: 0.62, el: 0.27, dist: 4.5, x: 16.7, z: 5.5 } : null };
  document.head.insertAdjacentHTML("beforeend", "<style>body > :not(dialog) { display: none !important; } html, body { background: #d8ecf3; } #vue3dDlg, #vue3dDlg::backdrop { animation: none; }" + (DEMO3D.cadre ? " html, body { overflow: hidden; } .vue3d .v3-haut, .vue3d .v3-hauteur, .vue3d .v3-aide, .vue3d .v3-meteo, #v3Gauche, #v3Droite { display: none !important; } #vue3dDlg, #vue3dToile { touch-action: pan-y !important; overscroll-behavior: auto; } .vue3d .v3-boutons { bottom: 12px; } .vue3d .v3-boutons .outil { width: 44px; height: 44px; }" : "") + "</style>");
  document.addEventListener("DOMContentLoaded", () => {
    const dlg = document.querySelector("#vue3dDlg"), charge = document.querySelector("#v3Charge");
    document.title = "Le potager en 3D";
    new MutationObserver(() => { if (charge.hidden && dlg.open) parent3d("pret"); }).observe(charge, { attributes: true, attributeFilter: ["hidden"] });
    dlg.addEventListener("close", () => { if (!dlg.open) parent3d("ferme"); });
    document.querySelector("#plan3d").click();
  });
}
