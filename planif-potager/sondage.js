"use strict";
/* Question d'ouverture « Votre potager, c'est pour… », posée une seule fois par appareil, puis e-mail facultatif.
   Envoyé à attente.php : la réponse (ou « passé »), sans rien sur la personne ; l'adresse seulement si la personne
   l'écrit ET coche la case. Cette liste « nouvelles » est distincte de la liste d'attente de la version complète.
   Hors ligne : la réponse attend sur l'appareil et part à la visite suivante ; l'app continue sans erreur. */
function creerSondage({ $, info, ouvrirDlg }) {
  const FAIT = "planif-potager-sondage", ATTENTE = "planif-potager-sondage-attente";
  const lire = (k) => { try { return localStorage.getItem(k); } catch { return "x"; } }; // stockage bloqué : on ne demande rien
  const ecrire = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* rien */ } };
  const sansCompte = () => lire("planif-potager-moi") === "1" || navigator.webdriver || !/^http/.test(location.protocol);
  const envoyer = async (x) => { const r = await fetch("attente.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(x) }); if (!r.ok) throw new Error(r.status); return r.json(); };
  // Compte la réponse ; hors ligne, elle attend la prochaine visite.
  function compter(choix) {
    if (sansCompte()) return;
    ecrire(ATTENTE, choix);
    envoyer({ quoi: "usage", choix }).then(() => ecrire(ATTENTE, null), () => {});
  }
  let choix = "", retrait = false;
  const D = $("#sondDlg");
  function etape(n) {
    $("#sondQ").hidden = n !== 1; $("#sondMail").hidden = n !== 2; $("#sondFini").hidden = n !== 3; $("#sondFermer").hidden = n !== 3;
    $("#sondErreur").hidden = true;
    $("#sondAccordL").hidden = retrait; $("#sondTitre2").textContent = retrait ? "Ne plus recevoir d'e-mails" : "Des nouvelles de temps en temps ?";
    $("#sondTxt2").hidden = retrait; $("#sondOk").textContent = retrait ? "Retirer mon adresse" : "Envoyer"; $("#sondNon").textContent = retrait ? "Annuler" : "Non merci";
  }
  const erreur = (t) => { $("#sondErreur").textContent = t; $("#sondErreur").hidden = false; };
  function fin(texte) { $("#sondFini").textContent = texte; etape(3); }
  for (const b of D.querySelectorAll("[data-choix]")) b.onclick = () => { choix = b.dataset.choix; ecrire(FAIT, choix); compter(choix); retrait = false; etape(2); $("#sondEmail").focus(); };
  $("#sondPasser").onclick = () => { ecrire(FAIT, "passe"); compter("passe"); D.close(); };
  $("#sondNon").onclick = () => D.close();
  $("#sondFermer").onclick = () => D.close();
  D.querySelector("form").addEventListener("submit", async (e) => {
    e.preventDefault(); if ($("#sondMail").hidden) return;
    const email = $("#sondEmail").value.trim(), b = $("#sondOk");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { erreur("Vérifiez votre adresse e-mail."); return $("#sondEmail").focus(); }
    if (!retrait && !$("#sondAccord").checked) return erreur("Cochez la case pour que nous puissions vous écrire, ou choisissez « Non merci ».");
    b.disabled = true;
    try {
      await envoyer(retrait ? { quoi: "retrait", email } : { quoi: "nouvelles", email, choix, accord: true, site: $("#sondSite").value });
      $("#sondEmail").value = ""; $("#sondAccord").checked = false;
      fin(retrait ? "C'est fait : votre adresse ne reçoit plus aucun e-mail de Mister Potager." : "Merci ! Vous pourrez vous retirer à tout moment depuis les Réglages.");
    } catch { erreur("Cela n'a pas marché. Vérifiez votre connexion, puis réessayez, ou choisissez « Non merci »."); }
    b.disabled = false;
  });
  // Réglages : se retirer des e-mails (nouvelles et liste d'attente).
  $("#btnRetraitMail").onclick = () => { $("#reglages").close(); retrait = true; etape(2); ouvrirDlg("#sondDlg"); };
  // Une seule fois par appareil, jamais par-dessus une autre fenêtre : on attend qu'aucune ne soit ouverte.
  function poser() {
    if (lire(FAIT)) return;
    const essayer = () => { if (lire(FAIT)) return; if (document.querySelector("dialog[open]") || document.hidden) return setTimeout(essayer, 1500); retrait = false; etape(1); ouvrirDlg("#sondDlg"); };
    setTimeout(essayer, 1200);
  }
  addEventListener("load", () => {
    const a = lire(ATTENTE); if (a && a !== "x" && !sansCompte()) envoyer({ quoi: "usage", choix: a }).then(() => ecrire(ATTENTE, null), () => {});
    poser();
  }, { once: true });
}
