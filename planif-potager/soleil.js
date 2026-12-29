"use strict";
/* Les heures de soleil direct en chaque endroit du terrain, d'après l'ombre des bâtiments, des arbres, des haies et des murs posés sur le plan.
   Moyenne de la saison du potager : avril et août (deux fois), juin (une fois). Seul l'ombrage dû au plan est connu : ni la maison du voisin, ni le relief.
   terrain { l, w } en cm ; obstacles : [{ h (cm), rond, P: [[x, y], …] en cm du plan, ou x, y, r }] ; nord : l'angle du nord sur le plan, en degrés ; lat : latitude. */
const SOLEIL = (() => {
  const HAUT = { maison: 550, cabanon: 240, arbuste: 150, haie: 180, treillis: 180, vigne: 180, cloture: 150 }, AJOURE = new Set(["grillage", "rigide", "lisses", "ganivelle"]);
  // La hauteur qui fait de l'ombre, en cm ; 0 : rien, ou presque.
  function hauteur(o) {
    if (o.type === "arbre") return o.haut || Math.max(300, Math.min(1500, o.l)); if (!HAUT[o.type] || (o.type === "cloture" && AJOURE.has(o.aspect || "lisses"))) return 0;
    const h = o.haut || HAUT[o.type]; return o.type === "maison" || o.type === "cabanon" ? (o.haut && o.mur ? (o.haut + o.mur) / 2 : h * 0.85) : h; // un toit en pente : son bord compte autant que son faîte
  }
  // Où est le soleil, heure par heure : [direction x, direction y sur le plan, longueur d'ombre pour 1 de haut, poids]
  function rayons(nord, lat) {
    const R = [], r = Math.PI / 180, f = lat * r; for (const [d, poids] of [[12, 2], [23.4, 1]]) for (let t = 4.25; t < 20; t += 0.5) {
      const D = d * r, ha = (t - 12) * 15 * r, e = Math.asin(Math.sin(f) * Math.sin(D) + Math.cos(f) * Math.cos(D) * Math.cos(ha)); if (e < 6 * r) continue; // au ras de l'horizon, il ne chauffe pas
      const az = Math.PI + Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(f) - Math.tan(D) * Math.cos(f)) + nord * r; R.push([Math.sin(az), -Math.cos(az), 1 / Math.tan(e), (poids * 0.5) / 3]);
    } return R;
  }
  function carte({ terrain: t, obstacles, nord = 0, lat = 46.5 }) {
    const K = Math.max(50, Math.max(t.l, t.w) / 60), C = Math.ceil(t.l / K), L = Math.ceil(t.w / K), G = new Float32Array(C * L), R = rayons(nord, lat); let max = 0;
    const O = obstacles.filter((o) => o.h > 40).map((o) => { if (o.rond) return { ...o, P: null }; const x = o.P.reduce((s, p) => s + p[0], 0) / o.P.length, y = o.P.reduce((s, p) => s + p[1], 0) / o.P.length; return { h: o.h, P: o.P, x, y, r: Math.max(...o.P.map((p) => Math.hypot(p[0] - x, p[1] - y))) }; });
    const cache = (o, x, y, dx, dy, lg) => {
      const u = o.x - x, v = o.y - y, long = u * dx + v * dy, cote = Math.abs(u * dy - v * dx), ombre = o.h * lg; if (cote > o.r || long < -o.r || long - o.r > ombre) return false;
      if (!o.P) return long > 0 && long - Math.sqrt(o.r * o.r - cote * cote) < ombre;
      for (let i = 0; i < o.P.length; i++) { const a = o.P[i], b = o.P[(i + 1) % o.P.length], ex = b[0] - a[0], ey = b[1] - a[1], n = dx * ey - dy * ex; if (Math.abs(n) < 1e-9) continue; const k = ((a[0] - x) * ey - (a[1] - y) * ex) / n, m = ((a[0] - x) * dy - (a[1] - y) * dx) / n; if (k > 0 && k < ombre && m >= 0 && m <= 1) return true; }
      return false;
    };
    for (let j = 0; j < L; j++) for (let i = 0; i < C; i++) { const x = (i + 0.5) * K, y = (j + 0.5) * K; let s = 0; for (const [dx, dy, lg, p] of R) if (!O.some((o) => cache(o, x, y, dx, dy, lg))) s += p; G[j * C + i] = s; if (s > max) max = s; }
    const h = (x, y) => G[Math.max(0, Math.min(L - 1, Math.floor(y / K))) * C + Math.max(0, Math.min(C - 1, Math.floor(x / K)))];
    // Un rectangle vaut sa moyenne, tirée vers son coin le plus à l'ombre.
    const zone = (x1, y1, x2, y2) => { let s = 0, m = 99, n = 0; const nx = Math.max(1, Math.round((x2 - x1) / K)), ny = Math.max(1, Math.round((y2 - y1) / K)); for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { const v = h(x1 + ((x2 - x1) * i) / nx, y1 + ((y2 - y1) * j) / ny); s += v; n++; if (v < m) m = v; } return (s / n + m) / 2; };
    return { h, zone, max };
  }
  return { carte, hauteur };
})();
if (typeof module !== "undefined") module.exports = SOLEIL;
