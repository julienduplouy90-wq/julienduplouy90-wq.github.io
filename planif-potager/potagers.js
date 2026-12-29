"use strict";
/* Plusieurs potagers. Celui qu'on regarde reste enregistré à sa place habituelle ; les autres attendent dans CLE_TOUS,
   sous la forme [{ pid, etat }]. Avant de changer, on range toujours le potager affiché : rien n'est écrasé.
   L'entrée du potager affiché peut être ancienne : c'est l'enregistrement habituel qui fait foi pour lui. */
const CLE_TOUS = "planif-potager-tous", MAX_POTAGERS = 20;
function creerPotagers({ optionsDebut, ceMois, debutLong, $, esc, etat, montrer, nettoyer, surface, planVide, info, demander, ouvrirDlg, versPlan, parLeCiel, composer, repartir }) {
  const nomDe = (s) => s.titre || "Mon potager";
  const lire = () => { try { const l = JSON.parse(localStorage.getItem(CLE_TOUS)); return Array.isArray(l) ? l.filter((x) => x && x.pid && x.etat) : []; } catch { return []; } };
  const ecrire = (l) => { try { localStorage.setItem(CLE_TOUS, JSON.stringify(l)); return true; } catch { info("Pas assez de place sur cet appareil : rien n'a été changé."); return false; } };
  function liste() { const s = etat(), l = lire().filter((x) => x.pid !== s.pid); if (!s.exemple) l.push({ pid: s.pid, etat: s }); return l.sort((a, b) => a.pid - b.pid); }
  const ranger = () => ecrire(liste());
  function nomLibre() { const N = new Set(liste().map((x) => nomDe(x.etat).toLowerCase())); let i = 2; if (!N.has("mon potager")) return ""; while (N.has("mon potager " + i)) i++; return "Mon potager " + i; }
  function ajouter(s) {
    if (liste().length >= MAX_POTAGERS) { info(`${MAX_POTAGERS} potagers au maximum.`); return false; }
    if (!ranger()) return false;
    const titre = nomLibre(); s.pid = Math.max(Date.now(), ...liste().map((x) => x.pid + 1)); if (titre) s.titre = titre; else delete s.titre;
    montrer(s); ranger(); return true;
  }
  /* Copier : tout le plan (terrain, photo, éléments, planches, légumes, terre, notes), pour essayer autre chose sans toucher à l'original.
     Pas les récoltes, les dépenses ni l'historique : ils racontent ce qui s'est passé dans le vrai. */
  const photo = (pid) => "planif-potager-photo-" + pid;
  function copier(pid) {
    const L = liste(), x = L.find((q) => q.pid === pid), s = x && nettoyer(JSON.parse(JSON.stringify(x.etat))); if (!s) return;
    if (L.length >= MAX_POTAGERS) return info(`${MAX_POTAGERS} potagers au maximum.`);
    const N = new Set(L.map((q) => nomDe(q.etat).toLowerCase())), racine = "Copie de " + nomDe(x.etat).replace(/^Copie de /, "").replace(/^(.*) \(\d+\)$/, N.has(nomDe(x.etat).toLowerCase()) && /^Copie de /.test(nomDe(x.etat)) ? "$1" : "$&"); let i = 1, titre;
    do { const fin = i > 1 ? ` (${i})` : ""; titre = racine.slice(0, 30 - fin.length).trim() + fin; i++; } while (N.has(titre.toLowerCase()));
    s.pid = Math.max(Date.now(), ...L.map((q) => q.pid + 1)); s.titre = titre; s.recoltes = []; delete s.depenses; delete s.journal; delete s.jeu; let sans = false;
    if (!ecrire([...L, { pid: s.pid, etat: s }])) return;
    if (s.calque) { // la photo, s'il reste assez de place pour continuer à travailler ensuite
      let ok = false; try { const d = localStorage.getItem(photo(pid)); if (d) { localStorage.setItem(photo(s.pid), d); localStorage.setItem("planif-potager-essai", "x".repeat(4e5)); } ok = true; sans = !d; } catch { try { localStorage.removeItem(photo(s.pid)); } catch { /* rien */ } }
      try { localStorage.removeItem("planif-potager-essai"); } catch { /* rien */ } if (!ok || sans) { delete s.calque; sans = !ok; }
    }
    montrer(s); ranger(); if ($("#potDlg").open) $("#potDlg").close(); info(`« ${titre} » est créé et affiché. L'original n'a pas changé.${sans ? " La photo n'a pas pu être copiée : plus assez de place sur cet appareil." : ""}`);
  }
  function aller(pid, muet) {
    if (pid === etat().pid || !ranger()) return; const x = lire().find((q) => q.pid === pid), s = x && nettoyer(x.etat); if (!s) return info("Ce potager n'a pas pu être ouvert.");
    s.pid = pid; montrer(s); $("#potDlg").close(); if (!muet) info(`${nomDe(s)} ✔`);
  }
  // Dès qu'il y a deux potagers : toucher le nom, en haut, ouvre un petit menu pour passer de l'un à l'autre.
  const M = $("#potMenu"), N = $("#potNom"), O = $("#potRond"); let ancre = N;
  function fermerMenu(rendreFocus) { if (M.hidden) return; M.hidden = true; N.setAttribute("aria-expanded", false); O.setAttribute("aria-expanded", false); if (rendreFocus) ancre.focus({ preventScroll: true }); }
  function majNom() {
    const n = liste().length, deux = n > 1; O.hidden = !deux; N.classList.toggle("choix", deux); fermerMenu();
    for (const b of [N, O]) if (deux || b === N) { b.setAttribute("aria-haspopup", "true"); b.setAttribute("aria-expanded", false); } else { b.removeAttribute("aria-haspopup"); b.removeAttribute("aria-expanded"); }
    return n;
  }
  function choisir(b) {
    const L = liste(), ici = etat().pid; if (!M.hidden) return fermerMenu(); ancre = b;
    M.innerHTML = L.map(({ pid, etat: s }) => `<button type="button" data-pot="${pid}"${pid === ici ? ' aria-current="true"' : ""}><span>${esc(nomDe(s))}</span></button>`).join("") + (etat().exemple ? "" : '<button type="button" class="copie">Dupliquer ce potager</button>') + '<button type="button" class="neuf">＋ Nouveau potager</button><button type="button" class="tous">Gérer mes potagers</button>';
    M.hidden = false; b.setAttribute("aria-expanded", true); const r = b.getBoundingClientRect(), w = M.offsetWidth;
    M.style.top = r.bottom + 6 + "px"; M.style.left = Math.max(8, Math.min(r.left, document.documentElement.clientWidth - w - 8)) + "px"; M.style.maxHeight = innerHeight - r.bottom - 16 + "px";
    const c = M.querySelector("[aria-current]") || M.firstElementChild; c.focus({ preventScroll: true }); M.scrollTop = c.offsetTop - 60;
  }
  N.onclick = () => choisir(N); O.onclick = () => choisir(O);
  M.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; fermerMenu(true); if (b.classList.contains("tous")) ouvrir(); else if (b.classList.contains("copie")) copier(etat().pid); else if (b.classList.contains("neuf")) ouvrir(true); else aller(+b.dataset.pot, true); });
  M.addEventListener("keydown", (e) => { const l = [...M.children], k = l.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); l[(k + d + l.length) % l.length].focus(); } });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !M.hidden) { e.stopPropagation(); fermerMenu(true); } }, true);
  document.addEventListener("pointerdown", (e) => { if (!M.hidden && !M.contains(e.target) && !N.contains(e.target) && !O.contains(e.target)) fermerMenu(); }, true);
  M.addEventListener("focusout", (e) => { if (e.relatedTarget && !M.contains(e.relatedTarget) && e.relatedTarget !== ancre) fermerMenu(); });
  addEventListener("scroll", () => fermerMenu(), { passive: true }); addEventListener("resize", () => fermerMenu());
  let renomme = 0;
  function dessiner() {
    const L = liste(), ici = etat().pid;
    $("#potListe").innerHTML = L.map(({ pid, etat: s }) => {
      const n = s.planches.length, m = s.planches.reduce((a, p) => a + surface(p), 0) / 16, deb = s.debut ? ` · depuis ${debutLong(s.debut)}` : "", sous = `${n} planche${n > 1 ? "s" : ""} · ${m.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} m²${s.debut && s.debut > ceMois() ? ` · démarre en ${debutLong(s.debut)}` : deb}`;
      if (renomme === pid) return `<li class="pot"><input id="potSaisie" maxlength="30" value="${esc(nomDe(s))}" aria-label="Nom du potager"><button type="button" class="btn plein" data-pot-ok="${pid}">OK</button></li>`;
      return `<li class="pot${pid === ici ? " ici" : ""}"><button type="button" class="pot-nom" data-pot="${pid}"${pid === ici ? ' aria-current="true"' : ""}><b>${esc(nomDe(s))}</b><small>${pid === ici ? "Affiché · " : ""}${sous}</small></button><button type="button" class="lien" data-pot-nom="${pid}" aria-label="Renommer ${esc(nomDe(s))}">Renommer</button><button type="button" class="lien" data-pot-copie="${pid}" aria-label="Dupliquer ${esc(nomDe(s))}">Dupliquer</button><button type="button" class="lien rouge" data-pot-sup="${pid}" aria-label="Supprimer ${esc(nomDe(s))}">Supprimer</button></li>`;
    }).join("") || "<li>Pour l'instant, vous regardez le potager d'exemple.</li>"; $("#potTous").hidden = L.length < 2;
    $("#potDebutL").hidden = !!etat().exemple; $("#potDebutQ").textContent = `Démarrage de « ${nomDe(etat())} »`; $("#potDebut").innerHTML = optionsDebut(etat().debut);
  }
  // Tout peut être supprimé, même le potager affiché : on passe alors au voisin. Plus aucun : on repart de l'accueil.
  function supprimer(pids) {
    const L = liste(), i = L.findIndex((x) => x.pid === etat().pid), reste = L.filter((x) => !pids.includes(x.pid)); if (!ecrire(reste)) return; for (const p of pids) try { localStorage.removeItem("planif-potager-photo-" + p); } catch { /* rien */ }
    if (i < 0 || !pids.includes(etat().pid)) { dessiner(); return montrer(etat(), true); }
    for (const x of [...L.slice(i + 1), ...L.slice(0, i).reverse()].filter((x) => reste.includes(x))) { const s = nettoyer(x.etat); if (s) { s.pid = x.pid; montrer(s); dessiner(); return info(`Supprimé ✔ Vous voyez maintenant « ${nomDe(s)} ».`); } }
    $("#potDlg").close(); repartir();
  }
  $("#potTous").onclick = async () => { const n = liste().length; if (await demander(`Supprimer vos ${n} potagers, avec leurs carnets de récolte et leurs notes ? C'est définitif.`)) supprimer(liste().map((x) => x.pid)); };
  function renommer(pid) {
    const t = $("#potSaisie").value.trim().slice(0, 30), poser = (s) => { if (t && t !== "Mon potager") s.titre = t; else delete s.titre; }; renomme = 0;
    if (pid === etat().pid) { poser(etat()); montrer(etat(), true); } else { const l = lire(), x = l.find((q) => q.pid === pid); if (x) { poser(x.etat); ecrire(l); majNom(); } }
    dessiner();
  }
  $("#potListe").addEventListener("click", async (e) => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.pot) return +d.pot === etat().pid ? $("#potDlg").close() : aller(+d.pot);
    if (d.potNom) { renomme = +d.potNom; dessiner(); $("#potSaisie").focus(); $("#potSaisie").select(); return; }
    if (d.potCopie) return copier(+d.potCopie);
    if (d.potOk) return renommer(+d.potOk);
    if (d.potSup) { const x = liste().find((q) => q.pid === +d.potSup); if (!x || !(await demander(`Supprimer « ${nomDe(x.etat)} » avec son carnet de récolte et ses notes ? C'est définitif.`))) return; supprimer([x.pid]); }
  });
  $("#potListe").addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.id === "potSaisie") { e.preventDefault(); renommer(renomme); } });
  const vierge = (debut) => { const v = planVide(); delete v.debut; delete v.jeu; return ajouter({ ...v, recoltes: [], depenses: [], notes: [], journal: [], ...(debut ? { debut } : {}) }); };
  $("#potVide").onclick = () => { if (!vierge()) return; $("#potDlg").close(); versPlan(); };
  $("#potCiel").onclick = () => { $("#potDlg").close(); parLeCiel(() => vierge(ceMois())); }; // le potager n'est créé qu'une fois le terrain choisi
  $("#potFaire").onclick = () => { $("#potDlg").close(); composer(); };
  // Le même appareil, deux onglets : si l'autre a changé de potager, celui-ci se remet à jour au lieu de l'écraser.
  addEventListener("storage", (e) => { if (e.key !== "planif-potager-v2" || !e.newValue) return; try { const p = JSON.parse(e.newValue).pid; if (p && p !== etat().pid) location.reload(); } catch { /* illisible */ } });
  // neuf : seulement les trois façons d'en ajouter un
  function ouvrir(neuf) { neuf = neuf === true; renomme = 0; dessiner(); $("#potDlg").classList.toggle("neuf", neuf); $("#potDlgT").textContent = neuf ? "Nouveau potager" : "Mes potagers"; ouvrirDlg("#potDlg"); }
  const tous = () => { const s = etat(), l = liste().map((x) => x.etat); return l.includes(s) ? l : [...l, s]; }; // ceux de l'appareil, et le potager d'exemple s'il est affiché
  return { tous, redessiner: dessiner, nomDe, ajouter, nouveau: () => vierge(ceMois()), majNom, ouvrir };
}
