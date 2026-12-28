/* Dessins : plantes, rossignol et fenêtre. Aucune donnée ici. */
const FLEURS = [ // une espèce par massif : forme, couleur, couleur d'ombre, cœur
  ["tulipe", "#d8283f", "#a3152b", "#f5b82e"], ["ronde", "#f28ab0", "#d35c8a", "#f7d154"], ["grenade", "#d3402a", "#a62a1b", "#f0b02c"],
  ["iris", "#6b54c9", "#46329a", "#f5c33b"], ["ronde", "#fff4d6", "#e7cf98", "#f0a020"], ["tulipe", "#f39a1e", "#c97208", "#fff0c0"],
  ["iris", "#2f7fd6", "#1b569c", "#ffe08a"], ["ronde", "#e0483f", "#b22b2b", "#5b1a1a"], ["tulipe", "#f6f1ff", "#cdbfe8", "#e35d86"]
];
const PETALE = (n, r, l, w, c) => Array.from({ length: n }, (_, i) => `<ellipse cx="0" cy="${-r}" rx="${w}" ry="${l}" fill="${c}" transform="rotate(${(360 / n) * i})"/>`).join("");
function corolle([forme, c, o, k]) {
  if (forme === "tulipe") return `<path d="M-13-16C-15 2-8 10 0 10S15 2 13-16L7-8 0-19-7-8Z" fill="${c}"/><path d="M0-19 7-8 13-16C15 2 8 10 0 10 5 2 5-8 0-19Z" fill="${o}"/>`;
  if (forme === "iris") return `<path d="M0-2C-10-6-12-18 0-24 12-18 10-6 0-2Z" fill="${c}"/><path d="M0-4C-8-10-20-6-19 6-10 8-3 4 0-2 3 4 10 8 19 6 20-6 8-10 0-4Z" fill="${o}"/><path d="M0-3C-7 2-6 12 0 15 6 12 7 2 0-3Z" fill="${c}"/><circle cy="2" r="2.6" fill="${k}"/>`;
  if (forme === "grenade") return `<circle r="13" cy="-2" fill="${c}"/><path d="M4-14A13 13 0 0 1 2 11 18 18 0 0 0 4-14Z" fill="${o}"/><path d="M-6-13l-2-8 5 4 3-5 3 5 5-4-2 8Z" fill="${o}"/><circle cx="-5" cy="-6" r="2.4" fill="#fff" opacity=".6"/>`;
  return PETALE(8, 9, 8, 5, o) + PETALE(8, 7, 7, 4.4, c) + `<circle r="4.6" fill="${k}"/>`;
}
const rossignol = (y) => `<g transform="translate(62 ${y})"><path d="M-11 5C-7-5 5-7 9-1l6 1-5 3C8 10-3 11-7 8l-11 6Z" fill="#7a4a28"/><path d="M-5 7C-1 0 6 2 7 4 4 10-3 10-5 7Z" fill="#f0d9b5"/><circle cx="7" cy="0" r="1.3" fill="#1d1208"/></g>`;
/* stade : 0 graine, 1 pousse, 2 feuilles, 3 bouton vert, 4 bouton coloré, 5 fleur. Dessin dans 100 x 96, sol à y = 88. */
function plante(massif, stade, oiseau) {
  const f = FLEURS[massif % FLEURS.length], v = "#2c8a4b", v2 = "#1d6b3a";
  let s = "";
  if (stade <= 0) s = `<ellipse cx="50" cy="86" rx="7" ry="3" fill="#5d3a22"/>`;
  else {
    const h = [0, 20, 36, 48, 54, 58][stade], t = 88 - h, feuille = (y, d, l) => `<path transform="translate(50 ${y}) scale(${d * l / 13} ${l / 13})" d="M0 0C3-10 12-13 19-11 17-2 9 3 0 0Z" fill="${d > 0 ? v2 : v}"/>`;
    s = `<path d="M50 88V${t}" stroke="${v2}" stroke-width="3.4" stroke-linecap="round"/>` + feuille(stade === 1 ? t + 6 : 80, -1, 13) + feuille(stade === 1 ? t + 6 : 76, 1, 13);
    if (stade >= 3) s += feuille(68, -1, 10);
    if (stade === 3) s += `<ellipse cx="50" cy="${t - 3}" rx="5.5" ry="8.5" fill="${v}"/>`;
    if (stade === 4) s += `<ellipse cx="50" cy="${t - 5}" rx="7" ry="11" fill="${f[1]}"/><path d="M43 ${t - 4}c0 9 14 9 14 0-3 3-4-1-7-3-3 2-4 6-7 3Z" fill="${v}"/>`;
    if (stade >= 5) s += `<g transform="translate(50 ${t - 4})">${corolle(f)}</g>`;
  }
  return `<g class="plante">${s}${oiseau ? rossignol([80, 62, 46, 32, 26, 22][stade]) : ""}</g>`;
}
const svgPlante = (m, s, o, c = "") => `<svg viewBox="0 0 100 96" class="${c}" aria-hidden="true">${plante(m, s, o)}</svg>`;

