"use strict";
/* « Version complète » : elle n'existe pas encore. Le bouton mesure l'intérêt et mène à une liste d'attente (attente.php).
   Envoyé au serveur : « une visite » et « un clic », une fois par jour, sans identifiant ; et l'e-mail, si la personne l'écrit. */
function creerComplete({ $, ouvrirDlg, isoJour }) {
  const envoyer = async (x) => { const r = await fetch("attente.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(x) }); if (!r.ok) throw new Error(r.status); return r.json(); };
  // Une fois par jour et par appareil ; jamais pour un navigateur piloté par un robot de contrôle.
  function compter(quoi) {
    if (navigator.webdriver || !/^http/.test(location.protocol)) return;
    const k = "planif-potager-" + quoi; try { if (localStorage.getItem(k) === isoJour()) return; } catch { return; }
    envoyer({ quoi }).then(() => { try { localStorage.setItem(k, isoJour()); } catch {} }, () => {}); // hors ligne : tant pis
  }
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
  addEventListener("load", () => compter("ouverture"), { once: true }); // app.js a fini de démarrer
}
