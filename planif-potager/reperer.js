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
  /* cosia, cosiaAvant : la carte de l'IGN (« couverture du sol par IA »), la plus récente et la précédente ; laser : le relevé LiDAR classé (sol, végétation, bâtiment).
     Des images de couleurs plates : on retrouve la classe de chaque case, et les cases de bord prennent celle d'à côté. */
  const SOL = { BATI: 1, PERMEABLE: 2, DUR: 3, PISCINE: 4, NU: 5, EAU: 6, CONIFERE: 7, FEUILLU: 8, BUISSON: 9, VIGNE: 10, HERBE: 11, CULTURE: 12, LABOUR: 13, SERRE: 14, COUPE: 15 };
  const TEINTES = [[206, 112, 121], [152, 119, 82], [166, 170, 183], [98, 208, 255], [187, 176, 150], [51, 117, 161], [18, 100, 33], [76, 145, 41], [181, 195, 53], [176, 130, 144], [140, 215, 106], [222, 207, 85], [208, 163, 73], [185, 226, 212], [229, 142, 78]];
  const LASER = { SOL: 1, BASSE: 2, VERT: 3, BATI: 4, EAU: 5 }, TEINTES_LASER = [[207, 150, 70], [90, 110, 40], [70, 150, 60], [180, 20, 20], [38, 142, 140]];
  function classes(D, T, l, h, pas) {
    if (!D) return null; const N = l * h, K = new Uint8Array(N); let n = 0;
    for (let i = 0; i < N; i++) { if (D[i * 4 + 3] < 200) continue; let m = 260, k = 0; for (let t = 0; t < T.length; t++) { const e = (D[i * 4] - T[t][0]) ** 2 + (D[i * 4 + 1] - T[t][1]) ** 2 + (D[i * 4 + 2] - T[t][2]) ** 2; if (e < m) { m = e; k = t + 1; } } K[i] = k; if (k) n++; }
    if (n < N * 0.3) return null; const { d, q } = distances(K, l, h); return K.map((v, i) => v || (d[i] <= 0.8 / pas ? K[q[i]] : 0));
  }
  const PLANTE = new Set([SOL.HERBE, SOL.CULTURE, SOL.FEUILLU, SOL.CONIFERE, SOL.BUISSON, SOL.VIGNE]), EN_DUR = new Set([SOL.DUR, SOL.PERMEABLE]), HAUTE = new Set([SOL.FEUILLU, SOL.CONIFERE, SOL.BUISSON]);
  // De deux cartes, celle qui ressemble le plus à la photo montrée : le vert y est vert, le dur ne l'est pas.
  function choisirCarte(A, B, vi) {
    if (!A || !B) return A || B; const note = (K) => { let a = 0, n = 0, b = 0, m = 0, a2 = 0, b2 = 0; for (let i = 0; i < K.length; i += 2) if (PLANTE.has(K[i])) { a += vi[i]; a2 += vi[i] ** 2; n++; } else if (EN_DUR.has(K[i])) { b += vi[i]; b2 += vi[i] ** 2; m++; } if (n < 50 || m < 50) return 0; a /= n; b /= m; return (a - b) / Math.sqrt((a2 / n - a * a + b2 / m - b * b) / 2 + 1e-4); };
    return note(B) > note(A) + 0.25 ? B : A;
  }
  function lire({ pas, l, h, H: H0, fin = true, rgb, irc, cosia, cosiaAvant, laser: laser0, terrain, batis = [], routes = [] }) {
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
    const recent = classes(cosia, TEINTES, l, h, pas), avant = classes(cosiaAvant, TEINTES, l, h, pas), ia = choisirCarte(recent, avant, vi), laser = relief && fin ? classes(laser0, TEINTES_LASER, l, h, pas) : null;
    // Ce qui est planté et dépasse du sol. Le laser le sait (mais il range aussi les petits murs avec les buissons : la photo tranche) ; sinon la carte ; sinon la couleur.
    const veg = new Uint8Array(N); for (let i = 0; i < N; i++) veg[i] = laser?.[i] ? (laser[i] === LASER.VERT && H[i] > 0.4 && (H[i] > 3 || vi[i] > 0.02 || Y[i] < 50 || (ia && HAUTE.has(ia[i]))) ? 1 : 0) : !fin && ia ? (HAUTE.has(ia[i]) ? 1 : 0) : H[i] > 0.55 && (vi[i] > 0.05 || Y[i] < 42 || (ia && HAUTE.has(ia[i]))) && !(ia && ia[i] === SOL.BATI && rude[i] < 0.2) ? 1 : 0;
    if (ia) for (let i = 0; i < N; i++) if ((ia[i] === SOL.CULTURE || ia[i] === SOL.LABOUR) && H[i] < 2.4) veg[i] = 0; // des tomates ou du maïs, pas des arbustes
    return { pas, l, h, N, C, H, Y, S, T, vi, rgb, irc, relief, fin, rude, terrain, interieur, batis, routes, X, Yy, etalon, ia, recent, avant, laser, veg };
  }
  function remplir(L, l, h, pas, M = new Uint8Array(l * h), v = 1) { // peint des contours
    for (const P of L) { const y1 = Math.max(0, Math.floor(Math.min(...P.map((p) => p[1])) / pas)), y2 = Math.min(h - 1, Math.ceil(Math.max(...P.map((p) => p[1])) / pas)); for (let y = y1; y <= y2; y++) { const Y = (y + 0.5) * pas, K = []; for (const [a, b] of cotes(P)) if (a[1] > Y !== b[1] > Y) K.push(a[0] + ((Y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); K.sort((a, b) => a - b); for (let k = 0; k + 1 < K.length; k += 2) for (let x = Math.max(0, Math.ceil(K[k] / pas - 0.5)); x < l && (x + 0.5) * pas < K[k + 1]; x++) M[y * l + x] = v; } } return M;
  }

  /* ---------- Les bâtiments ----------
     Le cadastre donne le dessin des murs, souvent en retrait du toit et décalé ; le relief donne la vraie place et la vraie taille.
     On part du dessin, on le glisse, puis on pousse chaque mur jusqu'au bord du toit. */
  function batiments(G) {
    const { l, h, pas, N, C, H, vi, rude, relief, interieur, ia, laser, fin } = G, out = [], plan = new Uint8Array(N); let base = G.batis.map((b) => ({ leger: !!b.leger, P: simplifier(b.P, 0.15) })).filter((b) => b.P.length > 2 && aire(b.P) >= 3);
    if (!relief) { for (const b of base) { const P = reduire(pousserTout(b.P, 0.4), 14, 0.2); if (P && dedans(G, P)) out.push(fiche(G, b, P, 0)); } remplir(base.map((b) => pousserTout(b.P, 0.4)), l, h, pas, plan); return { out, plan }; }
    const etiq = new Uint8Array(N); base = base.slice(0, 250); base.forEach((b, k) => remplir([b.P], l, h, pas, etiq, k + 1)); const pres = distances(etiq, l, h);
    const B0 = new Uint8Array(N); for (let i = 0; i < N; i++) if (H[i] > 1.7) B0[i] = etiq[i] ? 1 : laser?.[i] ? (laser[i] === LASER.BATI ? 1 : 0) : !fin && ia ? (ia[i] === SOL.BATI ? 1 : 0) : pres.d[i] <= C(1.6) ? (vi[i] < 0.16 || rude[i] < 0.12 ? 1 : 0) : H[i] > 1.9 && rude[i] < 0.28 && vi[i] < 0.07 ? 1 : 0;
    const B = ouvrirM(B0, l, h, C(0.55)), pris = new Uint8Array(N); { const d = distances(B, l, h).d; for (let i = 0; i < N; i++) if (!B[i] && d[i] <= C(1) && H[i] > 1.7 && vi[i] < 0.12 && !(laser && G.veg[i])) B[i] = 1; } // le bord d'un toit n'est pas lisse : on le reprend
    const cible = new Uint8Array(N); for (let i = 0; i < N; i++) if (B[i] && pres.d[i] <= C(2.6)) cible[i] = etiq[pres.q[i]];
    base.forEach((b, k) => {
      const n = k + 1, dessous = []; for (let i = 0; i < N; i++) if (etiq[i] === n) dessous.push(i); if (!dessous.length) return; const haut = dessous.filter((i) => B[i]).length / dessous.length;
      const verte = dessous.filter((i) => (laser ? G.veg[i] : vi[i] > 0.12 && rude[i] > 0.15)).length / dessous.length;
      let P = b.P; if (verte > 0.55) { P = pousserTout(P, 0.3); b.sans = true; } /* caché sous un arbre : on garde le dessin du cadastre */ else if (haut < 0.35) { if (dessous.length < C(1) * C(1) * 8 || b.leger) return; P = pousserTout(P, 0.4); b.sans = true; } else { P = ajuster(P, cible, n, l, h, pas); if (aire(P) > Math.max(aire(b.P) + 12, aire(pousserTout(b.P, 1.3)))) { P = pousserTout(b.P, 0.4); b.sans = true; } } // un toit ne dépasse pas ses murs de 2 m : c'était un arbre par-dessus
      b.Q = reduire(P, 14, 0.12) || P; remplir([b.Q], l, h, pas, pris);
    });
    for (const b of base) if (b.Q && dedans(G, b.Q)) out.push(fiche(G, b, b.Q, b.sans ? 0 : 1));
    // Ce qui a un toit mais n'est sur aucun plan : abris, vérandas, auvents.
    const reste = new Uint8Array(N); for (let i = 0; i < N; i++) reste[i] = B[i] && !pris[i] ? 1 : 0;
    for (const c of morceaux(ouvrirM(reste, l, h, C(0.7)), l, h).L) { const S = c.length * pas * pas; if (ia && S < 30 && c.filter((i) => EN_DUR.has(ia[i])).length > c.length * 0.7) continue; /* un camion garé */ const vu = laser || (!fin && ia) ? c.filter((i) => (laser ? laser[i] === LASER.BATI : ia[i] === SOL.BATI)).length / c.length : -1; if (S < (vu > 0.8 ? 4 : 6) || (vu >= 0 ? vu < 0.7 : mediane(c.map((i) => vi[i])) > -0.095 || mediane(c.map((i) => rude[i])) > 0.29) || (S < 25 && mediane(c.map((i) => H[i])) > 4.2)) continue; const P = boite(c, G); if (!P) continue; const cL = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), cW = Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]); if (Math.min(cL, cW) < 1.8 || Math.max(cL, cW) > 5 * Math.min(cL, cW)) continue; for (const i of c) pris[i] = 1; if (dedans(G, P)) out.push(fiche(G, { leger: true, neuf: true }, P, 1)); }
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
    r.plat = !!(r.faite && (r.faite - r.mur < 0.45 || pente < 0.15)); if (r.faite) { const X = P.map((p) => p[0]), k = boite(I, G), demi = k ? Math.min(Math.hypot(k[1][0] - k[0][0], k[1][1] - k[0][1]), Math.hypot(k[2][0] - k[1][0], k[2][1] - k[1][1])) / 2 : 4; void X; if (r.plat) { r.faite = mediane(HH); r.mur = Math.min(r.mur, r.faite); } else r.faite = Math.max(r.mur, Math.min(r.faite, r.mur + Math.min(1.1, pente + 0.15) * demi + 0.3)); } /* une branche au-dessus du toit ne le fait pas monter */ r.teinte = [R, V, Bl].map(Math.round); r.aspect = r.plat && rb < 1.25 ? "plat" : rb > 1.2 ? (clair < 92 ? "brun" : "tuile") : rb > 1.09 ? (soleil > 126 ? "tuile" : "brun") : rb > 1.03 && soleil > 160 ? "tuile" : R > V * 1.055 ? (soleil > 126 ? "tuile" : "brun") : "ardoise"; /* une tuile délavée tire encore sur le rouge, une ardoise jamais */ void sat; return r;
  }

  /* ---------- Haies, murs et clôtures ----------
     Surtout au bord du terrain : on marche le long de chaque limite et on regarde ce qui dépasse du sol, sur quelle largeur et à quelle hauteur. */
  function limites(G, plan) {
    const { H, l, h, pas, terrain, veg, fin, ia } = G, seul = !fin && ia, out = [], occupe = new Uint8Array(G.N), P = simplifier(terrain, 0.4), s = aireS(P) > 0 ? 1 : -1, cotesT = [];
    const case_ = (x, y) => { const a = Math.floor(x / pas), b = Math.floor(y / pas); return a >= 0 && b >= 0 && a < l && b < h ? b * l + a : -1; };
    for (const [a, b] of cotes(P)) {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 2) continue; const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], v = [-u[1] * s, u[0] * s], n = Math.max(1, Math.round(L / 0.25)), Q = []; // v : vers l'intérieur
      for (let k = 0; k < n; k++) {
        const x = a[0] + u[0] * (k + 0.5) * (L / n), y = a[1] + u[1] * (k + 0.5) * (L / n), at = (t) => case_(x + v[0] * t, y + v[1] * t); let t0 = null, hm = 0, bat = false;
        for (let t = -1.25; t <= 1.5; t += 0.25) { const i = at(t); if (i < 0) continue; if (plan[i] && t > -1 && t < 1) bat = true; if ((seul ? veg[i] : H[i] > 0.55) && !plan[i] && (t0 === null || Math.abs(t) < Math.abs(t0))) t0 = t; if (!plan[i]) hm = Math.max(hm, H[i]); }
        const q = { x, y, d: (k + 0.5) * (L / n), genre: bat ? "bat" : "rien" };
        if (t0 !== null && !bat) { let t1 = t0, t2 = t0; const plein = (t) => { const i = at(t); return i >= 0 && (seul ? veg[i] : H[i] > 0.55) && !plan[i]; }; while (t1 > -4 && plein(t1 - 0.25)) t1 -= 0.25; while (t2 < 5 && plein(t2 + 0.25)) t2 += 0.25; const V = [], T = []; for (let t = t1; t <= t2 + 0.01; t += 0.25) { const i = at(t); V.push(veg[i]); T.push(H[i]); } Object.assign(q, { t1: t1 - 0.125, t2: t2 + 0.125, e: t2 - t1 + 0.25, ht: mediane(T, 0.8), max: Math.max(...T), v: V.reduce((a, b) => a + b, 0) / V.length }); q.genre = q.e > (q.ht < 3.3 ? 4.6 : 3.2) || q.ht > 5 ? "arbre" : "bande"; }
        Q.push(q);
      }
      const ou = (q) => q.genre === "bande", C = { a, b, L, u, v, Q, garni: 0 }; cotesT.push(C);
      // Des suites de « bande », en sautant les petits trous et les arbres qui passent au-dessus.
      const pasQ = L / n, R = []; let c = null; Q.forEach((q, k) => { if (ou(q)) { if (c && k - c.fin <= (c.trouArbre ? 16 : 5)) { c.fin = k; c.I.push(k); } else { c = { deb: k, fin: k, I: [k] }; R.push(c); } c.trouArbre = false; } else if (c && q.genre === "arbre" && k - c.fin <= 16) c.trouArbre = true; });
      // Un grillage ne renvoie que quelques points au laser : on relie ses morceaux.
      for (let i = 1; i < R.length; i++) { const p = R[i - 1], q = R[i], sec = (z) => mediane(z.I.map((k) => Q[k].e)) < 0.8 && mediane(z.I.map((k) => Q[k].ht)) < 2.6; if ((q.deb - p.fin) * pasQ < 6 && sec(p) && sec(q) && Q.slice(p.fin + 1, q.deb).every((z) => z.genre === "rien")) { p.fin = q.fin; p.I.push(...q.I); R.splice(i--, 1); } }
      for (const r of R) {
        const lg = (r.fin - r.deb + 1) * pasQ, I = r.I.map((k) => Q[k]), part = (I.length * pasQ) / lg; if (lg < 3 || part < 0.22) continue;
        const e = mediane(I.map((q) => q.e)), ht = mediane(I.map((q) => q.ht)), vv = mediane(I.map((q) => q.v)), mil = mediane(I.map((q) => (q.t1 + q.t2) / 2)), vert = vv > 0.5, m = ((r.deb + r.fin + 1) / 2) * pasQ, vivante = vert && part > 0.55 && (e >= 0.6 || ht > 1.1);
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
    const { H, l, h, pas, N, C, veg, fin } = G, M = new Uint8Array(N), out = []; for (let i = 0; i < N; i++) M[i] = (!fin || H[i] > 0.6) && H[i] < 4.2 && !plan[i] && !occupe[i] && veg[i] ? 1 : 0; const gros = ouvrirM(M, l, h, C(1.35)), mince = M.map((v, i) => (v && !gros[i] ? 1 : 0));
    for (const c of morceaux(mince, l, h, true).L) {
      if (c.length * pas * pas < 2.4) continue; let x = 0, y = 0; for (const i of c) { x += G.X(i); y += G.Yy(i); } x /= c.length; y /= c.length; let a = 0, b = 0, d = 0; for (const i of c) { const u = G.X(i) - x, v = G.Yy(i) - y; a += u * u; b += v * v; d += u * v; } const t = 0.5 * Math.atan2(2 * d, a - b), U = c.map((i) => (G.X(i) - x) * Math.cos(t) + (G.Yy(i) - y) * Math.sin(t)), V = c.map((i) => -(G.X(i) - x) * Math.sin(t) + (G.Yy(i) - y) * Math.cos(t)), u1 = Math.min(...U), u2 = Math.max(...U), L = u2 - u1 + pas, W = (c.length * pas * pas) / L, e = mediane(V.map(Math.abs), 0.95) * 2;
      if (L < 4 || W < 0.35 || L / Math.max(W, 0.6) < 3 || e > Math.max(1.5, W * 2)) continue; const m = (u1 + u2) / 2; if (!dans(G.terrain, x, y)) continue;
      // Le bord bas d'un arbre n'est pas une haie : autour d'une vraie haie, rien ne monte plus haut qu'elle ; et elle est à peu près de niveau.
      const hh = mediane(c.map((i) => H[i])), k = Math.round(C(0.9)); if (fin && (c.filter((i) => [k, -k, k * l, -k * l].some((v) => G.veg[i + v] && H[i + v] > hh + 1.3)).length > c.length * 0.2 || mediane(c.map((i) => H[i]), 0.9) - mediane(c.map((i) => H[i]), 0.1) > Math.max(1.1, hh * 0.7))) continue; for (const i of c) occupe[i] = 1; out.push({ type: "haie", x: x + m * Math.cos(t), y: y + m * Math.sin(t), l: L, w: Math.max(0.6, Math.min(2.5, W)), rot: t, haut: mediane(c.map((i) => H[i]), 0.8), sur: 0.8 });
    } return out;
  }

  /* ---------- Les arbres ----------
     Chaque case monte vers le sommet le plus proche ; deux sommets que presque rien ne sépare sont le même arbre. */
  function arbres(G, plan, occupe) {
    const { H, l, h, pas, N, C, veg, fin, ia, recent, avant, vi } = G, M = new Uint8Array(N), pl = gonfler(plan, l, h, C(0.3)); for (let i = 0; i < N; i++) M[i] = (H[i] > 1 || (!fin && ia)) && veg[i] && !pl[i] && !occupe[i] ? 1 : 0;
    const V = ouvrirM(M, l, h, C(0.3)), F = flou(H, l, h, 0.55 / pas), R = Math.max(1, Math.round(0.75 / pas)), vers = new Int32Array(N).fill(-1), D = []; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= R * R && (i || j)) D.push([i, j]);
    for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) { const i = y * l + x; if (!V[i]) continue; let m = F[i], q = i; for (const [a, b] of D) { const X = x + a, Z = y + b; if (X < 0 || Z < 0 || X >= l || Z >= h) continue; const k = Z * l + X; if (V[k] && F[k] > m) { m = F[k]; q = k; } } vers[i] = q; }
    const racine = (i) => { let r = i; while (vers[r] !== r) r = vers[r]; while (vers[i] !== r) { const n = vers[i]; vers[i] = r; i = n; } return r; }, pere = new Map(), chef = (a) => { while (pere.get(a) !== a) a = pere.get(a); return a; };
    for (let i = 0; i < N; i++) if (vers[i] >= 0) { const r = racine(i); if (!pere.has(r)) pere.set(r, r); } const cols = new Map();
    for (let i = 0; i < N; i++) if (vers[i] >= 0) for (const d of [1, l]) { const j = i + d; if (j >= N || vers[j] < 0 || (d === 1 && j % l === 0)) continue; const a = racine(i), b = racine(j); if (a === b) continue; const k = a < b ? a * N + b : b * N + a, s = Math.min(F[i], F[j]); if (!(cols.get(k) >= s)) cols.set(k, s); }
    for (const [k, s] of [...cols].sort((a, b) => b[1] - a[1])) { const a = chef(Math.floor(k / N)), b = chef(k % N); if (a === b) continue; const bas = Math.min(F[a], F[b]); if (bas - s < (fin ? Math.max(0.4, bas * 0.085) : Math.max(1.2, bas * 0.25))) { if (F[a] >= F[b]) pere.set(b, a); else pere.set(a, b); } }
    const T = new Map(); for (let i = 0; i < N; i++) if (vers[i] >= 0) { const r = chef(racine(i)); (T.get(r) || T.set(r, []).get(r)).push(i); } const out = [];
    const trop = (c, z) => { // coupe en deux, dans la longueur, tant que ça ne ressemble pas à une couronne
      const S = c.length * pas * pas, d = 2 * Math.sqrt(S / Math.PI); if (z > 4 || S < 9) return [c]; let x = 0, y = 0, a = 0, b = 0, e = 0, top = 0; for (const i of c) { x += i % l; y += Math.floor(i / l); top = Math.max(top, H[i]); } x /= c.length; y /= c.length; for (const i of c) { const u = (i % l) - x, v = Math.floor(i / l) - y; a += u * u; b += v * v; e += u * v; }
      const t = 0.5 * Math.atan2(2 * e, a - b), m = (a + b) / 2, q = Math.hypot((a - b) / 2, e), k = Math.sqrt((m + q) / Math.max(1, m - q)); if (k < 1.55 && !(d > 6 && d > top * 1.25 && fin) && d < 15) return [c];
      const A = [], B = []; for (const i of c) ((i % l) - x) * Math.cos(t) + (Math.floor(i / l) - y) * Math.sin(t) > 0 ? A.push(i) : B.push(i); return [...trop(A, z + 1), ...trop(B, z + 1)];
    };
    for (const c of [...T.values()].flatMap((c) => trop(c, 0))) {
      const r = c.reduce((a, b) => (H[b] > H[a] ? b : a)), S = c.length * pas * pas; if (S < 0.8) continue; let x = 0, y = 0, chez = 0, carte = 0, sapin = 0, vert = 0; for (const i of c) { chez += G.interieur[i]; x += G.X(i); y += G.Yy(i); if (HAUTE.has(recent?.[i]) || HAUTE.has(avant?.[i])) carte++; if (vi[i] > 0.05) vert++; if (ia && ia[i] === SOL.CONIFERE) sapin++; } x /= c.length; y /= c.length; if (!dans(G.terrain, x, y) && chez / c.length < 0.4) continue;
      const d = 2 * Math.sqrt(S / Math.PI), haut = H[r]; if (ia && d < 1.1) continue; if (ia && fin && d > 4.5 && carte < c.length * 0.15 && vert < c.length * 0.5) continue; /* le laser l'a vu, la photo ne le montre plus : coupé depuis */
      out.push({ type: haut > 2.6 || d > 3 ? "arbre" : "arbuste", aspect: sapin > c.length * 0.5 ? "sapin" : undefined, x, y, d: Math.max(0.6, d), haut: haut > 0.5 ? haut : undefined, sur: 0.9 });
    } return out.sort((a, b) => b.d - a.d).slice(0, 70);
  }

  /* ---------- Piscines, allées, terrasses ---------- */
  /* ---------- Piscines et mares ----------
     La carte dit où est l'eau ; la photo donne son bord. Sans la carte, la couleur seule. */
  function eaux(G, plan) {
    const { l, h, pas, N, C, H, Y, S, T, irc, interieur, terrain, ia, recent, avant, rgb } = G, out = [], bassins = new Uint8Array(N), libre = (i) => interieur[i] && !plan[i], bleu = new Uint8Array(N);
    for (let i = 0; i < N; i++) if (H[i] < 1.7 && libre(i) && Y[i] > 60 && T[i] > 150 && T[i] < 225 && S[i] > 0.12 && (irc ? irc[i * 4 + 2] * 0.5 > irc[i * 4] || (S[i] > 0.17 && Y[i] > 115 && irc[i * 4 + 2] * 0.72 > irc[i * 4]) : S[i] > 0.24)) bleu[i] = 1; // l'eau avale l'infrarouge
    const net = fermerM(ouvrirM(bleu, l, h, C(0.4)), l, h, C(0.6)), dit = new Uint8Array(N); for (let i = 0; i < N; i++) dit[i] = (recent?.[i] === SOL.PISCINE || avant?.[i] === SOL.PISCINE) && libre(i) ? 1 : 0;
    const poser = (c, sur) => {
      const A = c.length * pas * pas; if (A < 5 || A > 200) return; const P = rectangleAu(c, G); if (!P) return; const cx = (P[0][0] + P[2][0]) / 2, cy = (P[0][1] + P[2][1]) / 2; if (auBord(terrain, cx, cy) < 1.5) return; for (const i of c) bassins[i] = 1;
      const a = aire(P), k = A / a, L = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), W = Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]); out.push({ type: "mare", aspect: "piscine", P, S: A, rond: k < 0.86 && Math.abs(L / W - 1) < 0.22, sur });
    };
    for (const c0 of morceaux(dit, l, h, true).L) {
      if (c0.length * pas * pas < 4) continue; const M = new Uint8Array(N); for (const i of c0) M[i] = 1; const pres = distances(M, l, h).d, coeur = c0.filter((i) => Y[i] > 40), m = [0, 1, 2].map((k) => mediane(coeur.map((i) => rgb[i * 4 + k]))), V = new Uint8Array(N); let n = 0;
      // Les cases d'à côté de la même couleur que le cœur du bassin : le vrai bord.
      if (coeur.length > 8) for (let i = 0; i < N; i++) if (pres[i] <= C(1.3) && libre(i)) { const s0 = m[0] + m[1] + m[2], s1 = rgb[i * 4] + rgb[i * 4 + 1] + rgb[i * 4 + 2] + 1; let e = 0; for (let k = 0; k < 3; k++) e += Math.abs(rgb[i * 4 + k] / s1 - m[k] / s0); if ((e < 0.075 && Math.abs(Math.log(s1 / s0)) < 0.6) || net[i]) { V[i] = 1; n++; } }
      if (!(c0.every((i) => recent?.[i] === SOL.PISCINE) && c0.some((i) => avant?.[i] === SOL.PISCINE)) && !(mediane(coeur.map((i) => S[i])) > 0.1 && mediane(coeur.map((i) => T[i])) > 140 && mediane(coeur.map((i) => T[i])) < 235)) continue; // une seule des deux cartes, et ce n'est pas bleu
      const gros = morceaux(boucher(fermerM(ouvrirM(V, l, h, C(0.4)), l, h, C(0.6)), l, h, C(1) * C(1) * 6), l, h).L.sort((a, b) => b.length - a.length)[0], ok = gros && n && gros.length > c0.length * 0.5 && gros.length < c0.length * 1.9; poser(ok ? gros : c0, 0.95);
    }
    for (const c of morceaux(net, l, h).L) { if (c.some((i) => bassins[i])) continue; const s = mediane(c.map((i) => S[i])), y = mediane(c.map((i) => Y[i])), A = c.length * pas * pas; if (s < (ia ? 0.24 : 0.145) || y < 120 || A > 160 || (ia && c.filter((i) => ia[i] === SOL.BATI || HAUTE.has(ia[i])).length > c.length * 0.5)) continue; poser(c, 0.7); }
    if (ia) for (const c of morceaux(ia.map((v, i) => (v === SOL.EAU && libre(i) && !bassins[i] ? 1 : 0)), l, h).L) { if (c.length * pas * pas < 6) continue; const P = reduire(contour(c, l, h, pas), 12, 0.35); if (!P) continue; for (const i of c) bassins[i] = 1; out.push({ type: "mare", aspect: "mare", P, S: aire(P), sur: 0.8 }); }
    return { out, bassins };
  }
  // Le rectangle qui colle le mieux à un morceau : même surface, même milieu, l'angle qui le recouvre le plus.
  function rectangleAu(c, G) {
    const p = G.pas, X = c.map((i) => G.X(i)), Y = c.map((i) => G.Yy(i)); let m = null;
    for (let a = 0; a < 90; a += 2) { const t = (a * Math.PI) / 180, C0 = Math.cos(t), S0 = Math.sin(t), U = X.map((x, i) => x * C0 + Y[i] * S0), V = X.map((x, i) => -x * S0 + Y[i] * C0), u1 = mediane(U, 0.03) - p / 2, u2 = mediane(U, 0.97) + p / 2, v1 = mediane(V, 0.03) - p / 2, v2 = mediane(V, 0.97) + p / 2; let n = 0; for (let i = 0; i < U.length; i++) if (U[i] > u1 && U[i] < u2 && V[i] > v1 && V[i] < v2) n++; const S = (u2 - u1) * (v2 - v1), k = (n * p * p) / (S + c.length * p * p - n * p * p); if (!m || k > m.k) m = { k, t, L: u2 - u1, W: v2 - v1, u: (u1 + u2) / 2, v: (v1 + v2) / 2 }; }
    if (m.k < 0.5 || Math.min(m.L, m.W) < 1.4) return null; return rectangle(m.u * Math.cos(m.t) - m.v * Math.sin(m.t), m.u * Math.sin(m.t) + m.v * Math.cos(m.t), m.L, m.W, m.t);
  }
  /* ---------- Le sol en dur ----------
     La carte dit à peu près où il est, avec un bord grossier. On s'en sert pour apprendre, sur cette photo, à quoi ressemblent ici le dur et l'herbe ;
     puis chaque case est jugée sur sa couleur, avec la carte pour avis. Renvoie une note par case : au-dessus de 0, c'est du dur. */
  function duretes(G, plan, bas) {
    const { l, h, N, C, Y, S, T, vi, rgb, ia, etalon } = G, photo = new Float32Array(N), note = new Float32Array(N), seuil = etalon * 0.62, V0 = []; for (let i = 0; i < N; i += 3) if (bas(i) && vi[i] > 0.02 && Y[i] > 40) V0.push(Y[i]); const net = Math.max(136, (V0.length > 60 ? mediane(V0) : 95) + 42);
    // Sans rien apprendre : le dur renvoie l'infrarouge comme la rue ; les allées étroites et les graviers sont bien plus clairs que la pelouse, et peu colorés.
    const simple = (i) => (vi[i] < seuil + (Math.min(-0.07, seuil + 0.14) - seuil) * Math.max(0, Math.min(1, (Y[i] - 135) / 45)) * (S[i] < 0.2 ? 1 : 0) && !(T[i] > 12 && T[i] < 45 && S[i] > 0.3)) || (Y[i] > net && S[i] < 0.24 && vi[i] < (Y[i] > net + 22 ? 0.03 : -0.02));
    if (!ia) { for (let i = 0; i < N; i++) note[i] = !bas(i) ? -1 : Y[i] < 72 ? (vi[i] < 0 ? 0 : -1) : simple(i) ? 1 : -1; return { note, photo }; }
    const dur = m8(ia.map((v) => (EN_DUR.has(v) ? 1 : 0))), dD = distances(dur, l, h).d, dV = distances(non(dur), l, h).d, J = 5, trait = (i) => { const r = rgb[i * 4] + 8, g = rgb[i * 4 + 1] + 8, b = rgb[i * 4 + 2] + 8; return [vi[i] * 6, Math.log(r / g) * 8, Math.log(b / g) * 8, Math.log(Y[i] + 8) * 1.5, S[i] * 3]; };
    // Deux fois : au soleil et à l'ombre, les couleurs n'ont rien à voir.
    for (const ombre of [false, true]) {
      const A = [], B = [], ici = (i) => Y[i] < 72 === ombre; for (let i = 0; i < N; i++) if (!plan[i] && ici(i) && bas(i, true)) { if (dV[i] > C(0.6)) A.push(i); else if (dD[i] > C(0.6) && (ia[i] === SOL.HERBE || ia[i] === SOL.CULTURE)) B.push(i); }
      let juge = null; const moyenne = (L) => { const m = Array(J).fill(0); for (const i of L) trait(i).forEach((v, k) => { m[k] += v / L.length; }); return m; };
      if (Math.min(A.length, B.length) > C(1) * C(1) * 6) { let a = A, b = B; for (let tour = 0; tour < 3; tour++) {
        const ma = moyenne(a), mb = moyenne(b), W = Array.from({ length: J }, (_, k) => Array.from({ length: J }, (__, q) => (k === q ? 0.06 : 0))); for (const [L, m] of [[a, ma], [b, mb]]) for (const i of L) { const t = trait(i); for (let k = 0; k < J; k++) for (let q = 0; q < J; q++) W[k][q] += ((t[k] - m[k]) * (t[q] - m[q])) / L.length / 2; }
        const w = resoudre(W, ma.map((v, k) => v - mb[k])), c = w.reduce((s, v, k) => s + (v * (ma[k] + mb[k])) / 2, 0); juge = (i) => trait(i).reduce((s, v, k) => s + v * w[k], 0) - c; const a2 = A.filter((i) => juge(i) > -1), b2 = B.filter((i) => juge(i) < 1); if (a2.length < A.length * 0.3 || b2.length < B.length * 0.3) break; a = a2; b = b2; // ce que la carte a mal classé ne sert pas de leçon
      } }
      for (let i = 0; i < N; i++) if (ici(i)) { const loin = Math.min(1, (dur[i] ? dV[i] : dD[i]) / C(1.2)), avis = (dur[i] ? 1 : -1) * 2.4 * loin, vu = juge ? Math.max(-3.4, Math.min(3.4, juge(i))) : simple(i) ? 1.2 : -1.2; photo[i] = ombre || !bas(i) ? -1 : vu; note[i] = avis + vu * (ombre ? 0.45 : 1); }
    }
    const F = flou(note, l, h, C(0.4)); for (let i = 0; i < N; i++) note[i] = !bas(i) ? -1 : F[i] * 0.7 + note[i] * 0.3; return { note, photo };
  }
  function resoudre(M, b) { // petit système, pivot de Gauss
    const n = b.length, A = M.map((r, i) => [...r, b[i]]); for (let k = 0; k < n; k++) { let p = k; for (let i = k + 1; i < n; i++) if (Math.abs(A[i][k]) > Math.abs(A[p][k])) p = i; [A[k], A[p]] = [A[p], A[k]]; for (let i = 0; i < n; i++) if (i !== k) { const f = A[i][k] / A[k][k]; for (let j = k; j <= n; j++) A[i][j] -= f * A[k][j]; } } return A.map((r, i) => r[n] / r[i]);
  }
  function sols(G, plan, L = []) {
    const { H, l, h, pas, N, C, vi, Y, S, interieur, terrain, ia, veg, fin } = G, { out, bassins } = eaux(G, plan), ba = gonfler(bassins, l, h, C(0.3));
    // Au sol : ce qui n'est ni toit ni feuillage. Une voiture ou une table sur du dur ne le cache pas.
    const bas = (i, partout) => (partout || interieur[i]) && !plan[i] && (ia ? !veg[i] && (!fin || H[i] < 0.6 || (EN_DUR.has(ia[i]) && H[i] < 2.6)) : H[i] < 0.6), { note, photo } = duretes(G, plan, bas), M = new Uint8Array(N); for (let i = 0; i < N; i++) M[i] = (note[i] > 0 && !ba[i]) || ba[i] ? 1 : 0; // la terrasse fait le tour de la piscine : une seule forme, la piscine par-dessus
    const sur = m8(M); if (!ia) { const d = distances(ouvrirM(M, l, h, C(0.5)), l, h).d; for (let i = 0; i < N; i++) if (bas(i) && !ba[i] && Y[i] < 72 && vi[i] < 0 && d[i] < C(2.2)) M[i] = 1; } // à l'ombre on ne sait pas : on prolonge ce qui est au soleil juste à côté
    let F = boucher(fermerM(ouvrirM(M, l, h, C(ia ? 0.35 : 0.45)), l, h, C(0.7)), l, h, C(1) * C(1) * 8); const net = m8(F), murs = distances(plan, l, h).d; { const d = distances(F, l, h).d; F = F.map((v, i) => v || (plan[i] && d[i] < C(0.7) && interieur[i] ? 1 : 0)); } // on glisse sous le bord du toit : pas de jour entre le mur et la terrasse
    for (let i = 0; i < N; i++) if (!interieur[i]) F[i] = 0;
    const poser = (c, P) => {
      const vrai = c.filter((i) => net[i]), A = vrai.length * pas * pas; if (A < (ia ? 3 : 6) || vrai.filter((i) => !ba[i]).length * pas * pas < 2.5) return; const moy = (f) => vrai.reduce((s, i) => s + f(i), 0) / vrai.length, y = moy((i) => Y[i]), s = moy((i) => S[i]), r = moy((i) => G.rgb[i * 4]), b = moy((i) => G.rgb[i * 4 + 2]), colle = vrai.filter((i) => murs[i] < C(1)).length * pas, bord = vrai.filter((i) => auBord(terrain, G.X(i), G.Yy(i)) < 0.6 && (!G.routes.length || versRue(G, G.X(i), G.Yy(i)) < 9)).length * pas, terre = ia ? vrai.filter((i) => ia[i] === SOL.PERMEABLE).length / vrai.length : 0;
      if (!ia && (vrai.filter((i) => sur[i]).length < vrai.length * 0.45 || (colle < 0.5 && bord < 0.5 && y < 160))) return; if (ia && moy((i) => (EN_DUR.has(ia[i]) || ba[i] ? 1 : 0)) < 0.25 && (A < 10 || moy((i) => note[i]) < 0.9)) return; // au milieu de rien : sans doute de la terre
      if (A < 6 && !((colle > 1.2 || bord > 0.8) && moy((i) => note[i]) > 0.7)) return; // une petite dalle ne compte que bien nette, contre la maison ou l'entrée
      const autour = A < 200 && vrai.some((i) => ba[i]), etroit = (4 * A) / (cotes(P).reduce((t, [a, q]) => t + Math.hypot(q[0] - a[0], q[1] - a[1]), 0) || 1) < 1.9, cour = !autour && (bord > 3 || A > 110 || colle < 2 || etroit); out.push({ type: cour ? "allee" : "terrasse", P, S: A, cour, sur: 0.7, aspect: terre > 0.6 ? "gravier" : y > 165 && s < 0.16 ? "beton" : r > b * 1.25 && s > 0.2 ? "pave" : s < 0.12 && y < 135 ? "beton" : cour ? "gravier" : "dalles", bord });
    };
    /* Une forme qui se dessine bien d'un seul trait reste entière. Sinon (un fer à cheval, une cour autour d'une pelouse), on la coupe là où il y a un trou, ou en travers de sa longueur. */
    const tracer = (c, z) => {
      if (c.length * pas * pas < 3) return; const P = reduire(contour(c, l, h, pas), 14, 0.3), Mc = new Uint8Array(N); for (const i of c) Mc[i] = 1; if (P) { const Q = remplir([P], l, h, pas); let i1 = 0, u = 0; for (let i = 0; i < N; i++) if (!plan[i] && (Q[i] || Mc[i])) { u++; if (Q[i] && Mc[i]) i1++; } if (z > 3 || i1 / Math.max(1, u) > (z ? 0.84 : 0.87) || c.length * pas * pas < 14) return poser(c, P); } else if (z > 3) return;
      const trou = morceaux(non(Mc), l, h).L.filter((t) => t.every((i) => i % l && i % l < l - 1 && i >= l && i < l * (h - 1)) && t.filter((i) => !plan[i]).length * pas * pas > 3).sort((a, b) => b.length - a.length)[0], m = (L, f) => L.reduce((s, i) => s + f(i), 0) / L.length, cx = m(trou || c, (i) => i % l), cy = m(trou || c, (i) => Math.floor(i / l)), gx = m(c, (i) => i % l), gy = m(c, (i) => Math.floor(i / l)); let a = 0, b = 0, d = 0; for (const i of c) { const u = (i % l) - gx, v = Math.floor(i / l) - gy; a += u * u; b += v * v; d += u * v; } const t = 0.5 * Math.atan2(2 * d, a - b);
      for (const cote of [1, -1]) { const X = new Uint8Array(N); let n = 0; for (const i of c) if ((((i % l) - cx) * Math.cos(t) + (Math.floor(i / l) - cy) * Math.sin(t)) * cote > (cote > 0 ? 0 : -1e-9)) { X[i] = 1; n++; } if (n) for (const q of morceaux(X, l, h).L) tracer(q, z + 1); }
    };
    for (const c of morceaux(F, l, h).L) tracer(c, 0);
    // Les sentiers du jardin, trop étroits pour la carte : une bande bien nette sur la photo, longue et droite.
    if (ia) { const pris = gonfler(remplir(out.map((z) => z.P), l, h, pas), l, h, C(0.3)), X = new Uint8Array(N); for (let i = 0; i < N; i++) X[i] = photo[i] > 0.9 && !pris[i] && !ba[i] && !plan[i] && ia[i] !== SOL.LABOUR && ia[i] !== SOL.NU ? 1 : 0;
      for (const c of morceaux(fermerM(X, l, h, C(0.6)), l, h, true).L) { const A = c.length * pas * pas; if (A < 2.5) continue; let x = 0, y = 0, a = 0, b = 0, d = 0; for (const i of c) { x += G.X(i) / c.length; y += G.Yy(i) / c.length; } for (const i of c) { const u = G.X(i) - x, v = G.Yy(i) - y; a += u * u; b += v * v; d += u * v; } const t = 0.5 * Math.atan2(2 * d, a - b), U = c.map((i) => (G.X(i) - x) * Math.cos(t) + (G.Yy(i) - y) * Math.sin(t)), V = c.map((i) => -(G.X(i) - x) * Math.sin(t) + (G.Yy(i) - y) * Math.cos(t)), u1 = Math.min(...U), u2 = Math.max(...U), L = u2 - u1 + pas, W = A / L, e = mediane(V.map(Math.abs), 0.92) * 2;
        if (L < 5 || L / W < 4.5 || W < 0.4 || W > 1.8 || e > W * 1.6 + 0.3 || c.filter((i) => murs[i] < C(1.1) || auBord(terrain, G.X(i), G.Yy(i)) < 0.7).length > c.length * 0.4) continue; const m = (u1 + u2) / 2, P = rectangle(x + m * Math.cos(t), y + m * Math.sin(t), L, Math.max(0.6, W), t); out.push({ type: "allee", P, S: A, cour: true, sur: 0.5, aspect: "dalles", bord: 0, sentier: true }); } }
    const ok = relier(G, plan, L, out, bassins, note, photo); out.length = 0; out.push(...ok);
    // Une seule matière pour toutes les allées : celle qui couvre le plus.
    const m = {}; for (const z of out) if (z.type === "allee" && !z.sentier) m[z.aspect] = (m[z.aspect] || 0) + z.S; const a = Object.keys(m).sort((p, q) => m[q] - m[p])[0]; for (const z of out) if (z.type === "allee" && !z.sentier) z.aspect = a;
    return { out, mineral: net, bassins, note };
  }
  /* ---------- La logique d'un jardin (demande de l'utilisateur, 2026-12-29) ----------
     Une terrasse touche la maison (ou la piscine) ; une allée va d'un endroit à un autre : la rue, la maison, un abri. On recolle ce qui s'arrête juste avant,
     on ajoute l'allée que la photo montre entre deux endroits, et on laisse de côté les taches qui ne mènent nulle part. */
  function relier(G, plan, L, out, bassins, note, photo) {
    const { l, h, pas, N, C, veg, H, interieur, terrain, ia, Y } = G, bats = L.filter((b) => b.P && ["maison", "cabanon", "serre"].includes(b.type)), maisons = bats.filter((b) => b.type === "maison"), abris = bats.filter((b) => b.type !== "maison"); if (!maisons.length) return out;
    const Mm = remplir(maisons.map((b) => b.P), l, h, pas), dM = distances(Mm, l, h), cadre = (I) => I.reduce((m, i) => (dM.d[i] < m ? dM.d[i] : m), 1e9) * pas, casesDe = (P) => { const M = remplir([P], l, h, pas), I = []; for (let i = 0; i < N; i++) if (M[i]) I.push(i); return I; };
    const rue = new Uint8Array(N); for (let i = 0; i < N; i++) { if (!interieur[i] || plan[i]) continue; const x = i % l, y = Math.floor(i / l); if (x > 1 && y > 1 && x < l - 2 && y < h - 2 && interieur[i - 2] && interieur[i + 2] && interieur[i - 2 * l] && interieur[i + 2 * l]) continue; if (!G.routes.length || versRue(G, G.X(i), G.Yy(i)) < 6) rue[i] = 1; }
    const dR = distances(rue, l, h).d, dE = distances(bassins, l, h).d, dA = abris.map((b) => distances(remplir([b.P], l, h, pas), l, h).d);
    const redessine = (z, plus) => { const M = new Uint8Array(N); for (const i of z.I) M[i] = 1; for (const i of plus) M[i] = 1; const F = fermerM(M, l, h, C(0.4)), c = morceaux(F, l, h).L.sort((a, b) => b.length - a.length)[0], P = c && reduire(contour(c, l, h, pas), 14, 0.25); if (!P) return false; z.P = P; z.I = c; z.S = c.filter((i) => !plan[i]).length * pas * pas; return true; };
    let T = out.map((z) => ({ ...z, I: casesDe(z.P) }));
    // De la terrasse au mur : on comble l'espace, sur toute sa longueur.
    const coller = (z, max) => { const e = cadre(z.I); if (e <= 0.3) return true; if (e > max) return false; const M = new Uint8Array(N); for (const i of z.I) M[i] = 1; const d = distances(M, l, h).d, plus = []; for (let i = 0; i < N; i++) if (interieur[i] && !bassins[i] && d[i] + dM.d[i] <= C(e + 0.35)) plus.push(i); return redessine(z, plus); };
    for (const z of T) { z.eau = z.I.some((i) => dE[i] < C(0.8)); if (z.type === "terrasse") coller(z, 2.5); }
    // Ce que touche chaque ensemble de sols qui se suivent.
    const ensembles = () => {
      const M = new Uint8Array(N); for (const z of T) for (const i of z.I) M[i] = 1; const m = morceaux(m8(gonfler(M, l, h, C(0.5))), l, h, true), E = m.L.map(() => ({ T: [], S: 0, I: [] })); for (const z of T) { const e = E[m.etiq[z.I[z.I.length >> 1]] - 1]; if (!e) continue; e.T.push(z); e.S += z.S; for (const i of z.I) e.I.push(i); }
      return E.filter((e) => e.T.length).map((e) => ({ ...e, maison: cadre(e.I) < 0.9, rue: e.I.filter((i) => dR[i] < C(0.7)).length * pas * pas > 0.5, eau: e.T.some((z) => z.eau), abris: dA.flatMap((d, k) => (e.I.some((i) => d[i] < C(1)) ? [k] : [])) }));
    };
    let E = ensembles(); const garde = new Set();
    for (const e of E) {
      const z = e.T.reduce((a, b) => (b.S > a.S ? b : a)), bouts = e.maison + e.rue + e.eau + e.abris.length;
      // Un sentier qui longe tout sans rien toucher, une petite tache dans l'herbe : une ombre, une voiture, de la terre.
      if (!bouts && e.S < 30 && cadre(e.I) > 1.3) continue;
      if (!e.maison && !e.eau && !coller(z, e.rue && e.S > 6 ? 4.5 : z.sentier ? 1.5 : 2.2) && !(bouts > 1 || (e.S > 14 && bouts) || e.S >= 30)) continue;
      for (const y of e.T) garde.add(y);
    }
    T = T.filter((z) => garde.has(z)); E = ensembles();
    // Contre la maison et sans mener à la rue : c'est une terrasse. Un passage étroit le long du mur reste une allée.
    for (const e of E) if (e.maison && !e.rue) for (const z of e.T) if (z.type === "allee" && !z.sentier && z.S <= 70 && cadre(z.I) < 0.9 && (16 * z.S) / cotes(z.P).reduce((t, [a, b]) => t + Math.hypot(b[0] - a[0], b[1] - a[1]), 0) ** 2 > 0.42) { z.type = "terrasse"; z.cour = false; if (z.aspect === "gravier" && ia) z.aspect = "dalles"; }
    /* Les allées que la photo montre entre deux endroits, trop étroites pour la carte : le chemin le plus facile, gardé s'il se voit vraiment tout du long. */
    const sol = new Uint8Array(N), clair = new Uint8Array(N); for (const z of T) for (const i of z.I) sol[i] = 1; const pres = flou(Y, l, h, C(0.3)), loin = flou(Y, l, h, C(1.6)); for (let i = 0; i < N; i++) if (note[i] > 0 || (pres[i] > loin[i] + 9 && Y[i] > 95 && (!ia || photo[i] > -2.2))) clair[i] = 1; // une bande plus claire que ce qui l'entoure
    const cout = (i) => (!interieur[i] || (plan[i] && !sol[i]) || bassins[i] ? Infinity : sol[i] ? 0.12 : veg[i] || H[i] > 1 ? 5 : clair[i] ? 0.3 : 2.4);
    const chemin = (depart, but) => { // au plus court (Dijkstra), 8 voisins
      const D = new Float64Array(N).fill(1e9), de = new Int32Array(N).fill(-1), Q = [], monte = (k) => { while (k) { const p = (k - 1) >> 1; if (Q[p][0] <= Q[k][0]) break; [Q[p], Q[k]] = [Q[k], Q[p]]; k = p; } }, tire = () => { const r = Q[0], f = Q.pop(); if (Q.length) { Q[0] = f; let k = 0; for (;;) { let m = k; for (const c of [2 * k + 1, 2 * k + 2]) if (c < Q.length && Q[c][0] < Q[m][0]) m = c; if (m === k) break; [Q[m], Q[k]] = [Q[k], Q[m]]; k = m; } } return r; };
      for (const i of depart) { D[i] = 0; Q.push([0, i]); } while (Q.length) { const [d, i] = tire(); if (d > D[i]) continue; if (but(i)) { const R = []; for (let k = i; k >= 0; k = de[k]) R.push(k); return R.reverse(); } if (d > C(70)) return null; const x = i % l; for (const v of [1, -1, l, -l, l + 1, l - 1, 1 - l, -l - 1]) { const j = i + v; if (j < 0 || j >= N || Math.abs((j % l) - x) > 1) continue; const c = cout(j); if (c === Infinity) continue; const e = d + c * (v === 1 || v === -1 || v === l || v === -l ? 1 : 1.414); if (e < D[j]) { D[j] = e; de[j] = i; monte(Q.push([e, j]) - 1); } } } return null;
    };
    function regulier(z) {
      const M = new Uint8Array(N); for (const i of z.I) M[i] = 1; const x = z.I.reduce((t, i) => t + G.X(i), 0) / z.I.length, y = z.I.reduce((t, i) => t + G.Yy(i), 0) / z.I.length, b = maisons.reduce((a, m) => (auBord(m.P, x, y) < auBord(a.P, x, y) ? m : a)), lon = ([p, q]) => Math.hypot(q[0] - p[0], q[1] - p[1]), cap = ([p, q]) => Math.atan2(q[1] - p[1], q[0] - p[0]), mur = cotes(b.P).reduce((p, q) => (lon(q) > lon(p) ? q : p)), ecart = (a, c) => { const d = (((a - c) % Math.PI) + Math.PI) % Math.PI; return Math.min(d, Math.PI - d); };
      const lisse = morceaux(ouvrirM(fermerM(M, l, h, C(0.9)), l, h, C(0.6)), l, h).L.sort((a, c) => c.length - a.length)[0]; if (!lisse || lisse.length < z.I.length * 0.75) return null;
      for (const [tol, large] of [[0.75, 0.42], [0.5, 0.3], [0.35, 0.18]]) {
        const P0 = reduire(contour(lisse, l, h, pas), 14, tol); if (!P0) continue; const sens = [cap(mur), cap(mur) + Math.PI / 2, ...cotes(terrain).filter((c) => lon(c) > 5 && auBord([c[0], c[1]], x, y) < 25).map(cap)];
        const bords = cotes(P0).map((c) => ({ c, L: lon(c), m: [(c[0][0] + c[1][0]) / 2, (c[0][1] + c[1][1]) / 2] })); for (const e of [...bords].sort((a, c) => c.L - a.L)) { const a = cap(e.c); let v = sens.reduce((p, q) => (ecart(q, a) < ecart(p, a) ? q : p)); if (ecart(v, a) > (e.L < 1.5 ? large * 1.7 : e.L > 7 ? large * 0.6 : large)) { v = a; sens.push(a); } e.t = v; }
        // Deux bords de même sens à la suite : un seul s'ils sont presque alignés, sinon un angle droit entre les deux.
        let D = bords.filter((e) => e.L > 0.5 || bords.length < 5), change = true; while (change && D.length > 3) { change = false; for (let k = 0; k < D.length; k++) { const p = D[k], q = D[(k + 1) % D.length]; if (ecart(p.t, q.t) > 0.05) continue; const n = [-Math.sin(p.t), Math.cos(p.t)], e = Math.abs((q.m[0] - p.m[0]) * n[0] + (q.m[1] - p.m[1]) * n[1]); if (e > 1.2) continue; const L = p.L + q.L; D[k] = { ...(p.L > q.L ? p : q), L, m: [(p.m[0] * p.L + q.m[0] * q.L) / L, (p.m[1] * p.L + q.m[1] * q.L) / L], c: [p.c[0], q.c[1]] }; D.splice((k + 1) % D.length, 1); change = true; break; } }
        if (D.length < 3) continue; const P = []; D.forEach((p, k) => { const q = D[(k + 1) % D.length], u = [Math.cos(p.t), Math.sin(p.t)], v = [Math.cos(q.t), Math.sin(q.t)], d = u[0] * v[1] - u[1] * v[0], w = [q.m[0] - p.m[0], q.m[1] - p.m[1]]; const a0 = (w[0] * v[1] - w[1] * v[0]) / d, X = [p.m[0] + u[0] * a0, p.m[1] + u[1] * a0], loinX = Math.min(Math.hypot(X[0] - p.c[1][0], X[1] - p.c[1][1]), Math.hypot(X[0] - q.c[0][0], X[1] - q.c[0][1])); if (Math.abs(d) > 0.2 && loinX < 1.6) P.push(X); else for (const [e, o] of [[p, u], [q, v]]) { const f = e === p ? p.c[1] : q.c[0], a = (f[0] - e.m[0]) * o[0] + (f[1] - e.m[1]) * o[1]; P.push([e.m[0] + o[0] * a, e.m[1] + o[1] * a]); } });
        { // une pointe fine : on la coupe
          for (let k = 0; k < P.length && P.length > 3; k++) { const a = P[(k + P.length - 1) % P.length], b = P[k], c = P[(k + 1) % P.length], u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]], g = Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v) || 1)))); if (g < 0.6) { P.splice(k, 1); k = -1; } } }
        const Q = simplifier(P, 0.12); if (Q.length < 3 || Q.length > 14 || croisee(Q)) continue; const R = remplir([Q], l, h, pas); let i1 = 0, u = 0; for (let i = 0; i < N; i++) if (!plan[i]) { if (M[i] && R[i]) i1++; if (M[i] || R[i]) u++; } let eau = 0, sec = 0; for (let i = 0; i < N; i++) if (M[i] && bassins[i]) { eau++; if (!R[i]) sec++; } if (i1 / Math.max(1, u) > 0.78 && sec <= eau * 0.03) return Q;
      }
      return null;
    }
    /* L'allée droite que la photo montre dans la pelouse, même si elle s'arrête au milieu : une bande claire, moins verte que l'herbe des deux côtés, qui part de la maison, d'une cour, d'un abri ou de la rue. */
    function droites(T, sol) {
      const y = flou(Y, l, h, C(0.25)), v = flou(G.vi, l, h, C(0.25)), libre = (i) => interieur[i] && !plan[i] && !bassins[i] && !sol[i] && H[i] < 0.6 && !veg[i] && !(ia && (ia[i] === SOL.CULTURE || ia[i] === SOL.LABOUR)), K = [];
      // Une allée suit presque toujours la maison ou une limite : ces directions-là d'abord, exactes.
      const axes = [...maisons.flatMap((b) => cotes(b.P)), ...cotes(terrain)].filter(([p, q]) => Math.hypot(q[0] - p[0], q[1] - p[1]) > 5).flatMap(([p, q]) => { const t = Math.atan2(q[1] - p[1], q[0] - p[0]); return [t, t + Math.PI / 2]; }).map((t) => ((t % Math.PI) + Math.PI) % Math.PI).sort((p, q) => p - q).filter((t, k, A) => !k || t - A[k - 1] > 0.03).slice(0, 16);
      for (const [t, bon] of [...axes.map((t) => [t, 1.5]), ...Array.from({ length: 45 }, (_, a) => [(a * Math.PI) / 45, 1])]) { const c = Math.cos(t), s = Math.sin(t), e = C(1.35), pasL = C(0.5), Lg = Math.hypot(l, h), ligne = (q) => { let run = [], trou = 0; const fin = () => { while (run.length && !run[run.length - 1].v) run.pop(); if (run.length >= 9) { const n = run.filter((r) => r.v); K.push({ t, a: run[0], b: run[run.length - 1], n: n.length, f: n.length / run.length, s: n.reduce((p, r) => p + r.v, 0) * bon }); } run = []; trou = 0; };
          for (let u = -Lg / 2; u < Lg / 2; u += pasL) { const X = l / 2 + u * c - q * s, Z = h / 2 + u * s + q * c, at = (o) => { const x = Math.floor(X - o * s), z = Math.floor(Z + o * c); return x < 1 || z < 1 || x >= l - 1 || z >= h - 1 ? -1 : z * l + x; }, i = at(0); let k = 0; if (i >= 0 && libre(i)) { const g = at(-e), d = at(e); if (g >= 0 && d >= 0 && libre(g) && libre(d)) { const cl = Math.min(y[i] - y[g], y[i] - y[d]), ve = Math.min(v[g] - v[i], v[d] - v[i]); if (cl > 7 && ve > 0.02) k = Math.min(30, cl) + Math.min(30, ve * 150); } } if (k) { run.push({ v: k, X, Z }); trou = 0; } else if (run.length) { run.push({ v: 0, X, Z }); if (++trou > 3) fin(); } } fin(); };
        for (let q = -Lg / 2; q < Lg / 2; q += C(0.25)) ligne(q); }
      const dS = distances(sol, l, h).d; K.sort((a, b) => b.s - a.s); let mis = 0;
      for (const k of K) { if (mis > 2 || k.f < 0.75) { if (mis > 2) break; continue; } const c = Math.cos(k.t), s = Math.sin(k.t); let A = [k.a.X, k.a.Z], B = [k.b.X, k.b.Z]; const lg = Math.hypot(B[0] - A[0], B[1] - A[1]) * pas; if (lg < 4.5) continue;
        const cas = ([X, Z]) => Math.max(0, Math.min(h - 1, Math.floor(Z))) * l + Math.max(0, Math.min(l - 1, Math.floor(X))), long = []; for (let p = 0; p <= 1; p += 0.05) long.push(cas([A[0] + (B[0] - A[0]) * p, A[1] + (B[1] - A[1]) * p]));
        if (long.some((i) => T.some((z) => z.droite && z.I.includes(i)))) continue; if (long.filter((i) => auBord(terrain, G.X(i), G.Yy(i)) < 1.2 || dM.d[i] * pas < 1).length > long.length * 0.35 || mediane(long.map((i) => Math.min(dS[i], 1e6))) * pas < 1.2) continue;
        // Elle part de quelque part : on la prolonge jusque-là.
        const bout = (P, sg) => { for (let m = 0; m <= C(axes.includes(k.t) ? 6.5 : 4); m++) { const q = [P[0] + c * sg * m, P[1] + s * sg * m]; if (q[0] < 0 || q[1] < 0 || q[0] >= l || q[1] >= h) return null; const i = cas(q); if (sol[i] || plan[i] || dR[i] < 1) return { q, m }; /* un buisson peut cacher le départ : on passe dessous */ } return null; }, x1 = bout(A, -1), x2 = bout(B, 1); if (!x1 && !x2) continue; if (x1) A = x1.q; if (x2) B = x2.q;
        // Largeur : la même tout du long, mesurée sur la photo.
        const larg = []; for (const i of long) { const X = i % l, Z = Math.floor(i / l), g = (o) => y[cas([X - o * s, Z + o * c])], bas = Math.max(g(-C(1.35)), g(C(1.35))), mi = (g(0) + bas) / 2; let n = 0; for (let o = -C(1.2); o <= C(1.2); o += 0.5) if (g(o) > mi) n++; larg.push(n * 0.5 * pas); } const W = Math.max(0.7, Math.min(1.2, mediane(larg))), L = Math.hypot(B[0] - A[0], B[1] - A[1]) * pas;
        const P = rectangle(((A[0] + B[0]) / 2) * pas, ((A[1] + B[1]) / 2) * pas, L, W, k.t), I = casesDe(P); T.push({ type: "allee", P, I, S: L * W, cour: true, sur: 0.5, aspect: "dalles", bord: 0, sentier: true, droite: true }); for (const i of I) sol[i] = 1; mis++; }
    }
    const colles = dA.filter((d, k) => cadre(casesDe(abris[k].P)) < 0.8); // le porche, le garage : c'est encore la maison
    const tracer = (but, neuf) => { // neuf : une autre allée que celles qui sont déjà là
     
      const lie = new Set(ensembles().filter((e) => e.maison).flatMap((e) => e.I)), dep = []; for (let i = 0; i < N; i++) if (!plan[i] && interieur[i] && ((!neuf && lie.has(i)) || dM.d[i] < 1.6 || colles.some((d) => d[i] < 1.6)) && !(neuf && sol[i])) dep.push(i); if (dep.some(but)) return; const R = chemin(dep, but); if (!R) return;
      const nu = R.filter((i) => !sol[i]), lg = nu.length * pas; if (lg < 1.5 || lg > 40) return; const a = R[0], b = R[R.length - 1], droit = Math.hypot((a % l) - (b % l), Math.floor(a / l) - Math.floor(b / l)) * pas; const vus = nu.filter((i) => !veg[i] && H[i] < 1); /* ce qu'une haie cache ne compte pas */ if (vus.length < nu.length * 0.6 || vus.filter((i) => clair[i]).length < vus.length * 0.7 || (neuf && lg < droit * 0.7) || R.length * pas > droit * 1.5 + 2) return;
      // Une vraie bande : le sol change des deux côtés. Sinon c'est une pelouse sèche.
      const dedans = (i, e) => { const k = nu.indexOf(i), p = nu[Math.max(0, k - 4)], q = nu[Math.min(nu.length - 1, k + 4)], u = (q % l) - (p % l), v = Math.floor(q / l) - Math.floor(p / l), n = Math.hypot(u, v) || 1, x = Math.round((i % l) - (v / n) * e), y = Math.round(Math.floor(i / l) + (u / n) * e); return x >= 0 && y >= 0 && x < l && y < h && (clair[y * l + x] || sol[y * l + x]); };
      const net = nu.filter((i) => !dedans(i, C(1.5)) && !dedans(i, -C(1.5))).length / nu.length; if (net < 0.4) return;
      const pts = simplifierLigne(R.map((i) => [G.X(i), G.Yy(i)]), 0.9), M = new Uint8Array(N); for (let k = 1; k < pts.length; k++) { const [p, q] = [pts[k - 1], pts[k]], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / pas); for (let i = 0; i <= n; i++) { const x = p[0] + ((q[0] - p[0]) * i) / n, y = p[1] + ((q[1] - p[1]) * i) / n, r = C(0.5); for (let v = -Math.ceil(r); v <= r; v++) for (let u = -Math.ceil(r); u <= r; u++) { const X = Math.floor(x / pas) + u, Z = Math.floor(y / pas) + v, j = Z * l + X; if (u * u + v * v <= r * r && X >= 0 && Z >= 0 && X < l && Z < h && interieur[j] && !plan[j] && !sol[j]) M[j] = 1; } } }
      for (const c of morceaux(M, l, h, true).L) { if (c.length * pas * pas < 1.2) continue; const P = reduire(contour(c, l, h, pas), 14, 0.15); if (!P) continue; T.push({ type: "allee", P, I: c, S: c.length * pas * pas, cour: true, sur: 0.5, aspect: "dalles", bord: 0, sentier: true, passe: rue[b] ? [G.X(b), G.Yy(b)] : undefined }); for (const i of c) sol[i] = 1; }
    };
    { const d = distances(sol, l, h).d, deja = ensembles().some((e) => e.maison && e.rue); tracer((i) => rue[i] === 1 && (!deja || d[i] > C(3)), deja); }
    dA.forEach((d, k) => { if (abris[k].S < 60 && cadre(casesDe(abris[k].P)) > 1.5) tracer((i) => d[i] < 1.6); });
    droites(T, sol);
    /* Pas de vide entre la maison et le sol qui la longe : on comble jusqu'au mur. */
    { const pris = new Uint8Array(N); for (const z of T) for (const i of z.I) pris[i] = 1;
      for (const z of [...T].sort((a, b) => b.S - a.S)) { if (z.sentier || !(z.type === "allee" || z.type === "terrasse") || cadre(z.I) > 2.3) continue; const M = new Uint8Array(N); for (const i of z.I) M[i] = 1; const d = distances(M, l, h).d, plus = []; for (let i = 0; i < N; i++) if (!pris[i] && !plan[i] && interieur[i] && !bassins[i] && !(veg[i] && H[i] > 1) && d[i] + dM.d[i] <= C(2.5)) M[i] = 1; const large = ouvrirM(M.map((v, i) => (v && !plan[i] ? 1 : 0)), l, h, C(0.6)); for (let i = 0; i < N; i++) if (large[i]) plus.push(i); const e = distances(large, l, h).d; z.I = z.I.filter((i) => large[i] || !(dM.d[i] < C(1.5))); for (let i = 0; i < N; i++) if (Mm[i] && !M[i] && e[i] < C(0.5)) plus.push(i); if (plus.length && redessine(z, plus)) for (const i of z.I) pris[i] = 1; } }
    // Plutôt trop régulier que biscornu (demande de l'utilisateur) : des bords droits, parallèles entre eux ou à la maison.
    const dur = (z) => !z.sentier && (z.type === "allee" || z.type === "terrasse"); for (const z of T) if (dur(z)) { const P = regulier(z); if (P) z.P = P; }
    // Une terrasse à peu près rectangulaire se dessine d'équerre, dans le sens de la maison.
    for (const z of T) if (dur(z) && !z.eau && z.S < (z.type === "terrasse" ? 90 : 60)) {
      const x = z.I.reduce((t, i) => t + G.X(i), 0) / z.I.length, y = z.I.reduce((t, i) => t + G.Yy(i), 0) / z.I.length, b = maisons.reduce((a, m) => (auBord(m.P, x, y) < auBord(a.P, x, y) ? m : a)), mur = cotes(b.P).filter(([p, q]) => Math.hypot(q[0] - p[0], q[1] - p[1]) > 1.5).sort((p, q) => { const d = ([a, c]) => { const k = surSeg(a, c, x, y); return Math.hypot(k[0] - x, k[1] - y); }; return d(p) - d(q); })[0]; if (!mur) continue;
      const t = Math.atan2(mur[1][1] - mur[0][1], mur[1][0] - mur[0][0]), c = Math.cos(t), s = Math.sin(t), U = z.I.map((i) => (G.X(i) - x) * c + (G.Yy(i) - y) * s).sort((p, q) => p - q), V = z.I.map((i) => -(G.X(i) - x) * s + (G.Yy(i) - y) * c).sort((p, q) => p - q), p = (L, k) => L[Math.min(L.length - 1, Math.floor(L.length * k))], u1 = p(U, 0.02), u2 = p(U, 0.98), v1 = p(V, 0.02), v2 = p(V, 0.98), m = (u1 + u2) / 2, n = (v1 + v2) / 2, P = rectangle(x + m * c - n * s, y + m * s + n * c, u2 - u1 + pas, v2 - v1 + pas, t), Q = remplir([P], l, h, pas), M = new Uint8Array(N); let e = 0, o = 0; for (const i of z.I) M[i] = 1; for (let i = 0; i < N; i++) { if (Q[i] && M[i]) e++; if (Q[i] || M[i]) o++; }
      if (e / o > (z.type === "terrasse" ? 0.62 : z.S < 30 ? 0.55 : 0.66) && P.every(([a, d]) => dans(terrain, a, d) || auBord(terrain, a, d) < 0.6)) z.P = P;
    }
    collerAuxMurs(T, bats);
    return T.map(({ I, eau, droite, ...z }) => { void I; void eau; void droite; return z; });
  }
  /* Dernière étape, après tous les redressements : aucun vide entre un bâtiment (maison, garage, cabanon, serre) et l'allée ou la terrasse qui lui fait face.
     Chaque bord de sol tourné vers un mur est tiré, d'équerre, jusque sous ce mur. */
  function collerAuxMurs(T, bats) {
    const aire = (P) => P.reduce((t, p, i) => { const q = P[(i + 1) % P.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0) / 2, SOUS = 0.4;
    const murs = bats.flatMap((b) => { const P = aire(b.P) < 0 ? [...b.P].reverse() : b.P; return cotes(P).map(([p, q]) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; return { p, u, n: [u[1], -u[0]], L, b, loin: b.type === "maison" ? 2.6 : 1.8 }; }).filter((m) => m.L > 0.5); });
    // Deux formes qui se croisent n'en font plus qu'une (dessinées sur une grille de 10 cm, petites fentes bouchées).
    const fondre = (P, Q) => { const p = 0.1, t = [...P, ...Q], x0 = Math.min(...t.map((a) => a[0])) - 1, y0 = Math.min(...t.map((a) => a[1])) - 1, w = Math.ceil((Math.max(...t.map((a) => a[0])) + 1 - x0) / p), h = Math.ceil((Math.max(...t.map((a) => a[1])) + 1 - y0) / p), d = (R) => R.map(([a, b]) => [a - x0, b - y0]), M = remplir([d(P), d(Q)], w, h, p); const c = morceaux(fermerM(M, w, h, 2), w, h).L.sort((a, b) => b.length - a.length)[0], R = c && simplifier(contour(c, w, h, p), 0.12); if (!R || R.length < 3 || croisee(R)) return null; const S = R.map(([a, b]) => [a + x0, b + y0]); return aire(S) < 0 ? S.reverse() : S; };
    // L'application accepte 16 coins au plus (POINTS_MAX, forme.js) : on retire les coins qui se voient le moins. Sous un toit, rien ne se voit ; contre un mur, un vide compte double.
    const contre = murs.map((m) => [m.p, [m.p[0] + m.u[0] * m.L, m.p[1] + m.u[1] * m.L]]), prix = (a, b, c) => { const S = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2; let v = 0, t = 0; for (let i = 0; i < 9; i++) for (let j = 0; j < 9 - i; j++) { const u = (i + 1 / 3) / 9, w = (j + 1 / 3) / 9, x = a[0] + (b[0] - a[0]) * u + (c[0] - a[0]) * w, y = a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * w; t++; if (bats.some((o) => dans(o.P, x, y))) continue; v += contre.some(([p, q]) => { const k = surSeg(p, q, x, y); return Math.hypot(k[0] - x, k[1] - y) < 0.35; }) ? 5 : 1; } return (S * v) / t; };
    const alleger = (P, avant) => { let Q = P; for (;;) { const n = Q.length; if (n < 5) return Q; const L = Q.map((b, i) => [prix(Q[(i + n - 1) % n], b, Q[(i + 1) % n]), i]).sort((a, b) => a[0] - b[0]); if (n <= 14 && L[0][0] > 0.12) return Q; const ok = L.find(([c, i]) => (n > 14 || c <= 0.12) && !croisee(Q.filter((_, k) => k !== i))); if (!ok) return n <= 16 ? Q : avant; Q = Q.filter((_, k) => k !== ok[1]); } };
    const sols = T.filter((z) => z.type === "allee" || z.type === "terrasse"), ailleurs = (z, x, y) => sols.some((o) => o !== z && dans(o.P, x, y)) || bats.some((b) => dans(b.P, x, y));
    for (const z of [...sols].sort((p, q) => q.S - p.S)) {
      let P = aire(z.P) < 0 ? [...z.P].reverse() : z.P.slice();
      const refus = new Set(), cle = (m) => [m.A2, m.B2].map((p) => p.map((v) => v.toFixed(1))).join(); if (z.sentier && !croisee(simplifier(P, 0.2))) P = simplifier(P, 0.2);
      for (let tour = 0; tour < 20; tour++) {
        let mieux = null;
        P.forEach((a, k) => { const b = P[(k + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < (z.sentier ? 0.6 : 0.3)) return; const n = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L];
          for (const m of murs) {
            if (n[0] * m.n[0] + n[1] * m.n[1] > -0.35) continue; const bout = L < 1.6, loin = z.sentier && !bout ? 1.3 : m.loin;
            const D = (p) => (p[0] - m.p[0]) * m.n[0] + (p[1] - m.p[1]) * m.n[1], U = (p) => (p[0] - m.p[0]) * m.u[0] + (p[1] - m.p[1]) * m.u[1];
            // La partie du bord qui est vraiment en face du mur, et assez près.
            let t1 = 0, t2 = 1; const garder = (v0, v1, min, max) => { const e = v1 - v0; if (Math.abs(e) < 1e-9) { if (v0 < min || v0 > max) t2 = -1; return; } const x = (min - v0) / e, y = (max - v0) / e; t1 = Math.max(t1, Math.min(x, y)); t2 = Math.min(t2, Math.max(x, y)); };
            garder(D(a), D(b), -SOUS, loin); garder(U(a), U(b), 0, m.L); if (t2 <= t1) continue;
            const pt = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], A = pt(t1), B = pt(t2), dA = D(A), dB = D(B), long = Math.abs(U(B) - U(A)); if (Math.max(dA, dB) < 0.04 || long < 0.3) continue;
            // Rien d'autre entre les deux.
            let libre = 0, tout = 0; for (let i = 1; i < 6; i++) for (let j = 1; j < 5; j++) { const p = pt(t1 + ((t2 - t1) * i) / 6), d = D(p); if (d < 0.04) continue; const e = d * (1 - j / 5), x = p[0] - m.n[0] * (d - e), y = p[1] - m.n[1] * (d - e); tout++; if (!ailleurs(z, x, y)) libre++; } if (!tout || libre < tout * 0.5) continue;
            const g = ((Math.max(0, dA) + Math.max(0, dB)) / 2) * long; if (mieux && g <= mieux.g) continue; const x = { g, k, t1, t2, A, B, A2: [A[0] - m.n[0] * (dA + SOUS), A[1] - m.n[1] * (dA + SOUS)], B2: [B[0] - m.n[0] * (dB + SOUS), B[1] - m.n[1] * (dB + SOUS)] }; if (!refus.has(cle(x))) mieux = x;
          } });
        if (!mieux || mieux.g < 0.03) break;
        const { k, t1, t2, A, B, A2, B2 } = mieux, Q = [...P.slice(0, k + 1), ...(t1 > 0.01 ? [A] : []), A2, B2, ...(t2 < 0.99 ? [B] : []), ...P.slice(k + 1)], R = simplifier(Q, 0.05), S = croisee(R) ? fondre(P, [A, A2, B2, B]) : R; if (!S) { refus.add(cle(mieux)); continue; } P = S;
      }
      z.P = alleger(P, z.P);
    }
  }
  // Une ligne brisée avec moins de points (Douglas-Peucker).
  function simplifierLigne(P, tol) { if (P.length < 3) return P; const a = P[0], b = P[P.length - 1]; let m = 0, k = 0; for (let i = 1; i < P.length - 1; i++) { const q = surSeg(a, b, ...P[i]), d = Math.hypot(q[0] - P[i][0], q[1] - P[i][1]); if (d > m) { m = d; k = i; } } return m <= tol ? [a, b] : [...simplifierLigne(P.slice(0, k + 1), tol).slice(0, -1), ...simplifierLigne(P.slice(k), tol)]; }
  // Les serres : la carte les reconnaît à leur vitre ou à leur bâche.
  function serres(G, L) {
    const { ia, l, h, pas, interieur } = G; if (!ia) return []; for (const b of L) { const I = remplir([b.P], l, h, pas); let n = 0, k = 0; for (let i = 0; i < I.length; i++) if (I[i]) { n++; if (ia[i] === SOL.SERRE) k++; } if (k > n * 0.5) { b.type = "serre"; b.aspect = undefined; } }
    const pris = remplir(L.map((b) => b.P), l, h, pas); return morceaux(ia.map((v, i) => (v === SOL.SERRE && interieur[i] && !pris[i] ? 1 : 0)), l, h).L.flatMap((c) => { const P = c.length * pas * pas >= 4 && rectangleAu(c, G); return P ? [{ type: "serre", P, S: aire(P), sur: 0.8 }] : []; });
  }

  const versRue = (G, x, y) => Math.min(99, ...G.routes.flatMap((r) => r.L.slice(1).map((b, i) => { const q = surSeg(r.L[i], b, x, y); return Math.hypot(q[0] - x, q[1] - y) - (r.large || 3) / 2; })));
  /* ---------- L'entrée : là où le sol en dur traverse la limite, du côté de la rue ---------- */
  function entree(G, lim, mineral) {
    const rue = (x, y) => versRue(G, x, y), out = [];
    for (const [k, c] of lim.cotesT.entries()) {
      if (rue((c.a[0] + c.b[0]) / 2, (c.a[1] + c.b[1]) / 2) > 9) continue; c.rue = true; if (!lim.out.some((z) => z.cote === k)) continue; const p = c.L / c.Q.length; let d = null;
      const passe = (q) => { if (q.pris && q.genre === "bande") return false; if (q.genre === "bat") return false; const i = Math.floor((q.y + c.v[1] * 0.8) / G.pas) * G.l + Math.floor((q.x + c.v[0] * 0.8) / G.pas); return !!mineral[i]; };
      [...c.Q, null].forEach((q, i) => { if (q && passe(q)) { d ??= i; return; } if (d === null) return; const lg = (i - d) * p, m = ((i + d) / 2) * p; if (lg >= 0.9 && lg <= 9) out.push({ type: lg > 1.8 ? "portail" : "portillon", x: c.a[0] + c.u[0] * m, y: c.a[1] + c.u[1] * m, l: lg > 1.8 ? Math.min(4, Math.max(2.5, lg)) : 1, w: 0.12, rot: Math.atan2(c.u[1], c.u[0]), sur: 0.6, lg, cote: k }); d = null; });
    } // au plus deux grandes entrées et une petite : au-delà, ce sont des trous dans la haie
    out.sort((a, b) => b.lg - a.lg); const n = { portail: 2, portillon: 1 }; return out.filter((z) => n[z.type]-- > 0);
  }
  // Deux haies l'une sur l'autre (au coin de deux limites) : on garde la plus grande.
  function sansDoublon(L) {
    const T = L.filter((z) => z.type === "haie").sort((a, b) => b.l * b.w - a.l * a.w), garde = []; for (const z of T) { let n = 0, m = 0; for (let u = -0.45; u < 0.5; u += 0.1) for (const v of [-0.35, 0, 0.35]) { const x = z.x + u * z.l * Math.cos(z.rot) - v * z.w * Math.sin(z.rot), y = z.y + u * z.l * Math.sin(z.rot) + v * z.w * Math.cos(z.rot); n++; if (garde.some((g) => { const a = x - g.x, b = y - g.y; return Math.abs(a * Math.cos(g.rot) + b * Math.sin(g.rot)) < g.l / 2 + 0.3 && Math.abs(-a * Math.sin(g.rot) + b * Math.cos(g.rot)) < g.w / 2 + 0.3; })) m++; } if (m < n * 0.45) garde.push(z); }
    return L.filter((z) => z.type !== "haie" || garde.includes(z));
  }
  function reperer(E) {
    const G = lire(E), { out, plan } = batiments(G);
    // Un petit morceau du cadastre pris dans le grand toit voisin (auvent, conduit) : c'est le même bâtiment.
    const bats = [...out].sort((a, b) => b.S - a.S).filter((b, i, T) => { const X = b.P.map((p) => p[0]), Y = b.P.map((p) => p[1]), x0 = Math.min(...X), y0 = Math.min(...Y), dx = Math.max(...X) - x0, dy = Math.max(...Y) - y0; let n = 0, m = 0; for (let u = 0.5; u < 12; u++) for (let v = 0.5; v < 12; v++) { const x = x0 + (dx * u) / 12, y = y0 + (dy * v) / 12; if (!dans(b.P, x, y)) continue; n++; if (T.slice(0, i).some((g) => dans(g.P, x, y))) m++; } const petit = b.S < 5 || boite(remplir([b.P], G.l, G.h, G.pas).reduce((t, v, k) => (v && t.push(k), t), []), G)?.some((q, k, Q) => Math.hypot(Q[(k + 1) % 4][0] - q[0], Q[(k + 1) % 4][1] - q[1]) < 1.3), cx = b.P.reduce((t, q) => t + q[0], 0) / b.P.length, cy = b.P.reduce((t, q) => t + q[1], 0) / b.P.length; if (petit && T.slice(0, i).some((g) => dans(g.P, cx, cy) || auBord(g.P, cx, cy) < 1.2)) return false; return m < n * 0.5; }), verre = serres(G, bats); for (const v of verre) remplir([v.P], G.l, G.h, G.pas, plan); let L = [...bats, ...verre];
    if (G.relief) { const lim = limites(G, plan), libres = haiesLibres(G, plan, lim.occupe), s = sols(G, plan, L), sansEau = lim.occupe.map((v, i) => v || s.bassins[i]), A = arbres(G, plan, sansEau); const portes = entree(G, lim, s.mineral);
      // Une allée qui sort sur la rue traverse la haie : on y laisse le passage.
      const ouvrir = (z) => { if (z.type !== "haie" || z.P) return [z]; let M = [[-z.l / 2, z.l / 2]]; const c = Math.cos(z.rot), d = Math.sin(z.rot); for (const { passe: q } of s.out) if (q) { const u = (q[0] - z.x) * c + (q[1] - z.y) * d, v = -(q[0] - z.x) * d + (q[1] - z.y) * c; if (Math.abs(v) < z.w / 2 + 1 && Math.abs(u) < z.l / 2) M = M.flatMap(([a, b]) => [[a, Math.min(b, u - 0.7)], [Math.max(a, u + 0.7), b]].filter(([p, r]) => r - p > 0.8)); } return M.length === 1 && M[0][1] - M[0][0] === z.l ? [z] : M.map(([a, b]) => ({ ...z, l: b - a, x: z.x + (c * (a + b)) / 2, y: z.y + (d * (a + b)) / 2 })); };
      // On ne clôture pas devant un portail trouvé.
      const tour = lim.tour.flatMap((z) => { let M = [[z.de, z.a]]; for (const q of portes) if (Math.abs((q.x - z.cote.a[0]) * z.cote.v[0] + (q.y - z.cote.a[1]) * z.cote.v[1]) < 0.5) { const c = (q.x - z.cote.a[0]) * z.cote.u[0] + (q.y - z.cote.a[1]) * z.cote.u[1]; M = M.flatMap(([d, f]) => [[d, Math.min(f, c - q.l / 2)], [Math.max(d, c + q.l / 2), f]].filter(([p, r]) => r - p >= 0.8)); } return M.map(([d, f]) => { const { de, a, cote, ...r } = z; void de; void a; return { ...r, l: f - d, x: cote.a[0] + (cote.u[0] * (d + f)) / 2, y: cote.a[1] + (cote.u[1] * (d + f)) / 2 }; }); });
      L.push(...sansDoublon([...lim.out, ...libres]).flatMap(ouvrir), ...A, ...s.out, ...portes, ...tour); }
    else L.push(...sols(G, plan, L).out);
    return { relief: G.relief, L, ...(E.essai ? { G, s: sols(G, plan, bats) } : {}) };
  }
  return { reperer, reduire, aire };
})();
if (typeof module !== "undefined") module.exports = REPERER;
// Dans un fil à part, pour que l'écran ne se fige pas pendant le calcul.
else if (typeof document === "undefined" && typeof self !== "undefined") self.onmessage = (e) => { try { self.postMessage({ r: REPERER.reperer(e.data) }); } catch (x) { self.postMessage({ erreur: String(x) }); } };