/* La fenêtre : mur de pierre, volets bleus, champs de lavande, peupliers, tour Eiffel au loin, et les plantes de part et d'autre du chemin */
function arche(plantes, nuit) {
  const c = nuit ? { h: "#141d52", b: "#6a5aa8", mur: "#8d86a8", joint: "#7a7398", loin: "#2f3d6e", pre: "#27553f", lav: "#54479a", lav2: "#43387f", chemin: "#a79fc4", tour: "#232c5f", arbre: "#1c4636" }
    : { h: "#86c8f2", b: "#fff0d2", mur: "#f0dfbd", joint: "#dcc598", loin: "#9fc3a1", pre: "#6fb35f", lav: "#8c74cf", lav2: "#7259bb", chemin: "#f4e2bd", tour: "#6f7fa8", arbre: "#3c8a4f" };
  const places = [[146, 352], [254, 352], [90, 366], [310, 366], [122, 392], [278, 392], [84, 426], [316, 426]];
  const pierres = Array.from({ length: 12 }, (_, i) => `<path d="M-600 ${i * 40}h1600"/>` + Array.from({ length: 21 }, (_, j) => `<path d="M${-600 + j * 80 + (i % 2) * 40} ${i * 40}v40"/>`).join("")).join("");
  const volet = (x) => `<g transform="translate(${x} 150)"><path d="M0 0h50v300H0Z" fill="#2f57b8"/><path d="M6 8h38v300H6Z" fill="#244796"/><g fill="#3d6bd3">${Array.from({ length: 20 }, (_, i) => `<path d="M8 ${12 + i * 15}h34v8H8Z"/>`).join("")}</g></g>`;
  const peuplier = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-2-6h4V4h-4Z" fill="#5d4630"/><path d="M0-4C-17-14-14-70 0-100 14-70 17-14 0-4Z" fill="${c.arbre}"/><path d="M0-4C17-14 14-70 0-100 5-66 7-24 0-4Z" fill="#10301f" opacity=".28"/></g>`;
  const rangs = [-1, 1].map((d) => [0, 1, 2, 3].map((i) => `<path d="M${200 + d * (14 + i * 34)} 318L${200 + d * (62 + i * 78)} 440h${d * 40}L${200 + d * (32 + i * 34)} 318Z" fill="${i % 2 ? c.lav2 : c.lav}"/>`).join("")).join("");
  return `<svg viewBox="0 0 400 440" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
<linearGradient id="ciel" x2="0" y2="1"><stop stop-color="${c.h}"/><stop offset=".8" stop-color="${c.b}"/></linearGradient>
<clipPath id="baie"><path d="M62 440V160a138 138 0 0 1 276 0v280Z"/></clipPath></defs>
<rect x="-600" width="1600" height="440" fill="${c.mur}"/><g stroke="${c.joint}" stroke-width="2" fill="none">${pierres}</g>
<path d="M44 440V160a156 156 0 0 1 312 0v280Z" fill="${c.joint}"/><path d="M52 440V160a148 148 0 0 1 296 0v280Z" fill="#fff"/><path d="M184-4h32l-6 30h-20Z" fill="${c.mur}" stroke="${c.joint}" stroke-width="2"/>
${volet(-10)}${volet(360)}
<g clip-path="url(#baie)"><rect width="400" height="440" fill="url(#ciel)"/>
${nuit ? `<path d="M290 120a20 20 0 1 0 14 34 24 24 0 0 1-14-34Z" fill="#fff3c9"/>` + [[110, 150], [140, 60], [262, 58], [92, 220], [306, 226], [200, 40]].map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="1.8" fill="#fff"/>`).join("") : `<g fill="#fff" opacity=".85"><path d="M84 236c0-10 14-12 18-5 6-9 22-5 21 5 9 0 9 10 0 10H84c-8 0-8-10 0-10Z"/><path d="M286 214c0-8 11-10 15-4 5-7 18-4 17 4 8 0 8 8 0 8h-32c-7 0-7-8 0-8Z"/></g>`}
<g transform="translate(200 312)" fill="${c.tour}"><path d="M-2-104h4l3 40c2 20 8 42 17 62H11C9-14 5-20 0-20S-9-14-11-2h-11c9-20 15-42 17-62Z"/><path d="M-8-60H8v4H-8ZM-13-30h26v4h-26ZM-1-114h2v12h-2Z"/></g>
<path d="M40 304c44-20 80-14 120-4 50-14 110-12 200 2v40H40Z" fill="${c.loin}"/>
${peuplier(84, 326, .92)}${peuplier(106, 322, .7)}${peuplier(316, 326, .92)}${peuplier(294, 322, .7)}
<path d="M40 316h320v124H40Z" fill="${c.pre}"/>${rangs}<path d="M192 316h16l44 124H148Z" fill="${c.chemin}"/>
${plantes.slice(-8).map((p, i) => [places[i], p]).sort((a, b) => a[0][1] - b[0][1]).map(([[x, y], p]) => `<g transform="translate(${x - 47} ${y - 83}) scale(.94)">${plante(...p)}</g>`).join("")}
</g></svg>`;
}
