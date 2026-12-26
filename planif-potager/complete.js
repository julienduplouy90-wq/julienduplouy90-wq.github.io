"use strict";
/* « Version complète » : elle n'existe pas encore. Le bouton mesure l'intérêt et mène à une liste d'attente (attente.php).
   Envoyé au serveur : « une visite » et « un clic », une fois par jour, en disant si l'appareil est déjà venu, sans identifiant ; et l'e-mail, si la personne l'écrit. */
function creerComplete({ $, info, ouvrirDlg, isoJour }) {
  const envoyer = async (x) => { const r = await fetch("attente.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(x) }); if (!r.ok) throw new Error(r.status); return r.json(); };
  // Une fois par jour et par appareil ; jamais pour un navigateur piloté par un robot de contrôle.
  async function compter(quoi) {
    if (/\.hostingersite\.com$/.test(location.hostname)) return; // l'ancienne adresse envoie vers la nouvelle, qui compte
    if (aMoi() || navigator.webdriver || !/^http/.test(location.protocol)) return;
    const k = "planif-potager-" + quoi; let avant; try { avant = localStorage.getItem(k); if (avant === isoJour()) return; } catch { return; }
    await envoyer({ quoi, ...(avant ? { retour: true } : {}) }).then(() => { try { localStorage.setItem(k, isoJour()); } catch {} }, () => {}); // hors ligne : tant pis
  }
  // Les appareils du propriétaire ne sont pas comptés : tableau de bord ouvert ici, ou cinq touchers sur le titre « Réglages »
  // (l'app posée sur l'écran d'accueil de l'iPhone ne partage rien avec Safari).
  const MOI = "planif-potager-moi", aMoi = () => { try { return localStorage.getItem(MOI) === "1"; } catch { return false; } }; let coups = 0, dernier = 0;
  $("#reglages h2").addEventListener("click", () => { const t = Date.now(); coups = t - dernier < 900 ? coups + 1 : 1; dernier = t; if (coups < 5) return; coups = 0; const m = !aMoi(); try { localStorage.setItem(MOI, m ? "1" : "0"); } catch { return; } $("#reglages").close(); info(m ? "Appareil reconnu : vos visites ne sont plus comptées ✔" : "Appareil compté comme un visiteur"); });
  let retrait = false;
  function dessiner(fini) {
    $("#compForm").hidden = !!fini; $("#compFini").hidden = !fini; $("#compFini").textContent = fini || "";
    $("#compAccordL").hidden = retrait; $("#compOk").textContent = retrait ? "Me retirer de la liste" : "Me prévenir à la sortie"; $("#compRetrait").textContent = retrait ? "‹ Revenir à l'inscription" : "Déjà inscrit ? Me retirer de la liste";
    $("#compErreur").hidden = true;
  }
  const erreur = (t) => { $("#compErreur").textContent = t; $("#compErreur").hidden = false; };
  $("#btnComplete").onclick = () => { retrait = false; dessiner(); ouvrirDlg("#compDlg"); compter("clic"); };
  $("#compRetrait").onclick = () => { retrait = !retrait; dessiner(); };
  $("#compFermer").onclick = $("#compCroix").onclick = () => $("#compDlg").close();
  $("#compDlg form").addEventListener("submit", async (e) => {
    e.preventDefault(); if ($("#compForm").hidden) return;
    const email = $("#compMail").value.trim(), b = $("#compOk");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { erreur("Vérifiez votre adresse e-mail."); return $("#compMail").focus(); }
    if (!retrait && !$("#compAccord").checked) return erreur("Cochez la case pour que nous puissions vous écrire.");
    b.disabled = true;
    try { await envoyer({ quoi: retrait ? "retrait" : "inscrit", email, accord: $("#compAccord").checked, site: $("#compSite").value }); dessiner(retrait ? "C'est fait : votre adresse n'est plus dans la liste." : "Merci ! Vous recevrez un e-mail à la sortie de la version complète."); $("#compMail").value = ""; $("#compAccord").checked = false; }
    catch { erreur("Cela n'a pas marché. Vérifiez votre connexion, puis réessayez."); }
    b.disabled = false;
  });
  // « Déjà 120 personnes ont utilisé Mister Potager » (accueil et Réglages) : le total du serveur (0 tant qu'il est trop petit pour être montré), gardé pour l'affichage hors ligne.
  const TOTAL = "planif-potager-total", direTotal = (n) => { document.querySelectorAll("[data-total]").forEach((p) => { p.textContent = `Déjà ${n.toLocaleString("fr-FR")} personnes ont utilisé Mister Potager`; p.hidden = !(n > 0); }); };
  async function lireTotal() {
    try { direTotal(+localStorage.getItem(TOTAL)); } catch { /* rien */ }
    if (window.DEMO3D || !/^http/.test(location.protocol)) return;
    try { const r = await fetch("attente.php?utilisateurs"), x = r.ok ? await r.json() : {}; if (Number.isInteger(x.n)) { direTotal(x.n); localStorage.setItem(TOTAL, x.n); } } catch { /* hors ligne : le dernier total connu reste */ }
  }
  addEventListener("load", () => compter("ouverture").finally(lireTotal), { once: true }); // app.js a fini de démarrer ; la personne qui arrive est déjà dans le total
}
