"use strict";
/* Option Plus : le dossier à imprimer. Les pages A4 sont dessinées ici puis rangées dans un PDF, sans rien envoyer. */
function pdfDe(pages) { // pages : [{ jpg: Uint8Array, w, h }]
  const enc = new TextEncoder(), bouts = [], pos = []; let n = 0;
  const ecrire = (x) => { const b = typeof x === "string" ? enc.encode(x) : x; bouts.push(b); n += b.length; };
  const objet = (i, ...c) => { pos[i] = n; ecrire(`${i} 0 obj\n`); c.forEach(ecrire); ecrire("\nendobj\n"); };
  ecrire("%PDF-1.4\n"); objet(1, "<</Type/Catalog/Pages 2 0 R>>"); objet(2, `<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}]>>`);
  pages.forEach((p, i) => {
    const a = 3 + i * 3, d = "q 595 0 0 842 0 0 cm /I Do Q";
    objet(a, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ${a + 1} 0 R>>>>/Contents ${a + 2} 0 R>>`);
    objet(a + 1, `<</Type/XObject/Subtype/Image/Width ${p.w}/Height ${p.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.jpg.length}>>\nstream\n`, p.jpg, "\nendstream");
    objet(a + 2, `<</Length ${d.length}>>\nstream\n${d}\nendstream`);
  });
  const x = n, N = pos.length; ecrire(`xref\n0 ${N}\n0000000000 65535 f \n` + pos.slice(1).map((p) => String(p).padStart(10, "0") + " 00000 n \n").join("") + `trailer\n<</Size ${N}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(bouts, { type: "application/pdf" });
}
function creerDossier({ $, etat, avecPlanches, jardin, bilan, cal, poids, periode, plants, nbPlants, casesValides, surface, resumeSol, zone, anPlan, fmt, info, ouvrirDlg, isoJour, mobile, MOIS, MOIS_LONG, actions }) {
  const W = 1240, H = 1754, M = 90, VERT = "#1f4d2b", GRIS = "#5d685e", LIGNE = "#dfe5dc", FOND = "#f3f6f0"; let an = 0;
  const police = (g, t, gras = 400) => { g.font = `${gras} ${t}px "Outfit", system-ui, sans-serif`; };
  const nom = (c) => c.nom.split(" (")[0];
  function carnet(titre) { // un petit traitement de texte sur toile
    const pages = []; let g, y;
    const page = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.textBaseline = "alphabetic"; pages.push(c); y = M; police(g, 20, 500); g.fillStyle = GRIS; g.textAlign = "left"; g.fillText(titre, M, H - 46); g.textAlign = "right"; g.fillText(String(pages.length), W - M, H - 46); g.textAlign = "left"; };
    const o = {
      pages, page, get g() { return g; }, get y() { return y; }, set y(v) { y = v; },
      place(h) { if (y + h > H - 90) { page(); return true; } return false; },
      titre(t) { police(g, 46, 700); g.fillStyle = VERT; g.fillText(t, M, y + 40); y += 78; },
      sous(t) { police(g, 28, 700); g.fillStyle = VERT; g.fillText(t, M, y + 26); y += 44; },
      texte(t, { taille = 23, coul = "#26302a", x = M, l = W - 2 * M, gras = 400 } = {}) { police(g, taille, gras); g.fillStyle = coul; let lig = ""; for (const mot of String(t).split(/ (?=\S)/)) { const s = lig ? lig + " " + mot : mot; if (g.measureText(s).width > l && lig) { g.fillText(lig, x, y + taille); y += taille * 1.4; lig = mot; } else lig = s; } if (lig) { g.fillText(lig, x, y + taille); y += taille * 1.4; } },
      case(x, yy) { g.strokeStyle = "#8c988d"; g.lineWidth = 2; g.strokeRect(x, yy, 20, 20); },
    };
    return o;
  }
  async function fabriquer(annee) {
    const S = etat(), P = annee === anPlan() ? S.planches : S.planches.map((p) => ({ ...p, cases: p.suiv || p.cases })), B = bilan(P), K = carnet(`Planif'Potager · Mon potager ${annee}`), pleines = P.filter((p) => casesValides(p).length);
    await Promise.all([document.fonts?.ready, jardin.photosPretes(P.flatMap((p) => Object.values(p.cases).map((id) => CULTURE[id].idb)))]);
    /* 1. Le plan */
    K.page(); let g = K.g; police(g, 64, 700); g.fillStyle = VERT; g.fillText(`${etat().titre || "Mon potager"} ${annee}`, M, 150); K.y = 172; K.texte(`${zone().nom.replace(/ \(.*/, "")} · dernières gelées ${zone().gel}, premières gelées ${zone().gelA}`, { coul: GRIS, taille: 24 });
    const chiffres = [[`${fmt(B.kg)} kg`, "de légumes attendus"], [`${fmt(B.eur)} €`, "au prix du marché"], [`${fmt(B.surf, B.surf % 1 ? 1 : 0)} m²`, "cultivés"], [String(pleines.length), pleines.length > 1 ? "planches et bacs" : "planche ou bac"]], lc = (W - 2 * M) / 4; K.y += 22;
    g.fillStyle = VERT; g.beginPath(); g.roundRect(M, K.y, W - 2 * M, 120, 20); g.fill(); g.textAlign = "center"; chiffres.forEach(([a, b], i) => { const x = M + lc * (i + 0.5); police(g, 40, 700); g.fillStyle = "#fff"; g.fillText(a, x, K.y + 58); police(g, 20); g.fillText(b, x, K.y + 92); }); g.textAlign = "left"; K.y += 150;
    if (S.terrain) { const i = avecPlanches(P, () => jardin.image((W - 2 * M), H - K.y - 110)); g.drawImage(i, M + (W - 2 * M - i.width) / 2, K.y); }
    else K.texte("Le détail de chaque planche est à la page suivante.", { coul: GRIS });
    /* 2. Planche par planche */
    K.page(); K.titre("Planche par planche");
    for (const p of pleines) {
      const d = jardin.dessinPlanche(p), e = Math.min((W - 2 * M) / d.width, 330 / d.height, 1.2), n = {}; for (const t of plants(p)) n[t.id] = (n[t.id] || 0) + nbPlants(CULTURE[t.id], t.w * t.h);
      const L = Object.entries(n), rs = resumeSol(p), haut = 60 + d.height * e + 24 + L.length * 40 + (rs ? 34 : 0) + 40; K.place(haut); g = K.g;
      K.sous(`${p.nom}  ·  ${p.rond ? "Ø " + fmt(p.cols / 4, 2) : fmt(p.cols / 4, p.cols % 4 ? 2 : 0) + " × " + fmt(p.rows / 4, p.rows % 4 ? 2 : 0)} m${p.serre ? "  ·  sous serre" : ""}`); if (rs) K.texte(rs, { coul: GRIS, taille: 21 });
      g.drawImage(d, M, K.y, d.width * e, d.height * e); K.y += d.height * e + 14;
      for (const [id, k] of L) { const c = CULTURE[id], C = cal(c, p.serre), q = [C.sem.length && "semer " + periode(C.sem), C.pla.length && "planter " + periode(C.pla), C.rec.length && "récolter " + periode(C.rec)].filter(Boolean).join("  ·  "); police(g, 22, 600); g.fillStyle = "#26302a"; const t = `${nom(c)}${c.variete ? " " + c.variete : ""} × ${k}`; g.fillText(t, M, K.y + 26); const x = Math.max(M + 330, M + g.measureText(t).width + 24); let s = 20; do police(g, s--); while (g.measureText(q).width > W - M - x && s > 12); g.fillStyle = GRIS; g.fillText(q, x, K.y + 26); g.strokeStyle = LIGNE; g.lineWidth = 1.5; g.beginPath(); g.moveTo(M, K.y + 38); g.lineTo(W - M, K.y + 38); g.stroke(); K.y += 40; }
      K.y += 40;
    }
    /* 3. Le calendrier */
    const lignes = [...B.lignes].sort((a, b) => a.c.nom.localeCompare(b.c.nom)), X0 = M + 270, lm = (W - M - X0) / 12, COUL = { sem: "#7fa9dc", pla: "#ee9f3f", rec: "#6db84f" };
    const tete = () => { K.titre("Le calendrier de l'année"); g = K.g; [["sem", "Semer"], ["pla", "Planter"], ["rec", "Récolter"]].forEach(([k, t], i) => { g.fillStyle = COUL[k]; g.fillRect(M + i * 190, K.y, 26, 26); police(g, 22); g.fillStyle = "#26302a"; g.fillText(t, M + 36 + i * 190, K.y + 21); }); K.y += 56; police(g, 19, 600); g.textAlign = "center"; g.fillStyle = GRIS; MOIS.forEach((m, i) => g.fillText(m, X0 + lm * (i + 0.5), K.y + 18)); g.textAlign = "left"; K.y += 32; };
    K.page(); tete();
    lignes.forEach((l, i) => {
      if (K.y + 46 > H - 90) { K.page(); tete(); } const C = cal(l.c, l.serre), y = K.y; if (i % 2 === 0) { g.fillStyle = FOND; g.fillRect(M, y, W - 2 * M, 46); }
      let t = 21; do police(g, t--, 600); while (g.measureText(nom(l.c) + (l.serre ? " (serre)" : "")).width > 255); g.fillStyle = "#26302a"; g.fillText(nom(l.c) + (l.serre ? " (serre)" : ""), M + 8, y + 30);
      g.strokeStyle = LIGNE; g.lineWidth = 1; for (let m = 0; m <= 12; m++) { g.beginPath(); g.moveTo(X0 + m * lm, y); g.lineTo(X0 + m * lm, y + 46); g.stroke(); }
      [["sem", 5], ["pla", 18], ["rec", 31]].forEach(([k, dy]) => { g.fillStyle = COUL[k]; for (const [a, b] of C[k]) { g.beginPath(); g.roundRect(X0 + a * lm, y + dy, Math.max(4, (b - a) * lm), 11, 5); g.fill(); } }); K.y += 46;
    });
    /* 4. Mois par mois, à cocher */
    K.page(); K.titre("À faire, mois par mois");
    for (let m = 0; m < 12; m++) {
      const T = actions().map(([k, , t]) => [t, B.lignes.filter((l) => poids(cal(l.c, l.serre)[k])[m] > 0.1)]).filter(([, l]) => l.length); K.place(60 + Math.max(1, T.length) * 64); g = K.g; K.sous(MOIS_LONG[m][0].toUpperCase() + MOIS_LONG[m].slice(1));
      if (!T.length) K.texte("Rien d'obligatoire : préparez la terre, nettoyez les outils.", { coul: GRIS, taille: 21 });
      for (const [t, l] of T) { K.case(M, K.y + 5); const y = K.y; police(g, 21, 600); g.fillStyle = "#26302a"; g.fillText(t, M + 34, y + 21); K.texte(l.map((x) => nom(x.c).toLowerCase() + (x.serre ? " (serre)" : "")).join(", "), { x: M + 250, l: W - 2 * M - 250, taille: 21 }); K.y = Math.max(K.y, y + 30) + 5; }
      K.y += 18;
    }
    /* 5. La liste de courses */
    K.page(); const enTete = () => { K.titre("Graines et plants à prévoir"); g = K.g; }; enTete();
    K.texte("Nombre de plants à mettre en place. Pour les semis, prévoyez un peu plus : toutes les graines ne lèvent pas.", { coul: GRIS, taille: 21 }); K.y += 16;
    const total = {}; for (const l of B.lignes) for (const [v, n] of Object.entries(l.vars)) { const x = (total[l.c.idb + "|" + v] ||= { c: CULTURE[l.c.idb], v, n: 0 }); x.n += n; }
    for (const { c, v, n } of Object.values(total).sort((a, b) => a.c.nom.localeCompare(b.c.nom) || a.v.localeCompare(b.v))) {
      if (K.y + 48 > H - 90) { K.page(); enTete(); } const y = K.y; K.case(M, y + 9); police(g, 23, 600); g.fillStyle = "#26302a"; g.fillText(nom(c) + (v ? " " + v : ""), M + 38, y + 28); police(g, 21); g.fillText(`${n > 20 ? "environ " + Math.round(n / 5) * 5 : n} plant${n > 1 ? "s" : ""}`, M + 480, y + 28); g.fillStyle = GRIS;
      const S1 = c.sa || c.sd, quoi = { pdt: "plants (tubercules)", ail: "caïeux", echalote: "bulbes", oignon: "bulbilles", fraisier: "plants" }[c.id] || (S1 && c.pl ? "graines, ou plants tout prêts" : "graines"); g.fillText(quoi, M + 700, y + 28); g.strokeStyle = LIGNE; g.lineWidth = 1.5; g.beginPath(); g.moveTo(M, y + 44); g.lineTo(W - M, y + 44); g.stroke(); K.y += 48;
    }
    const jpgs = []; for (const c of K.pages) { const b = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.88)); jpgs.push({ jpg: new Uint8Array(await b.arrayBuffer()), w: c.width, h: c.height }); }
    const vues = K.pages.map((c) => { const v = document.createElement("canvas"); v.width = 420; v.height = Math.round((420 * H) / W); const q = v.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(c, 0, 0, v.width, v.height); c.width = c.height = 0; return v; });
    return { blob: pdfDe(jpgs), vues };
  }
  let pret = null;
  async function preparer() {
    pret = null; $("#dossierOk").disabled = true; $("#dossierPages").innerHTML = `<p class="note">Je prépare les pages…</p>`; const la = an; await new Promise((r) => setTimeout(r, 40));
    try { const r = await fabriquer(la); if (la !== an) return; pret = r; $("#dossierPages").innerHTML = ""; $("#dossierPages").append(...r.vues); $("#dossierNb").textContent = `${r.vues.length} pages : le plan, chaque planche, le calendrier, les travaux mois par mois et la liste de graines.`; $("#dossierOk").disabled = false; }
    catch (e) { console.error(e); $("#dossierPages").innerHTML = `<p class="note">Le dossier n'a pas pu être préparé sur cet appareil.</p>`; }
  }
  function annees() { const a = anPlan(), deux = false; /* année suivante mise de côté (v43) */ $("#dossierAn").hidden = !deux; $("#dossierAn").innerHTML = [a, a + 1].map((x) => `<button type="button" data-an="${x}" aria-pressed="${x === an}">Plan ${x}</button>`).join(""); }
  $("#dossierAn").addEventListener("click", (e) => { const a = +e.target.dataset.an; if (a && a !== an) { an = a; annees(); preparer(); } });
  $("#dossierOk").onclick = async () => {
    if (!pret) return; const f = `mon-potager-${an}.pdf`;
    try { const F = new File([pret.blob], f, { type: "application/pdf" }); if (mobile.matches && navigator.canShare?.({ files: [F] })) return await navigator.share({ files: [F] }); } catch (e) { if (e.name === "AbortError") return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(pret.blob); a.download = f; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); info("Dossier enregistré ✔");
  };
  return { ouvrir() { if (!etat().planches.some((p) => casesValides(p).length)) return info("Placez d'abord des légumes sur le plan."); an = anPlan(); $("#dossierNb").textContent = ""; annees(); ouvrirDlg("#dossierDlg"); preparer(); } };
}
