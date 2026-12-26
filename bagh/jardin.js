/* Dessins : plantes, rossignol et arche. Aucune donnée ici. */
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

/* L'arche : mur de carreaux, ciel, cyprès, canal, et les dernières plantes de part et d'autre de l'eau */
function arche(plantes, nuit) {
  const c = nuit ? ["#15275e", "#4a4f9a", "#1f5a4a", "#17463b", "#2a5fa0"] : ["#8fdcea", "#fdeec4", "#5fae62", "#3f8d50", "#38b2c9"];
  const etoile = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-11-11h22v22h-22Z" /><path d="M-11-11h22v22h-22Z" transform="rotate(45)"/></g>`;
  const cypres = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 0C-20-8-17-60 0-104 17-60 20-8 0 0Z" fill="${c[3]}"/><path transform="translate(${x} ${y}) scale(${k})" d="M0 0C20-8 17-60 0-104 6-60 8-20 0 0Z" fill="#0b3b33" opacity=".35"/>`;
  const places = [[146, 352], [254, 352], [90, 366], [310, 366], [122, 392], [278, 392], [84, 426], [316, 426]];
  return `<svg viewBox="0 0 400 440" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
<linearGradient id="ciel" x2="0" y2="1"><stop stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>
<linearGradient id="eau" x2="0" y2="1"><stop stop-color="${c[1]}"/><stop offset=".25" stop-color="${c[4]}"/></linearGradient>
<pattern id="carreaux" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="#0f6479"/><g fill="#1c9aa3">${etoile(22, 22)}</g><g fill="#174a94">${[[0, 0], [44, 0], [0, 44], [44, 44]].map((p) => etoile(...p)).join("")}</g><circle cx="22" cy="22" r="5" fill="#fff"/><g fill="#f5b82e"><circle r="4"/><circle cx="44" r="4"/><circle cy="44" r="4"/><circle cx="44" cy="44" r="4"/></g></pattern>
<clipPath id="baie"><path d="M58 440V178C58 104 128 84 200 26c72 58 142 78 142 152v262Z"/></clipPath></defs>
<rect x="-600" width="1600" height="440" fill="url(#carreaux)"/>
<path d="M42 440V174C42 94 122 74 200 8c78 66 158 86 158 166v266Z" fill="#fff"/><path d="M50 440V176C50 99 125 79 200 17c75 62 150 82 150 159v264Z" fill="#174a94"/>
<g clip-path="url(#baie)"><rect width="400" height="440" fill="url(#ciel)"/>
${nuit ? `<path d="M286 116a20 20 0 1 0 14 34 24 24 0 0 1-14-34Z" fill="#fff3c9"/>` + [[120, 150], [150, 120], [250, 100], [96, 210], [310, 220], [200, 70]].map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="1.8" fill="#fff"/>`).join("") : `<circle cx="200" cy="288" r="34" fill="#fff" opacity=".65"/>`}
<path d="M40 300c40-22 70-18 100-6 40-18 90-14 120 0 40-14 70-10 100 6v40H40Z" fill="${c[2]}" opacity=".55"/>
${cypres(92, 330, 1)}${cypres(308, 330, 1)}${cypres(140, 316, .62)}${cypres(260, 316, .62)}
<path d="M40 316h320v124H40Z" fill="${c[2]}"/><path d="M192 316h16l46 124H146Z" fill="#fff"/><path d="M195 316h10l36 124h-82Z" fill="url(#eau)"/>
<path d="M190 352h20M182 384h36M176 414h48" stroke="#fff" stroke-width="2" opacity=".5" stroke-linecap="round"/>
${plantes.slice(-8).map((p, i) => [places[i], p]).sort((a, b) => a[0][1] - b[0][1]).map(([[x, y], p]) => `<g transform="translate(${x - 47} ${y - 83}) scale(.94)">${plante(...p)}</g>`).join("")}
</g></svg>`;
}
