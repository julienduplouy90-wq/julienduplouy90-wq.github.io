// Dessine une serre à l'échelle, à côté d'une personne de 1,70 m. dessiner(type, surface, haut) → SVG (texte).
const Dessin = (() => {
  const DX = 0.62, DY = 0.24; // fuite de la profondeur, vers la droite et vers le haut
  const n1 = (n) => n.toFixed(1), fr = (n) => (Math.round(n * 10) / 10).toLocaleString("fr-FR");

  function taille(t, s) {
    if (t.forme === "dome") { const r = Math.sqrt(s / Math.PI); return { l: r * 2, L: r * 2, h: Math.max(t.haut, r * 0.95), r }; }
    let l = t.larg;
    if (t.id === "tm") l = s < 20 ? 3 : s < 45 ? 4 : 6;
    if (t.id === "pcl" || t.id === "tl") l = s < 5 ? 1.6 : s < 9 ? 2 : 2.5;
    if (t.id === "verre") l = s < 6 ? 2 : s < 14 ? 3 : 3.8;
    if (t.id === "pcr" && s < 9) l = 2;
    if (t.id === "mini") l = s <= 1 ? 1 : 1.2;
    if (t.id === "adossee") l = s < 5 ? 1.5 : s < 10 ? 2 : 2.5;
    return { l, L: s / l, h: t.haut };
  }
  // Coupe de face, de gauche au sol à droite au sol.
  function coupe(t, l, h) {
    if (t.forme === "chassis") return [[0, 0], [0, h], [l, h * 0.55], [l, 0]];
    if (t.forme === "pignon") return [[0, 0], [0, h * 0.7], [l / 2, h], [l, h * 0.7], [l, 0]];
    if (t.forme === "appentis") return [[0, 0], [0, h], [l, h * 0.72], [l, 0]];
    const p = [], n = 14, bas = t.forme === "ogive" ? 0.3 : 0.18;
    p.push([0, 0]);
    for (let i = 0; i <= n; i++) { const a = Math.PI * (1 - i / n), c = Math.cos(a), s = Math.sin(a); p.push([l / 2 + (l / 2) * c, h * (bas + (1 - bas) * (t.forme === "ogive" ? s ** 0.85 : s))]); }
    p.push([l, 0]);
    return p;
  }
  const MAT = {
    film: { fill: "#fdfdf6", op: 0.5, trait: "#7d8c86", ep: 2.2 }, filet: { fill: "#cfe8d4", op: 0.62, trait: "#5d8f74", ep: 1.6 },
    pc: { fill: "#e6f3f4", op: 0.55, trait: "#41504b", ep: 2.2 }, verre: { fill: "#d9f0ee", op: 0.26, trait: "#1d2b27", ep: 2.4 },
    palette: { fill: "#fbf4e2", op: 0.5, trait: "#8a5a34", ep: 3.4 },
  };

  function dessiner(t, s) {
    const { l, L, h, r } = taille(t, s), m = MAT[t.mat] || MAT.verre, W = 900, H = 470, sol = 388;
    const large = t.forme === "dome" ? 2 * r : l + L * DX, hautTotal = t.forme === "dome" ? h : h + L * DY, mur = t.forme === "appentis" ? 1.1 : 0;
    const k = Math.min(620 / (large + 0.4), 292 / (Math.max(hautTotal, 1.9) + mur), 130);
    const x0 = Math.max(215, 215 + (W - 250 - large * k) / 2 - 20);
    const P = (x, y, z = 0) => [x0 + (x + z * DX) * k, sol - (y + z * DY) * k];
    const poly = (pts, a = "") => `<path d="M${pts.map((p) => n1(p[0]) + " " + n1(p[1])).join("L")}Z" ${a}/>`;
    const ligne = (pts, a = "") => `<path d="M${pts.map((p) => n1(p[0]) + " " + n1(p[1])).join("L")}" fill="none" ${a}/>`;
    const trait = `stroke="${m.trait}" stroke-width="${m.ep}" stroke-linejoin="round" stroke-linecap="round"`, fin = `stroke="${m.trait}" stroke-width="${m.ep * 0.45}" stroke-opacity=".75"`;
    let g = "";

    const plant = (x, z, ht, i, base = [0, 0]) => {
      const [px, py] = P(x, 0, z), e = ht * k, q = px + base[0], y = py + base[1];
      const f = [[0, .3, .2], [-.13, .52, .17], [.13, .58, .17], [0, .82, .15]].map(([a, b, c], j) => `<ellipse cx="${n1(q + a * e)}" cy="${n1(y - b * e)}" rx="${n1(c * e)}" ry="${n1(c * e * .85)}" fill="${["#2c6b3f", "#3b8248", "#347643", "#4c9a54"][j]}"/>`).join("");
      const fruits = e > 34 ? [[-.1, .4], [.12, .5], [.02, .68], [-.08, .62]].map(([a, b], j) => (i + j) % 4 ? `<circle cx="${n1(q + a * e)}" cy="${n1(y - b * e)}" r="${n1(Math.max(2, e * .038))}" fill="#e2432a"/>` : "").join("") : "";
      return f + fruits;
    };

    if (t.forme === "dome") {
      const cx = x0 + r * k, R = r * k, tilt = 0.3, ct = Math.cos(tilt), st = Math.sin(tilt), hy = h / r;
      const V = [[0, 1, 0]], q = Math.atan(0.5);
      for (let i = 0; i < 5; i++) V.push([Math.cos(q) * Math.cos(i * 1.2566 + .3), Math.sin(q), Math.cos(q) * Math.sin(i * 1.2566 + .3)]);
      for (let i = 0; i < 5; i++) V.push([Math.cos(q) * Math.cos((i + .5) * 1.2566 + .3), -Math.sin(q), Math.cos(q) * Math.sin((i + .5) * 1.2566 + .3)]);
      const F = [];
      for (let i = 0; i < 5; i++) { const a = 1 + i, b = 1 + (i + 1) % 5; F.push([0, a, b], [a, b, 6 + i], [b, 6 + i, 6 + (i + 1) % 5]); }
      const mi = (a, b) => { const c = a.map((v, i) => v + b[i]), d = Math.hypot(...c); return c.map((v) => v / d); };
      const tri = F.flatMap((f) => { const [a, b, c] = f.map((i) => V[i]), d = mi(a, b), e = mi(b, c), o = mi(a, c); return [[a, d, o], [d, b, e], [o, e, c], [d, e, o]]; }).filter((x) => x.every((v) => v[1] > -0.02));
      const pr = ([x, y, z]) => [cx + x * R, sol - R * st - (y * hy * ct - z * st) * R];
      const face = (x) => x.reduce((a, v) => a + v[2] * ct + v[1] * st, 0);
      const T = (x, op) => { const lum = (x[0][0] + x[1][0] + x[2][0]) / 3; return poly(x.map(pr), `fill="${lum < 0 ? "#fffdf2" : "#cfdcd8"}" fill-opacity="${op}" ${trait}`); };
      g += `<ellipse cx="${n1(cx + R * .22)}" cy="${n1(sol - R * st)}" rx="${n1(R * 1.12)}" ry="${n1(R * st * 1.1)}" fill="#1c4a30" opacity=".35"/><ellipse cx="${n1(cx)}" cy="${n1(sol - R * st)}" rx="${n1(R)}" ry="${n1(R * st)}" fill="#6b4a33"/>`;
      g += tri.filter((x) => face(x) < 0).map((x) => T(x, .3)).join("");
      const u = []; for (let a = 0; a < 9; a++) { const an = a * .698 + .2; u.push([Math.cos(an) * .66 * R, Math.sin(an) * .66 * R * st]); }
      g += u.sort((a, b) => a[1] - b[1]).map((b, i) => { const [px, py] = P(0, 0, 0); return plant(0, 0, 1.15, i, [cx + b[0] - px, sol - R * st + b[1] - py]); }).join("");
      g += tri.filter((x) => face(x) >= 0).map((x) => T(x, .3)).join("");
    } else {
      const c = coupe(t, l, h), quad = (a, b, z1, z2) => [P(...a, z1), P(...b, z1), P(...b, z2), P(...a, z2)];
      const bac = t.forme === "chassis", nR = Math.max(1, Math.round(L / (t.id === "pcr" ? 0.8 : bac ? 1.2 : 1.6)));
      g += poly([P(0, 0), P(l + .3 * h, 0), P(l + .55 * h, 0, L), P(0, 0, L)], `fill="#1c4a30" opacity=".35"`);
      g += poly([P(0, 0), P(l, 0), P(l, 0, L), P(0, 0, L)], `fill="#6b4a33"`);
      if (mur) { // mur de la maison, derrière et au-dessus
        g += poly(quad([0, 0], [0, h + 1], -.5, L + .6), `fill="url(#mur)"`);
        for (let i = 1; i < 7; i++) g += ligne([P(0, i * .5, -.5), P(0, i * .5, L + .6)].map((p) => p), `stroke="#a9744c" stroke-opacity=".3" stroke-width="1.5"`);
        g += poly(quad([0, h + .95], [0, h + 1.12], -.6, L + .75), `fill="#7e3b2a"`);
      }
      const seg = c.slice(1).map((b, i) => [c[i], b]), droite = (([a, b]) => b[0] > a[0] + 1e-6 ? b[1] <= a[1] + h : b[1] < a[1]);
      const teinte = ([a, b]) => { const p = Math.atan2(b[1] - a[1], b[0] - a[0]); return p > 0.05 ? "#fffbe9" : p > -0.9 ? m.fill : "#b9cbc6"; };
      const paroi = (sg) => seg.filter(sg).map((q) => poly(quad(q[0], q[1], 0, L), `fill="${teinte(q)}" fill-opacity="${m.op}"`)).join("");
      g += poly(c.map((p) => P(...p, L)), `fill="${m.fill}" fill-opacity="${m.op * .6}" ${trait}`);
      const gauche = (q) => q[1][0] <= q[0][0] + 1e-6 && q[1][1] > q[0][1];
      g += paroi(gauche);
      const ht = bac ? h * .42 : Math.min(1.55, h * .62), nP = Math.max(2, Math.min(12, Math.round(L / (bac ? .3 : .75))));
      for (let i = nP - 1; i >= 0; i--) for (const x of l < 1.9 ? [.5] : l < 3.4 ? [.24, .76] : [.16, .5, .84]) g += plant(l * x, (i + .5) * L / nP, ht, i + Math.round(x * 4));
      if (t.mat === "palette") for (let y = .06; y < .95; y += .16) g += poly(quad([l, y], [l, y + .11], 0, L), `fill="${y > .4 ? "#b98352" : "#a87345"}"`);
      if (bac) g += poly(quad([l, 0], [l, h * .5], 0, L), `fill="#a87345"`);
      g += paroi((q) => !gauche(q) && droite(q));
      for (let i = 0; i <= nR; i++) g += ligne(c.map((p) => P(...p, i * L / nR)), i % nR ? fin : trait);
      for (const p of t.forme === "arche" || t.forme === "ogive" ? [c[0], c[4], c[8], c[12], c.at(-1)] : c) g += ligne([P(...p, 0), P(...p, L)], p[1] === 0 || t.forme === "pignon" || t.forme === "appentis" || bac ? trait : fin);
      if (t.mat === "pc" || t.mat === "verre") g += seg.slice(-2).map((q) => { // reflets
        const z = L * .3, w = Math.min(.5, L * .12); return poly(quad(q[0], q[1], z, z + w), `fill="#fff" fill-opacity=".34"`); }).join("");
      g += poly(c.map((p) => P(...p)), `fill="${m.fill}" fill-opacity="${m.op * .7}" ${trait}`);
      if (bac) g += poly([P(0, 0), P(0, h * .8), P(l, h * .42), P(l, 0)], `fill="#b98352" ${trait}`);
      else {
        if (t.mat === "palette") for (let y = .06; y < .95; y += .16) g += poly([P(.05, y), P(l - .05, y), P(l - .05, y + .11), P(.05, y + .11)], `fill="#c79260"`);
        const d = Math.min(.42, l * .22), hp = Math.min(1.85, h * .8); // porte
        g += poly([P(l / 2 - d, 0), P(l / 2 - d, hp), P(l / 2 + d, hp), P(l / 2 + d, 0)], `fill="${t.mat === "palette" ? "#a87345" : m.fill}" fill-opacity="${t.mat === "palette" ? 1 : .5}" ${trait}`);
        g += `<circle cx="${n1(P(l / 2 + d * .7, hp * .5)[0])}" cy="${n1(P(0, hp * .5)[1])}" r="3" fill="#e2432a"/>`;
      }
    }

    // Personne de 1,70 m, à gauche
    const px = x0 - Math.max(34, .62 * k) - 14, u = 1.7 * k / 170, pers = `<g transform="translate(${n1(px)} ${sol + 6}) scale(${u.toFixed(3)})"><ellipse cx="14" cy="0" rx="44" ry="7" fill="#1c4a30" opacity=".35"/><path d="M-19-88h17l1 86h-18zM2-88h17l0 86H1z" fill="#2b4a78"/><path d="M-21-6h21v8h-24zM1-6h20l4 8H1z" fill="#c9341f"/><path d="M-24-142q24-12 48 0l-3 58h-42z" fill="#f2efe6"/><path d="M-14-128h28v44h-28z" fill="#2b4a78"/><path d="M-23-140l-10 46 8 3 12-38zM23-140l12 45-8 4-14-38z" fill="#e8e3d4"/><circle cx="0" cy="-156" r="12.500" fill="#c98d67"/><path d="M-25-160q25-9 50 0l-11-3q-2-13-14-13t-14 13z" fill="#d9a441"/></g>`;
    // Cotes
    const cote = [];
    if (t.forme !== "dome") {
      const a = P(0, 0), b = P(l, 0), c2 = P(l, 0, L), y = sol + 22;
      cote.push(`<path d="M${n1(a[0])} ${y}H${n1(b[0])}M${n1(a[0])} ${y - 5}v10M${n1(b[0])} ${y - 5}v10M${n1(b[0] + 16)} ${n1(b[1] + 8)}L${n1(c2[0] + 16)} ${n1(c2[1] + 8)}"/>`);
      cote.push(`<text x="${n1((a[0] + b[0]) / 2)}" y="${y + 24}" text-anchor="middle">${fr(l)} m</text><text x="${n1((b[0] + c2[0]) / 2 + 26)}" y="${n1((b[1] + c2[1]) / 2 + 28)}">${fr(L)} m</text>`);
    } else cote.push(`<path d="M${n1(x0)} ${sol + 22}h${n1(2 * r * k)}M${n1(x0)} ${sol + 17}v10M${n1(x0 + 2 * r * k)} ${sol + 17}v10"/><text x="${n1(x0 + r * k)}" y="${sol + 46}" text-anchor="middle">${fr(2 * r)} m</text>`);
    cote.push(`<text x="${n1(px)}" y="${sol + 46}" text-anchor="middle">1,70 m</text>`);

    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${t.nom}, environ ${fr(l)} m sur ${fr(L)} m et ${fr(h)} m de haut, à côté d'une personne de 1,70 m"><defs><linearGradient id="ciel" x2="0" y2="1"><stop offset="0" style="stop-color:var(--ciel1)"/><stop offset="1" style="stop-color:var(--ciel2)"/></linearGradient><linearGradient id="mur"><stop offset="0" stop-color="#d59a6b"/><stop offset="1" stop-color="#e9bd92"/></linearGradient></defs>
<path fill="url(#ciel)" d="M0 0h${W}v${H}H0z"/><circle cx="745" cy="96" r="38" style="fill:var(--astre)"/><path d="M0 268q150-74 320-28t330-34 250 24v140H0z" style="fill:var(--loin)"/><path d="M0 312q210-52 430-14t470-22v120H0z" style="fill:var(--pres)"/><path d="M0 346q260-26 520-10t380-8v142H0z" style="fill:var(--herbe)"/>
${g}${pers}<g class="cotes">${cote.join("")}</g></svg>`;
  }
  return { dessiner, taille };
})();
