"use strict";
/* Le poulailler : un parc grillagé et son abri, un seul élément du plan { type: "poulailler", l, w (le parc, en cm), poules, coq }.
   Repères par poule : sources et choix dans docs/SOURCES.md. */
const POULES_MIN = 2, POULES_MAX = 50, M2_PAR_POULE = 10;
const nbPoules = (v) => Math.max(POULES_MIN, Math.min(POULES_MAX, Math.round(+v) || 3));
// Abri fermé pour la nuit, au sol, en m² : 2 m² jusqu'à 6 poules, puis 3 poules par m².
const abriPoules = (n) => (n <= 6 ? 2 : Math.ceil((n / 3) * 2) / 2);
const parcPoules = (n) => n * M2_PAR_POULE + abriPoules(n);
// Combien de poules vivent à l'aise dans ce parc (abri compris).
function placePoules(m2) { let n = 0; while (n < 200 && parcPoules(n + 1) <= m2 + 0.05) n++; return n; }
// Parc conseillé, en cm : plus ou moins allongé, arrondi au demi-mètre, sans dépasser le terrain.
function parcConseille(n, t, forme = 1.5) {
  const S = parcPoules(n), dm = (v) => Math.ceil(v * 2 - 0.001) / 2; let l = Math.min(t.l / 100, dm(Math.sqrt(S * forme))), w = Math.min(t.w / 100, dm(S / l));
  if (l * w < S - 0.05) l = Math.min(t.l / 100, dm(S / w));
  return { l: Math.round(l * 100), w: Math.round(w * 100) };
}
/* La cabane dans son parc : { x, y (son coin, depuis le milieu du parc), l, w }, en cm. o.cabane = [0 à 1, 0 à 1] : sa place entre deux bords opposés,
   ainsi elle garde sa place quand le parc change de taille. Sans choix : dans l'angle. Parc de forme libre : toujours entière dedans. */
function cabanePoules(o, place = o.cabane) {
  const { l, w } = o, A = abriPoules(nbPoules(o.poules)) * 1e4, h = Math.min(Math.min(l, w) * 0.72, Math.sqrt(A / 1.4)), b = Math.min(l * 0.6, A / h), m = 12, dx = Math.max(0, l - b - 2 * m), dy = Math.max(0, w - h - 2 * m);
  const en = ([u, v]) => ({ x: -l / 2 + m + u * dx, y: -w / 2 + m + v * dy, l: b, w: h, dx, dy, place: [u, v] });
  const tient = (c) => !o.pts || [[c.x, c.y], [c.x + b, c.y], [c.x + b, c.y + h], [c.x, c.y + h], [c.x + b / 2, c.y + h / 2]].every(([x, y]) => dansForme(o.pts, x, y, 0));
  const voulu = Array.isArray(place) ? place : [0, 0], c = en(voulu); if (tient(c)) return c;
  let r = null, d = 1e9; for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) { const q = en([i / 20, j / 20]), e = Math.hypot(q.x - c.x, q.y - c.y); if (e < d && tient(q)) { d = e; r = q; } } return r || c;
}
function creerPoules({ $, ouvrirDlg }) {
  const f = (n, d = 1) => n.toLocaleString("fr-FR", { maximumFractionDigits: d });
  return {
    conseils(o) {
      const n = nbPoules(o.poules), m2 = (o.l * o.w) / 1e4, a = abriPoules(n), L = [];
      const l = (t, v, d) => L.push(`<li><b>${t}</b><strong>${v}</strong><span>${d}</span></li>`);
      l("Parc", `${f(parcPoules(n), 0)} m²`, `10 m² par poule, plus l'abri. Le vôtre fait ${f(m2)} m². Plus petit, l'herbe disparaît et le sol devient boueux.`);
      l("Abri pour la nuit", `${f(a)} m²`, "Au sol, bien fermé contre le renard et la fouine, aéré mais sans courant d'air.");
      l("Perchoirs", `${f(n * 0.2)} m`, "20 cm par poule, à environ 50 cm du sol, plus haut que les pondoirs.");
      l("Pondoirs", String(Math.ceil(n / 4)), "Un pour 4 poules, dans un coin sombre, avec de la paille.");
      l("Eau", `${f(n * 0.25)} L par jour`, "Toujours fraîche. Davantage quand il fait chaud.");
      l("Nourriture", `${f(n * 0.12, 1)} kg par jour`, "Environ 120 g par poule, un peu moins si elles trouvent de l'herbe et des insectes.");
      l("Œufs", `${f((n * 200) / 52, 0)} par semaine`, "En moyenne sur l'année, pour de jeunes poules. Beaucoup moins en hiver, puis de moins en moins avec l'âge.");
      $("#pouTitre").textContent = `${n} poules${o.coq ? " et un coq" : ""}`;
      $("#pouListe").innerHTML = L.join("");
      $("#pouRegles").innerHTML = [
        "Déclarez vos poules à la mairie, même si vous en avez peu : c'est demandé à cause de la grippe aviaire.",
        a > 20 ? "Abri de plus de 20 m² : il faut un permis de construire." : a > 5 ? "Abri de plus de 5 m² : il faut une déclaration de travaux à la mairie." : "Abri de moins de 5 m² : en général, pas de déclaration de travaux. Vérifiez quand même les règles de votre commune.",
        "Lotissement ou copropriété : lisez le règlement, il peut interdire les poules.",
        o.coq ? (n < 5 ? "Un coq demande au moins 5 poules, et son chant peut gêner les voisins." : "Le chant du coq peut gêner les voisins : parlez-en avec eux avant.") : "Pas besoin de coq pour avoir des œufs.",
        "En cas d'alerte de grippe aviaire, il faut pouvoir les garder à l'abri : une partie couverte et grillagée aide beaucoup.",
        "Clôturez aussi vos planches : les poules grattent la terre et mangent les jeunes plants.",
      ].map((t) => `<li>${t}</li>`).join("");
      ouvrirDlg("#pouDlg"); $("#pouDlg .dlg").scrollTop = 0;
    },
  };
}
