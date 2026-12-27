"use strict";
/* Reconnaître ce qu'il y a sur un terrain vu du ciel : bâtiments à la taille de leur toit, arbres, haies, murs et clôtures, allées, terrasses, piscines.
   Tout se calcule sur l'appareil, sans IA ni service payant, à partir de trois images de l'IGN calées l'une sur l'autre :
   la hauteur de chaque chose au-dessus du sol (LiDAR HD), la photo, et la photo infrarouge, où ce qui est vivant ressort.
   Repère : mètres depuis le coin en haut à gauche de l'image, x vers l'est, y vers le sud. Aucun accès à la page : se teste seul. */
const REPERER = (() => {
  /* ---------- Outils de grille ---------- */
  // Distance au plus proche point allumé, en cases (exacte, deux passes), et quel point c'est.
  function distances(M, l, h) {
    const INF = 1e9, d = new Float32Array(l * h), q = new Int32Array(l * h).fill(-1), n = Math.max(l, h), f = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1), src = new Int32Array(n);
    const ligne = (m, lire, ecrire) => {
      let k = -1; for (let i = 0; i < m; i++) { const [val, s] = lire(i); f[i] = val; src[i] = s; }
      for (let i = 0; i < m; i++) { if (f[i] >= INF) continue; let s = -INF; while (k >= 0) { s = (f[i] + i * i - f[v[k]] - v[k] * v[k]) / (2 * (i - v[k])); if (s > z[k]) break; k--; } if (k < 0) s = -INF; v[++k] = i; z[k] = s; }
      if (k < 0) { for (let i = 0; i < m; i++) ecrire(i, INF, -1); return; } const fin = k; k = 0;
      for (let i = 0; i < m; i++) { while (k < fin && z[k + 1] < i) k++; ecrire(i, (i - v[k]) ** 2 + f[v[k]], src[v[k]]); }
    };
    for (let y = 0; y < h; y++) ligne(l, (x) => (M[y * l + x] ? [0, y * l + x] : [INF, -1]), (x, a, s) => { d[y * l + x] = a; q[y * l + x] = s; });
    const cd = new Float64Array(h), cq = new Int32Array(h); for (let x = 0; x < l; x++) { for (let y = 0; y < h; y++) { cd[y] = d[y * l + x]; cq[y] = q[y * l + x]; } ligne(h, (y) => [cd[y], cq[y]], (y, a, s) => { d[y * l + x] = a; q[y * l + x] = s; }); }
    for (let i = 0; i < d.length; i++) d[i] = Math.sqrt(d[i]); return { d, q };
  }
  const non = (M) => M.map((v) => (v ? 0 : 1)), gonfler = (M, l, h, r) => distances(M, l, h).d.map((v) => (v <= r ? 1 : 0)), rogner = (M, l, h, r) => distances(non(M), l, h).d.map((v) => (v > r ? 1 : 0));
  const m8 = (A) => Uint8Array.from(A), ouvrirM = (M, l, h, r) => m8(gonfler(m8(rogner(M, l, h, r)), l, h, r)), fermerM = (M, l, h, r) => m8(rogner(m8(gonfler(M, l, h, r)), l, h, r));
  // Les morceaux d'un masque : [{ n, cases }] ; etiq : le numéro de chaque case (1, 2…).
  function morceaux(M, l, h, huit = false) {
    const etiq = new Int32Array(l * h), L = [], V = huit ? [1, -1, l, -l, l + 1, l - 1, -l + 1, -l - 1] : [1, -1, l, -l];
    for (let i = 0; i < M.length; i++) { if (!M[i] || etiq[i]) continue; const f = [i], k = L.length + 1; etiq[i] = k; for (let z = 0; z < f.length; z++) { const x = f[z] % l; for (const d of V) { const j = f[z] + d; if (j < 0 || j >= M.length || !M[j] || etiq[j] || Math.abs((j % l) - x) > 1) continue; etiq[j] = k; f.push(j); } } L.push(f); }
    return { etiq, L };
  }
  const boucher = (M, l, h, max) => { const R = m8(M); for (const c of morceaux(non(M), l, h).L) if (c.length <= max && c.every((i) => i % l && i % l < l - 1 && i >= l && i < l * (h - 1))) for (const i of c) R[i] = 1; return R; };
  function flou(A, l, h, s) { // gaussien, deux passes
    const r = Math.ceil(s * 2.5), k = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * s * s))), t = k.reduce((a, b) => a + b), B = new Float32Array(l * h), C = new Float32Array(l * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) { let v = 0; for (let i = -r; i <= r; i++) v += k[i + r] * A[y * l + Math.max(0, Math.min(l - 1, x + i))]; B[y * l + x] = v / t; }
    for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) { let v = 0; for (let i = -r; i <= r; i++) v += k[i + r] * B[Math.max(0, Math.min(h - 1, y + i)) * l + x]; C[y * l + x] = v / t; } return C;
  }
  const mediane = (L, p = 0.5) => { if (!L.length) return NaN; const T = Float64Array.from(L).sort(); return T[Math.min(T.length - 1, Math.floor(p * T.length))]; };
  /* ---------- Outils de formes ---------- */
  const cotes = (P) => P.map((a, i) => [a, P[(i + 1) % P.length]]), aireS = (P) => cotes(P).reduce((s, [a, b]) => s + a[0] * b[1] - b[0] * a[1], 0) / 2, aire = (P) => Math.abs(aireS(P));
  const dans = (P, x, y) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) d = !d; } return d; };
  const surSeg = (a, b, x, y) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return [a[0] + k * dx, a[1] + k * dy]; };
  const auBord = (P, x, y) => Math.min(...cotes(P).map(([a, b]) => { const q = surSeg(a, b, x, y); return Math.hypot(q[0] - x, q[1] - y); }));
  function croisee(P) { const c = (a, b, d) => (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]), n = P.length, C = cotes(P); for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { if (!i && j === n - 1) continue; const [a, b] = C[i], [d, e] = C[j]; if (c(a, b, d) * c(a, b, e) <= 0 && c(d, e, a) * c(d, e, b) <= 0) return true; } return false; }
  // Enlève les points inutiles d'un contour fermé, à `tol` près, puis jusqu'à `max` coins.
  function simplifier(P, tol) {
    const n = P.length; if (n < 4) return P; const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    let a = 0, b = 0, m = -1; for (let i = 0; i < n; i++) if (D(P[i], P[0]) > m) { m = D(P[i], P[0]); a = i; } m = -1; for (let i = 0; i < n; i++) if (D(P[i], P[a]) > m) { m = D(P[i], P[a]); b = i; }
    const Q = P.slice(a).concat(P.slice(0, a)), k = (b - a + n) % n, garde = new Set([0, k]), pile = [[0, k], [k, n]];
    while (pile.length) { const [i, j] = pile.pop(); let d = tol, q = -1; for (let z = i + 1; z < j; z++) { const e = D(surSeg(Q[i], Q[j % n], ...Q[z]), Q[z]); if (e > d) { d = e; q = z; } } if (q > 0) { garde.add(q); pile.push([i, q], [q, j]); } }
    return Q.filter((_, i) => garde.has(i));
  }
  function reduire(P, max, tol) { for (let t = tol; t < 8; t *= 1.3) { const Q = simplifier(P, t); if (Q.length <= max && Q.length > 2 && !croisee(Q)) return Q; } return null; }
  // Le bord d'un morceau (cases), le plein à droite, en mètres.
  function contour(cases, l, h, pas) {
    const S = new Set(cases), plein = (x, y) => x >= 0 && x < l && S.has(y * l + x), i0 = Math.min(...(cases.length > 5e4 ? [cases.reduce((a, b) => Math.min(a, b))] : cases)), X0 = i0 % l, Y0 = Math.floor(i0 / l), P = []; let x = X0, y = Y0, d = 0;
    const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], av = [[0, -1, 0, 0], [0, 0, -1, 0], [-1, 0, -1, -1], [-1, -1, 0, -1]];
    for (let z = 0; z < 8 * cases.length + 8; z++) { P.push([x * pas, y * pas]); x += DX[d]; y += DY[d]; if (x === X0 && y === Y0) break; const [a, b, e, f] = av[d]; if (plein(x + a, y + b)) d = (d + 3) % 4; else if (!plein(x + e, y + f)) d = (d + 1) % 4; } return P;
  }
  const rectangle = (cx, cy, L, W, a) => { const c = Math.cos(a), s = Math.sin(a); return [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]].map(([u, v]) => [cx + u * c - v * s, cy + u * s + v * c]); };

  /* ---------- La lecture du terrain ---------- */
  /* pas : mètres par case ; l, h : cases ; H : hauteur au-dessus du sol (m), NaN si inconnue ; rgb, irc : photos (4 octets par case, irc peut manquer) ;
     terrain : contour ; batis : [{ P, leger }] du cadastre ; routes : [{ L, large }]. */
  function lire({ pas, l, h, H: H0, rgb, irc, terrain, batis = [], routes = [] }) {
    const N = l * h, C = (m) => m / pas, H = new Float32Array(N), Y = new Float32Array(N), S = new Float32Array(N), T = new Float32Array(N), VI = new Float32Array(N), X = (i) => ((i % l) + 0.5) * pas, Yy = (i) => (Math.floor(i / l) + 0.5) * pas;
    let connu = 0; for (let i = 0; i < N; i++) {
      const v = H0 ? H0[i] : NaN; if (v > -5 && v < 90) { H[i] = Math.max(0, v); connu++; }
      const r = rgb[i * 4], g = rgb[i * 4 + 1], b = rgb[i * 4 + 2], M = Math.max(r, g, b), m = Math.min(r, g, b), k = M - m; Y[i] = 0.3 * r + 0.59 * g + 0.11 * b; S[i] = M ? k / M : 0; T[i] = !k ? 0 : M === r ? ((((g - b) / k) % 6) + 6) % 6 * 60 : M === g ? ((b - r) / k + 2) * 60 : ((r - g) / k + 4) * 60;
      VI[i] = irc ? (irc[i * 4] - irc[i * 4 + 1]) / (irc[i * 4] + irc[i * 4 + 1] + 12) : (2 * g - r - b) / (r + g + b + 20) * 1.6; // sans infrarouge : à quel point c'est vert
    }
    const relief = connu > N * 0.6, vi = flou(VI, l, h, 0.35 / pas), interieur = remplir([terrain], l, h, pas);
    // Lisse comme un toit, ou ébouriffé comme un arbre : écart au plan qui passe au mieux dans un carré de 2 m.
    const rude = new Float32Array(N), R = Math.max(2, Math.round(1 / pas)); let sx = 0; for (let i = -R; i <= R; i++) sx += i * i; sx = (sx * (2 * R + 1)) / (2 * R + 1) ** 2;
    if (relief) for (let y = R; y < h - R; y++) for (let x = R; x < l - R; x++) { let s = 0, s2 = 0, a = 0, b = 0, n = 0; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const v = H[(y + j) * l + x + i]; s += v; s2 += v * v; a += v * i; b += v * j; n++; } s /= n; a /= n; b /= n; rude[y * l + x] = Math.sqrt(Math.max(0, s2 / n - s * s - (a * a) / sx - (b * b) / sx)); }
    // L'étalon de la photo : le goudron de la rue. D'une prise de vue à l'autre, l'infrarouge change ; l'écart entre la rue et l'herbe, non.
    const rue = []; for (const r of routes) for (let k = 1; k < r.L.length; k++) { const [a, b] = [r.L[k - 1], r.L[k]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5); for (let i = 0; i <= n; i++) for (const e of [-0.6, 0, 0.6]) { const x = Math.floor((a[0] + ((b[0] - a[0]) * i) / n + e) / pas), y = Math.floor((a[1] + ((b[1] - a[1]) * i) / n + e) / pas), j = y * l + x; if (x >= 0 && y >= 0 && x < l && y < h && H[j] < 0.6 && Y[j] > 75) rue.push(vi[j]); } }
    const etalon = !irc ? -0.08 : rue.length > 40 ? Math.max(-0.4, Math.min(-0.12, mediane(rue, 0.4))) : -0.28;
    return { pas, l, h, N, C, H, Y, S, T, vi, rgb, irc, relief, rude, terrain, interieur, batis, routes, X, Yy, etalon };
  }
  function remplir(L, l, h, pas, M = new Uint8Array(l * h), v = 1) { // peint des contours
    for (const P of L) { const y1 = Math.max(0, Math.floor(Math.min(...P.map((p) => p[1])) / pas)), y2 = Math.min(h - 1, Math.ceil(Math.max(...P.map((p) => p[1])) / pas)); for (let y = y1; y <= y2; y++) { const Y = (y + 0.5) * pas, K = []; for (const [a, b] of cotes(P)) if (a[1] > Y !== b[1] > Y) K.push(a[0] + ((Y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); K.sort((a, b) => a - b); for (let k = 0; k + 1 < K.length; k += 2) for (let x = Math.max(0, Math.ceil(K[k] / pas - 0.5)); x < l && (x + 0.5) * pas < K[k + 1]; x++) M[y * l + x] = v; } } return M;
  }

  /* ---------- Les bâtiments ----------
     Le cadastre donne le dessin des murs, souvent en retrait du toit et décalé ; le relief donne la vraie place et la vraie taille.
     On part du dessin, on le glisse, puis on pousse chaque mur jusqu'au bord du toit. */
  function batiments(G) {
    const { l, h, pas, N, C, H, vi, rude, relief, interieur } = G, out = [], plan = new Uint8Array(N); let base = G.batis.map((b) => ({ leger: !!b.leger, P: simplifier(b.P, 0.15) })).filter((b) => b.P.length > 2 && aire(b.P) >= 3);
    if (!relief) { for (const b of base) { const P = reduire(pousserTout(b.P, 0.4), 14, 0.2); if (P && dedans(G, P)) out.push(fiche(G, b, P, 0)); } remplir(base.map((b) => pousserTout(b.P, 0.4)), l, h, pas, plan); return { out, plan }; }
    const etiq = new Uint8Array(N); base = base.slice(0, 250); base.forEach((b, k) => remplir([b.P], l, h, pas, etiq, k + 1)); const pres = distances(etiq, l, h);
    const B0 = new Uint8Array(N); for (let i = 0; i < N; i++) if (H[i] > 1.7) B0[i] = etiq[i] ? 1 : pres.d[i] <= C(1.6) ? (vi[i] < 0.16 || rude[i] < 0.12 ? 1 : 0) : H[i] > 1.9 && rude[i] < 0.28 && vi[i] < 0.07 ? 1 : 0;
    const B = ouvrirM(B0, l, h, C(0.55)), pris = new Uint8Array(N); { const d = distances(B, l, h).d; for (let i = 0; i < N; i++) if (!B[i] && d[i] <= C(1) && H[i] > 1.7 && vi[i] < 0.12) B[i] = 1; } // le bord d'un toit n'est pas lisse : on le reprend
    const cible = new Uint8Array(N); for (let i = 0; i < N; i++) if (B[i] && pres.d[i] <= C(2.6)) cible[i] = etiq[pres.q[i]];
    base.forEach((b, k) => {
      const n = k + 1, dessous = []; for (let i = 0; i < N; i++) if (etiq[i] === n) dessous.push(i); if (!dessous.length) return; const haut = dessous.filter((i) => B[i]).length / dessous.length;
      const verte = dessous.filter((i) => vi[i] > 0.12 && rude[i] > 0.15).length / dessous.length;
      let P = b.P; if (verte > 0.55) { P = pousserTout(P, 0.3); b.sans = true; } /* caché sous un arbre : on garde le dessin du cadastre */ else if (haut < 0.35) { if (dessous.length < C(1) * C(1) * 8 || b.leger) return; P = pousserTout(P, 0.4); b.sans = true; } else { P = ajuster(P, cible, n, l, h, pas); if (aire(P) > Math.max(aire(b.P) + 12, aire(pousserTout(b.P, 1.3)))) { P = pousserTout(b.P, 0.4); b.sans = true; } } // un toit ne dépasse pas ses murs de 2 m : c'était un arbre par-dessus
      b.Q = reduire(P, 14, 0.12) || P; remplir([b.Q], l, h, pas, pris);
    });
    for (const b of base) if (b.Q && dedans(G, b.Q)) out.push(fiche(G, b, b.Q, b.sans ? 0 : 1));
    // Ce qui a un toit mais n'est sur aucun plan : abris, vérandas, auvents.
    const reste = new Uint8Array(N); for (let i = 0; i < N; i++) reste[i] = B[i] && !pris[i] ? 1 : 0;
    for (const c of morceaux(ouvrirM(reste, l, h, C(0.7)), l, h).L) { const S = c.length * pas * pas; if (S < 6 || mediane(c.map((i) => vi[i])) > -0.095 || mediane(c.map((i) => rude[i])) > 0.29 || (S < 25 && mediane(c.map((i) => H[i])) > 4.2)) continue; const P = boite(c, G); if (!P) continue; const cL = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), cW = Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]); if (Math.min(cL, cW) < 1.8 || Math.max(cL, cW) > 5 * Math.min(cL, cW)) continue; for (const i of c) pris[i] = 1; if (dedans(G, P)) out.push(fiche(G, { leger: true, neuf: true }, P, 1)); }
    for (let i = 0; i < N; i++) plan[i] = pris[i] || B[i] ? 1 : 0; void interieur; return { out, plan };
  }
  const dedans = (G, P) => { let x = 0, y = 0, n = 0; for (const [a, b] of P) { x += a; y += b; n++; } const M = remplir([P], G.l, G.h, G.pas); let k = 0, t = 0; for (let i = 0; i < M.length; i++) if (M[i]) { t++; if (G.interieur[i]) k++; } void x; void y; void n; return t > 0 && k / t > 0.5; };
  // Pousse un mur de d mètres vers l'extérieur (d < 0 : vers l'intérieur) ; ses voisins suivent.
  function pousser(P, k, d) {
    const n = P.length, s = aireS(P) > 0 ? 1 : -1, a = P[k], b = P[(k + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], v = [u[1] * s, -u[0] * s], a2 = [a[0] + v[0] * d, a[1] + v[1] * d], b2 = [b[0] + v[0] * d, b[1] + v[1] * d];
    const croise = (p, q, r) => { const e = [q[0] - p[0], q[1] - p[1]], D = Math.hypot(...e) || 1, x = (e[0] * u[1] - e[1] * u[0]) / D; if (Math.abs(x) < 0.35) return r; const t = ((r[0] - p[0]) * u[1] - (r[1] - p[1]) * u[0]) / (e[0] * u[1] - e[1] * u[0]); return [p[0] + e[0] * t, p[1] + e[1] * t]; };
    const Q = P.map((p) => [...p]); Q[k] = croise(P[(k + n - 1) % n], a, a2); Q[(k + 1) % n] = croise(P[(k + 2) % n], b, b2); return Q;
  }
  const pousserTout = (P, d) => { let Q = P; for (let k = 0; k < P.length; k++) Q = pousser(Q, k, d); return croisee(Q) ? P : Q; };
  function ajuster(P, cible, n, l, h, pas) {
    const X = P.map((p) => p[0]), Y = P.map((p) => p[1]), x1 = Math.max(0, Math.floor(Math.min(...X) / pas - 4 / pas)), y1 = Math.max(0, Math.floor(Math.min(...Y) / pas - 4 / pas)), x2 = Math.min(l, Math.ceil(Math.max(...X) / pas + 4 / pas)), y2 = Math.min(h, Math.ceil(Math.max(...Y) / pas + 4 / pas)), a = x2 - x1, b = y2 - y1, M = new Uint8Array(a * b); let tot = 0;
    for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) if (cible[(y + y1) * l + x + x1] === n) { M[y * a + x] = 1; tot++; } if (!tot) return P;
    const Z = new Uint8Array(a * b), S0 = aire(P), note = (Q) => { if (croisee(Q) || aire(Q) < S0 * 0.5) return -1; Z.fill(0); remplir([Q.map(([x, y]) => [x - x1 * pas, y - y1 * pas])], a, b, pas, Z); let i = 0, u = 0; for (let z = 0; z < Z.length; z++) { if (Z[z]) { u++; if (M[z]) i++; } } return i / (u + tot - i); };
    let m = P, s = note(P); for (const [r, p] of [[2, 0.5], [0.5, 0.25]]) { const c = m; for (let dx = -r; dx <= r; dx += p) for (let dy = -r; dy <= r; dy += p) { const Q = c.map(([x, y]) => [x + dx, y + dy]), k = note(Q) - 0.002 * Math.hypot(dx, dy); if (k > s) { s = k; m = Q; } } }
    for (const D of [[-1, -0.5, 0.5, 1, 1.5, 2], [-0.25, 0.25, -0.5, 0.5], [-0.25, 0.25]]) for (let k = 0; k < P.length; k++) { const c = m; for (const d of D) { const Q = pousser(c, k, d), v = note(Q); if (v > s + 0.001) { s = v; m = Q; } } }
    return m;
  }
  // Le meilleur rectangle autour d'un morceau sans dessin connu ; rien s'il n'est pas assez plein.
  function boite(c, G) {
    const p = G.pas, X = c.map((i) => G.X(i)), Y = c.map((i) => G.Yy(i)); let m = null; for (let a = 0; a < 90; a += 3) { const t = (a * Math.PI) / 180, C0 = Math.cos(t), S0 = Math.sin(t), U = X.map((x, i) => x * C0 + Y[i] * S0), V = X.map((x, i) => -x * S0 + Y[i] * C0), u1 = mediane(U, 0.02) - p / 2, u2 = mediane(U, 0.98) + p / 2, v1 = mediane(V, 0.02) - p / 2, v2 = mediane(V, 0.98) + p / 2, S = (u2 - u1) * (v2 - v1); if (!m || S < m.S) m = { S, t, L: u2 - u1, W: v2 - v1, u: (u1 + u2) / 2, v: (v1 + v2) / 2 }; }
    const plein = (c.length * p * p) / m.S; if (plein < 0.62 || Math.min(m.L, m.W) < 1.5) return null; return rectangle(m.u * Math.cos(m.t) - m.v * Math.sin(m.t), m.u * Math.sin(m.t) + m.v * Math.cos(m.t), m.L, m.W, m.t);
  }
  // Hauteurs, matière du toit et sens du faîte.
  function fiche(G, b, P, sur) {
    const M = remplir([P], G.l, G.h, G.pas), I = []; for (let i = 0; i < M.length; i++) if (M[i]) I.push(i); const S = aire(P), HH = I.map((i) => G.H[i]).filter((v) => v > 1), r = { type: "cabanon", P, S, sur, leger: b.leger, neuf: !!b.neuf };
    if (G.relief && sur && HH.length > 8) { r.faite = mediane(HH, 0.95); const B = I.filter((i) => { const d = auBord(P, G.X(i), G.Yy(i)); return d > 0.4 && d < 1.1 && G.H[i] > 1.2; }).map((i) => G.H[i]); r.mur = B.length ? Math.min(mediane(B, 0.35), r.faite) : r.faite; }
    if (S > 28 && !b.leger && (r.faite || 3) > 2.6) r.type = "maison"; else if (S > 45 && (r.faite || 0) > 3.2) r.type = "maison";
    const K = I.filter((i) => G.Y[i] > 45), t = K.length ? K : I, moy = (f) => t.reduce((s, i) => s + f(i), 0) / Math.max(1, t.length), R = moy((i) => G.rgb[i * 4]), V = moy((i) => G.rgb[i * 4 + 1]), Bl = moy((i) => G.rgb[i * 4 + 2]), sat = (Math.max(R, V, Bl) - Math.min(R, V, Bl)) / Math.max(1, Math.max(R, V, Bl)), clair = 0.3 * R + 0.59 * V + 0.11 * Bl;
    const soleil = mediane(t.map((i) => G.Y[i]), 0.55), U = t.filter((i) => G.Y[i] >= soleil), rb = mediane(U.map((i) => G.rgb[i * 4] / (G.rgb[i * 4 + 2] + 1))); // la couleur se lit sur le pan au soleil
    const pentes = G.relief && sur ? I.filter((i) => auBord(P, G.X(i), G.Yy(i)) > 1.2).map((i) => { const k = G.C(0.5); return Math.hypot(G.H[i + k] - G.H[i - k], G.H[i + k * G.l] - G.H[i - k * G.l]) / (2 * k * G.pas); }).filter((v) => v < 3) : [], pente = pentes.length > 12 ? mediane(pentes) : 0.4; r.pente = pente; r.rb = rb;
    r.plat = !!(r.faite && (r.faite - r.mur < 0.45 || pente < 0.15)); if (r.faite) { const X = P.map((p) => p[0]), k = boite(I, G), demi = k ? Math.min(Math.hypot(k[1][0] - k[0][0], k[1][1] - k[0][1]), Math.hypot(k[2][0] - k[1][0], k[2][1] - k[1][1])) / 2 : 4; void X; if (r.plat) { r.faite = mediane(HH); r.mur = Math.min(r.mur, r.faite); } else r.faite = Math.max(r.mur, Math.min(r.faite, r.mur + Math.min(1.1, pente + 0.15) * demi + 0.3)); } /* une branche au-dessus du toit ne le fait pas monter */ r.teinte = [R, V, Bl].map(Math.round); r.aspect = r.plat && rb < 1.25 ? "plat" : rb > 1.2 ? (clair < 92 ? "brun" : "tuile") : rb > 1.09 ? (soleil > 126 ? "tuile" : "brun") : rb > 1.03 && soleil > 160 ? "tuile" : "ardoise"; void sat; return r;
  }

  /* ---------- Haies, murs et clôtures ----------
     Surtout au bord du terrain : on marche le long de chaque limite et on regarde ce qui dépasse du sol, sur quelle largeur et à quelle hauteur. */
  function limites(G, plan) {
    const { H, l, h, pas, terrain, vi } = G, out = [], occupe = new Uint8Array(G.N), P = simplifier(terrain, 0.4), s = aireS(P) > 0 ? 1 : -1, cotesT = [];
    const case_ = (x, y) => { const a = Math.floor(x / pas), b = Math.floor(y / pas); return a >= 0 && b >= 0 && a < l && b < h ? b * l + a : -1; };
    for (const [a, b] of cotes(P)) {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 2) continue; const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], v = [-u[1] * s, u[0] * s], n = Math.max(1, Math.round(L / 0.25)), Q = []; // v : vers l'intérieur
      for (let k = 0; k < n; k++) {
        const x = a[0] + u[0] * (k + 0.5) * (L / n), y = a[1] + u[1] * (k + 0.5) * (L / n), at = (t) => case_(x + v[0] * t, y + v[1] * t); let t0 = null, hm = 0, bat = false;
        for (let t = -1.25; t <= 1.5; t += 0.25) { const i = at(t); if (i < 0) continue; if (plan[i] && t > -1 && t < 1) bat = true; if (H[i] > 0.55 && !plan[i] && (t0 === null || Math.abs(t) < Math.abs(t0))) t0 = t; if (!plan[i]) hm = Math.max(hm, H[i]); }
        const q = { x, y, d: (k + 0.5) * (L / n), genre: bat ? "bat" : "rien" };
        if (t0 !== null && !bat) { let t1 = t0, t2 = t0; const plein = (t) => { const i = at(t); return i >= 0 && H[i] > 0.55 && !plan[i]; }; while (t1 > -4 && plein(t1 - 0.25)) t1 -= 0.25; while (t2 < 5 && plein(t2 + 0.25)) t2 += 0.25; const V = [], T = []; for (let t = t1; t <= t2 + 0.01; t += 0.25) { const i = at(t); V.push(vi[i]); T.push(H[i]); } Object.assign(q, { t1: t1 - 0.125, t2: t2 + 0.125, e: t2 - t1 + 0.25, ht: mediane(T, 0.8), max: Math.max(...T), v: mediane(V, 0.6) }); q.genre = q.e > (q.ht < 3.3 ? 4.6 : 3.2) || q.ht > 5 ? "arbre" : "bande"; }
        Q.push(q);
      }
      const ou = (q) => q.genre === "bande", C = { a, b, L, u, v, Q, garni: 0 }; cotesT.push(C);
      // Des suites de « bande », en sautant les petits trous et les arbres qui passent au-dessus.
      const pasQ = L / n, R = []; let c = null; Q.forEach((q, k) => { if (ou(q)) { if (c && k - c.fin <= (c.trouArbre ? 16 : 5)) { c.fin = k; c.I.push(k); } else { c = { deb: k, fin: k, I: [k] }; R.push(c); } c.trouArbre = false; } else if (c && q.genre === "arbre" && k - c.fin <= 16) c.trouArbre = true; });
      // Un grillage ne renvoie que quelques points au laser : on relie ses morceaux.
      for (let i = 1; i < R.length; i++) { const p = R[i - 1], q = R[i], sec = (z) => mediane(z.I.map((k) => Q[k].e)) < 0.8 && mediane(z.I.map((k) => Q[k].ht)) < 2.6; if ((q.deb - p.fin) * pasQ < 6 && sec(p) && sec(q) && Q.slice(p.fin + 1, q.deb).every((z) => z.genre === "rien")) { p.fin = q.fin; p.I.push(...q.I); R.splice(i--, 1); } }
      for (const r of R) {
        const lg = (r.fin - r.deb + 1) * pasQ, I = r.I.map((k) => Q[k]), part = (I.length * pasQ) / lg; if (lg < 3 || part < 0.22) continue;
        const e = mediane(I.map((q) => q.e)), ht = mediane(I.map((q) => q.ht)), vv = mediane(I.map((q) => q.v)), mil = mediane(I.map((q) => (q.t1 + q.t2) / 2)), vert = vv > 0.07, m = ((r.deb + r.fin + 1) / 2) * pasQ, vivante = vert && part > 0.55 && (e >= 0.6 || ht > 1.1);
        if (!vivante && (ht > 3 || e > 1.6)) continue; const ep = vivante ? Math.max(0.6, Math.min(3, e)) : 0.12, dec = vivante ? mil : Math.max(-0.3, Math.min(0.3, mil));
        const z = { type: vivante ? "haie" : "cloture", x: a[0] + u[0] * m + v[0] * dec, y: a[1] + u[1] * m + v[1] * dec, l: lg, w: ep, rot: Math.atan2(u[1], u[0]), haut: ht, part, sur: part, cote: cotesT.length - 1, d1: r.deb * pasQ, d2: (r.fin + 1) * pasQ, ...(vivante ? {} : { aspect: part > 0.85 && ht > 0.7 && !vert ? "mur" : "grillage" }) };
        out.push(z); C.garni += lg; for (let k = r.deb; k <= r.fin; k++) { const q = Q[k]; q.pris = z; if (q.genre === "bande") for (let t = q.t1; t <= q.t2; t += 0.2) for (const j of [-0.1, 0.1]) { const i = case_(q.x + v[0] * t + u[0] * j, q.y + v[1] * t + u[1] * j); if (i >= 0 && H[i] < ht * 1.7 + 0.5) occupe[i] = 1; } }
      }
    }
    // Le reste du tour : là où rien ne se voit du ciel. Proposé, jamais posé d'office : un grillage fin ne se voit pas.
    const tour = []; for (const C of cotesT) { const p = C.L / C.Q.length; let d = null; [...C.Q, null].forEach((q, i) => { if (q && !q.pris && q.genre !== "bat") { d ??= i; return; } if (d !== null && (i - d) * p >= 1.5) { const m = ((d + i) / 2) * p; tour.push({ type: "cloture", aspect: "grillage", devine: true, x: C.a[0] + C.u[0] * m, y: C.a[1] + C.u[1] * m, l: (i - d) * p, w: 0.1, rot: Math.atan2(C.u[1], C.u[0]), sur: 0.2, de: d * p, a: i * p, cote: C }); } d = null; }); }
    return { out, tour, occupe: m8(gonfler(occupe, l, h, G.C(0.35))), cotesT };
  }
  // Les haies au milieu du terrain : longues, étroites, vertes.
  function haiesLibres(G, plan, occupe) {
    const { H, l, h, pas, N, C, vi } = G, M = new Uint8Array(N), out = []; for (let i = 0; i < N; i++) M[i] = H[i] > 0.6 && H[i] < 4.2 && !plan[i] && !occupe[i] && vi[i] > 0.05 ? 1 : 0; const gros = ouvrirM(M, l, h, C(1.35)), fin = M.map((v, i) => (v && !gros[i] ? 1 : 0));
    for (const c of morceaux(fin, l, h, true).L) {
      if (c.length * pas * pas < 2.4) continue; let x = 0, y = 0; for (const i of c) { x += G.X(i); y += G.Yy(i); } x /= c.length; y /= c.length; let a = 0, b = 0, d = 0; for (const i of c) { const u = G.X(i) - x, v = G.Yy(i) - y; a += u * u; b += v * v; d += u * v; } const t = 0.5 * Math.atan2(2 * d, a - b), U = c.map((i) => (G.X(i) - x) * Math.cos(t) + (G.Yy(i) - y) * Math.sin(t)), V = c.map((i) => -(G.X(i) - x) * Math.sin(t) + (G.Yy(i) - y) * Math.cos(t)), u1 = Math.min(...U), u2 = Math.max(...U), L = u2 - u1 + pas, W = (c.length * pas * pas) / L, e = mediane(V.map(Math.abs), 0.95) * 2;
      if (L < 4 || W < 0.35 || L / Math.max(W, 0.6) < 3 || e > Math.max(1.5, W * 2)) continue; const m = (u1 + u2) / 2; if (!dans(G.terrain, x, y)) continue; for (const i of c) occupe[i] = 1; out.push({ type: "haie", x: x + m * Math.cos(t), y: y + m * Math.sin(t), l: L, w: Math.max(0.6, Math.min(2.5, W)), rot: t, haut: mediane(c.map((i) => H[i]), 0.8), sur: 0.8 });
    } return out;
  }

  /* ---------- Les arbres ----------
     Chaque case monte vers le sommet le plus proche ; deux sommets que presque rien ne sépare sont le même arbre. */
  function arbres(G, plan, occupe) {
    const { H, l, h, pas, N, C, vi, rude, Y } = G, M = new Uint8Array(N), pl = gonfler(plan, l, h, C(0.3)); for (let i = 0; i < N; i++) M[i] = H[i] > 1 && !pl[i] && !occupe[i] ? 1 : 0;
    const V = ouvrirM(M, l, h, C(0.3)), F = flou(H, l, h, 0.55 / pas), R = Math.max(1, Math.round(0.75 / pas)), vers = new Int32Array(N).fill(-1), D = []; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= R * R && (i || j)) D.push([i, j]);
    for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) { const i = y * l + x; if (!V[i]) continue; let m = F[i], q = i; for (const [a, b] of D) { const X = x + a, Z = y + b; if (X < 0 || Z < 0 || X >= l || Z >= h) continue; const k = Z * l + X; if (V[k] && F[k] > m) { m = F[k]; q = k; } } vers[i] = q; }
    const racine = (i) => { let r = i; while (vers[r] !== r) r = vers[r]; while (vers[i] !== r) { const n = vers[i]; vers[i] = r; i = n; } return r; }, pere = new Map(), chef = (a) => { while (pere.get(a) !== a) a = pere.get(a); return a; };
    for (let i = 0; i < N; i++) if (vers[i] >= 0) { const r = racine(i); if (!pere.has(r)) pere.set(r, r); } const cols = new Map();
    for (let i = 0; i < N; i++) if (vers[i] >= 0) for (const d of [1, l]) { const j = i + d; if (j >= N || vers[j] < 0 || (d === 1 && j % l === 0)) continue; const a = racine(i), b = racine(j); if (a === b) continue; const k = a < b ? a * N + b : b * N + a, s = Math.min(F[i], F[j]); if (!(cols.get(k) >= s)) cols.set(k, s); }
    for (const [k, s] of [...cols].sort((a, b) => b[1] - a[1])) { const a = chef(Math.floor(k / N)), b = chef(k % N); if (a === b) continue; const bas = Math.min(F[a], F[b]); if (bas - s < Math.max(0.4, bas * 0.085)) { if (F[a] >= F[b]) pere.set(b, a); else pere.set(a, b); } }
    const T = new Map(); for (let i = 0; i < N; i++) if (vers[i] >= 0) { const r = chef(racine(i)); (T.get(r) || T.set(r, []).get(r)).push(i); } const out = [];
    const trop = (c, z) => { // coupe en deux, dans la longueur, tant que ça ne ressemble pas à une couronne
      const S = c.length * pas * pas, d = 2 * Math.sqrt(S / Math.PI); if (z > 4 || S < 9) return [c]; let x = 0, y = 0, a = 0, b = 0, e = 0, top = 0; for (const i of c) { x += i % l; y += Math.floor(i / l); top = Math.max(top, H[i]); } x /= c.length; y /= c.length; for (const i of c) { const u = (i % l) - x, v = Math.floor(i / l) - y; a += u * u; b += v * v; e += u * v; }
      const t = 0.5 * Math.atan2(2 * e, a - b), m = (a + b) / 2, q = Math.hypot((a - b) / 2, e), k = Math.sqrt((m + q) / Math.max(1, m - q)); if (k < 1.55 && !(d > 6 && d > top * 1.25) && d < 15) return [c];
      const A = [], B = []; for (const i of c) ((i % l) - x) * Math.cos(t) + (Math.floor(i / l) - y) * Math.sin(t) > 0 ? A.push(i) : B.push(i); return [...trop(A, z + 1), ...trop(B, z + 1)];
    };
    for (const c of [...T.values()].flatMap((c) => trop(c, 0))) {
      const r = c.reduce((a, b) => (H[b] > H[a] ? b : a)), S = c.length * pas * pas; if (S < 0.8) continue; let x = 0, y = 0, vert = 0, ru = 0, chez = 0; for (const i of c) { chez += G.interieur[i]; x += G.X(i); y += G.Yy(i); if (vi[i] > 0.05 || Y[i] < 42) vert++; ru += rude[i]; } x /= c.length; y /= c.length; ru /= c.length; if (vert / c.length < 0.35 || (vert / c.length < 0.6 && ru < 0.3)) continue; if (!dans(G.terrain, x, y) && chez / c.length < 0.4) continue;
      const d = 2 * Math.sqrt(S / Math.PI), haut = H[r]; out.push({ type: haut > 2.6 || d > 3 ? "arbre" : "arbuste", x, y, d: Math.max(0.6, d), haut, vert: vert / c.length, sur: Math.min(1, vert / c.length + 0.1) });
    } return out.sort((a, b) => b.d - a.d).slice(0, 70);
  }

  /* ---------- Piscines, allées, terrasses ---------- */
  function sols(G, plan, L) {
    const { H, l, h, pas, N, C, vi, Y, S, T, irc, interieur, terrain } = G, out = [], bas = (i) => H[i] < 0.6 && interieur[i] && !plan[i], eau = new Uint8Array(N);
    for (let i = 0; i < N; i++) if (H[i] < 1.7 && interieur[i] && !plan[i] && Y[i] > 60 && T[i] > 150 && T[i] < 225 && S[i] > 0.12 && (irc ? irc[i * 4 + 2] * 0.5 > irc[i * 4] || (S[i] > 0.17 && Y[i] > 115 && irc[i * 4 + 2] * 0.72 > irc[i * 4]) : S[i] > 0.24)) eau[i] = 1; // l'eau avale l'infrarouge
    const E = fermerM(ouvrirM(eau, l, h, C(0.4)), l, h, C(0.6)); { const d = distances(E, l, h).d, V = new Float32Array(N); for (let i = 0; i < N; i++) V[i] = irc ? irc[i * 4] / (irc[i * 4 + 2] + 1) : 1; for (let i = 0; i < N; i++) if (!E[i] && d[i] <= C(0.8) && V[i] < 0.62 && T[i] > 140 && T[i] < 230 && S[i] > 0.07 && interieur[i] && !plan[i]) E[i] = 1; } const bassins = new Uint8Array(N);
    for (const c of morceaux(E, l, h).L) { const A = c.length * pas * pas; if (A < 5 || A > 160 || mediane(c.map((i) => S[i])) < 0.145 || mediane(c.map((i) => Y[i])) < 120) continue; const P = boite(c, G); if (!P || auBord(terrain, (P[0][0] + P[2][0]) / 2, (P[0][1] + P[2][1]) / 2) < 2) continue; for (const i of c) bassins[i] = 1; const a = aire(P), k = A / a; out.push({ type: "mare", aspect: "piscine", P, S: A, rond: k < 0.84 && Math.abs(Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) / Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]) - 1) < 0.2, sur: 0.9 }); }
    // Le sol en dur : il renvoie l'infrarouge comme la rue. L'herbe sèche et la terre en renvoient plus. À l'ombre on ne sait pas : on prolonge ce qui est au soleil juste à côté.
    const M = new Uint8Array(N), ba = gonfler(bassins, l, h, C(0.3)), seuil = G.etalon * 0.62, ombre = new Uint8Array(N); for (let i = 0; i < N; i++) if (bas(i) && !ba[i]) { if (Y[i] < 72) ombre[i] = vi[i] < 0 ? 1 : 0; else M[i] = vi[i] < seuil + (Math.min(-0.07, seuil + 0.14) - seuil) * Math.max(0, Math.min(1, (Y[i] - 135) / 45)) * (S[i] < 0.2 ? 1 : 0) && !(T[i] > 12 && T[i] < 45 && S[i] > 0.3) ? 1 : 0; }
    // Allées étroites et graviers : l'infrarouge, plus flou, y prend un peu de l'herbe d'à côté. Mais ils sont bien plus clairs que la pelouse, et peu colorés.
    { const V = []; for (let i = 0; i < N; i += 3) if (bas(i) && vi[i] > 0.02 && Y[i] > 40) V.push(Y[i]); const net = Math.max(136, (V.length > 60 ? mediane(V) : 95) + 42); for (let i = 0; i < N; i++) if (!M[i] && bas(i) && !ba[i] && Y[i] > net && S[i] < 0.24 && vi[i] < (Y[i] > net + 22 ? 0.03 : -0.02)) M[i] = 1; }
    for (let i = 0; i < N; i++) if (ba[i]) M[i] = 1; // la terrasse fait le tour de la piscine : une seule forme, la piscine par-dessus
    const sur = m8(M); // plus c'est clair, moins ça peut être de l'herbe
    { const d = distances(ouvrirM(M, l, h, C(0.5)), l, h).d; for (let i = 0; i < N; i++) if (ombre[i] && d[i] < C(2.2)) M[i] = 1; }
    const F = boucher(fermerM(ouvrirM(M, l, h, C(0.45)), l, h, C(0.7)), l, h, C(1) * C(1) * 11), large = ouvrirM(F, l, h, C(1.5)), etroit = ouvrirM(m8(F.map((v, i) => (v && !large[i] ? 1 : 0))), l, h, C(0.3)), murs = distances(plan, l, h).d, liens = new Uint8Array(N);
    const poser = (c, voie) => {
      const A = c.length * pas * pas; if (A < (voie ? 6 : 10) || c.reduce((t, i) => t + (ba[i] ? 0 : 1), 0) * pas * pas < 8 || c.reduce((t, i) => t + sur[i], 0) < c.length * 0.45) return; const P = reduire(contour(c, l, h, pas), 14, 0.3); if (!P || aire(P) < 3) return; const moy = (f) => c.reduce((s, i) => s + f(i), 0) / c.length, y = moy((i) => Y[i]), s = moy((i) => S[i]), r = moy((i) => G.rgb[i * 4]), b = moy((i) => G.rgb[i * 4 + 2]), colle = c.filter((i) => murs[i] < C(1)).length * pas, bord = c.filter((i) => auBord(terrain, G.X(i), G.Yy(i)) < 0.6).length * pas;
      if (colle < 0.5 && bord < 0.5 && y < 160 && !c.some((i) => liens[i])) return; for (const i of c) for (const d of [0, 1, -1, l, -l, 2 * l, -2 * l, 2, -2]) liens[i + d] = 1; // au milieu de rien : sans doute de la terre
      const cour = !voie && (bord > 3 || A > 90 || colle < 2.5); out.push({ type: voie || cour ? "allee" : "terrasse", P, S: A, cour, sur: 0.7, aspect: y > 165 && s < 0.16 ? "beton" : r > b * 1.25 && s > 0.2 ? "pave" : s < 0.12 && y < 135 ? "beton" : cour || voie ? "gravier" : "dalles", bord });
    };
    for (const c of morceaux(large, l, h).L) poser(c, false); for (const c of morceaux(etroit, l, h, true).L) { const L0 = c.length * pas * pas; if (L0 >= 3.5) { const X = c.map((i) => G.X(i)), Z = c.map((i) => G.Yy(i)), lg = Math.hypot(Math.max(...X) - Math.min(...X), Math.max(...Z) - Math.min(...Z)); if (lg > 3 && lg * lg > L0 * 2.2) poser(c, true); } }
    // Une seule matière pour toutes les allées : celle qui couvre le plus.
    const m = {}; for (const z of out) if (z.type === "allee") m[z.aspect] = (m[z.aspect] || 0) + z.S; const a = Object.keys(m).sort((p, q) => m[q] - m[p])[0]; for (const z of out) if (z.type === "allee") z.aspect = a;
    void L; return { out, mineral: F, bassins };
  }

  /* ---------- L'entrée : là où le sol en dur traverse la limite, du côté de la rue ---------- */
  function entree(G, lim, mineral) {
    const rue = (x, y) => Math.min(99, ...G.routes.flatMap((r) => r.L.slice(1).map((b, i) => { const q = surSeg(r.L[i], b, x, y); return Math.hypot(q[0] - x, q[1] - y) - (r.large || 3) / 2; }))), out = [];
    for (const [k, c] of lim.cotesT.entries()) {
      if (rue((c.a[0] + c.b[0]) / 2, (c.a[1] + c.b[1]) / 2) > 9) continue; c.rue = true; if (!lim.out.some((z) => z.cote === k)) continue; const p = c.L / c.Q.length; let d = null;
      const passe = (q) => { if (q.pris && q.genre === "bande") return false; if (q.genre === "bat") return false; const i = Math.floor((q.y + c.v[1] * 0.8) / G.pas) * G.l + Math.floor((q.x + c.v[0] * 0.8) / G.pas); return !!mineral[i]; };
      [...c.Q, null].forEach((q, i) => { if (q && passe(q)) { d ??= i; return; } if (d === null) return; const lg = (i - d) * p, m = ((i + d) / 2) * p; if (lg >= 0.9 && lg <= 9) out.push({ type: lg > 1.8 ? "portail" : "portillon", x: c.a[0] + c.u[0] * m, y: c.a[1] + c.u[1] * m, l: lg > 1.8 ? Math.min(4, Math.max(2.5, lg)) : 1, w: 0.12, rot: Math.atan2(c.u[1], c.u[0]), sur: 0.6, cote: k }); d = null; });
    } return out;
  }
  function reperer(E) {
    const G = lire(E), { out, plan } = batiments(G);
    // Un petit morceau du cadastre pris dans le grand toit voisin (auvent, conduit) : c'est le même bâtiment.
    const bats = [...out].sort((a, b) => b.S - a.S).filter((b, i, T) => { const X = b.P.map((p) => p[0]), Y = b.P.map((p) => p[1]), x0 = Math.min(...X), y0 = Math.min(...Y), dx = Math.max(...X) - x0, dy = Math.max(...Y) - y0; let n = 0, m = 0; for (let u = 0.5; u < 12; u++) for (let v = 0.5; v < 12; v++) { const x = x0 + (dx * u) / 12, y = y0 + (dy * v) / 12; if (!dans(b.P, x, y)) continue; n++; if (T.slice(0, i).some((g) => dans(g.P, x, y))) m++; } const petit = b.S < 5 || boite(remplir([b.P], G.l, G.h, G.pas).reduce((t, v, k) => (v && t.push(k), t), []), G)?.some((q, k, Q) => Math.hypot(Q[(k + 1) % 4][0] - q[0], Q[(k + 1) % 4][1] - q[1]) < 1.3), cx = b.P.reduce((t, q) => t + q[0], 0) / b.P.length, cy = b.P.reduce((t, q) => t + q[1], 0) / b.P.length; if (petit && T.slice(0, i).some((g) => dans(g.P, cx, cy) || auBord(g.P, cx, cy) < 1.2)) return false; return m < n * 0.5; }); let L = [...bats];
    if (G.relief) { const lim = limites(G, plan), libres = haiesLibres(G, plan, lim.occupe), s = sols(G, plan, L), sansEau = lim.occupe.map((v, i) => v || s.bassins[i]), A = arbres(G, plan, sansEau); const portes = entree(G, lim, s.mineral);
      // On ne clôture pas devant un portail trouvé.
      const tour = lim.tour.flatMap((z) => { let M = [[z.de, z.a]]; for (const q of portes) if (Math.abs((q.x - z.cote.a[0]) * z.cote.v[0] + (q.y - z.cote.a[1]) * z.cote.v[1]) < 0.5) { const c = (q.x - z.cote.a[0]) * z.cote.u[0] + (q.y - z.cote.a[1]) * z.cote.u[1]; M = M.flatMap(([d, f]) => [[d, Math.min(f, c - q.l / 2)], [Math.max(d, c + q.l / 2), f]].filter(([p, r]) => r - p >= 0.8)); } return M.map(([d, f]) => { const { de, a, cote, ...r } = z; void de; void a; return { ...r, l: f - d, x: cote.a[0] + (cote.u[0] * (d + f)) / 2, y: cote.a[1] + (cote.u[1] * (d + f)) / 2 }; }); });
      L.push(...lim.out, ...libres, ...A, ...s.out, ...portes, ...tour); }
    else L.push(...sols(G, plan, L).out);
    return { relief: G.relief, L };
  }
  return { reperer, reduire, aire };
})();
if (typeof module !== "undefined") module.exports = REPERER;
// Dans un fil à part, pour que l'écran ne se fige pas pendant le calcul.
else if (typeof document === "undefined" && typeof self !== "undefined") self.onmessage = (e) => { try { self.postMessage({ r: REPERER.reperer(e.data) }); } catch (x) { self.postMessage({ erreur: String(x) }); } };
