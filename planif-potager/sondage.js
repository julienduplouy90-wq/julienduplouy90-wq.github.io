"use strict";
/* Entrée dans l'appli (obligatoire depuis la v106, demande de l'utilisateur) : la question « Votre potager, c'est pour… »,
   celle du niveau (débutant, intermédiaire, avancé ; demande du 2026-12-27, v126), puis l'e-mail et la case « J'accepte de recevoir… », obligatoire aussi (choix de l'utilisateur :
   une seule liste, « nouvelles » dans attente.php, sans tri). La case n'est jamais cochée d'avance, et on peut se retirer
   dans les Réglages sans perdre l'accès. La fenêtre ne se ferme pas avant, et revient à chaque ouverture.
   Sans réseau ou serveur en panne : on laisse entrer, et on redemande à la visite suivante. Au jardin, l'appli doit s'ouvrir. */
function creerSondage({ $, info, ouvrirDlg }) {
  const FAIT = "planif-potager-sondage", DONNE = "planif-potager-email", ATTENTE = "planif-potager-sondage-attente", NIV = "planif-potager-niveau", ATTENTE_N = "planif-potager-niveau-attente", NIVEAUX = ["debutant", "intermediaire", "avance"];
  const lire = (k) => { try { return localStorage.getItem(k); } catch { return "x"; } }; // stockage bloqué : on ne demande rien
  const ecrire = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* rien */ } };
  const sansCompte = () => lire("planif-potager-moi") === "1" || navigator.webdriver || !/^http/.test(location.protocol);
  const envoyer = async (x) => { const r = await fetch("attente.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(x), signal: AbortSignal.timeout?.(10000) }); if (!r.ok) throw Object.assign(new Error(r.status), { code: r.status }); return r.json(); };
  // Compte la réponse ; hors ligne, elle attend la prochaine visite.
  function compter(quoi, v) {
    if (sansCompte()) return;
    const k = quoi === "usage" ? ATTENTE : ATTENTE_N; ecrire(k, v);
    envoyer(quoi === "usage" ? { quoi, choix: v } : { quoi, niveau: v }).then(() => ecrire(k, null), () => {});
  }
  const niveau = () => { const n = lire(NIV); return NIVEAUX.includes(n) ? n : ""; };
  let choix = "", seul = false, retrait = false, verrou = false; // verrou : la fenêtre ne se ferme pas
  const D = $("#sondDlg");
  function etape(n) {
    $("#sondQ").hidden = n !== 1; $("#sondNiv").hidden = n !== "niveau"; $("#sondMail").hidden = n !== 2; $("#sondFini").hidden = n !== 3; $("#sondFermer").hidden = n !== 3 && !seul; if (seul) $("#sondFermer").textContent = "Passer";
    D.setAttribute("aria-labelledby", n === "niveau" ? "sondTitreN" : n === 1 ? "sondTitre" : "sondTitre2");
    $("#sondErreur").hidden = true; $("#sondCompte").hidden = n === 3 || seul || retrait || !!lire("planif-potager-compte");
    $("#sondAccordL").hidden = retrait; $("#sondTitre2").textContent = retrait ? "Ne plus recevoir d'e-mails" : "Votre e-mail pour entrer";
    $("#sondTxt2").hidden = retrait; $("#sondOk").textContent = retrait ? "Retirer mon adresse" : "Entrer dans l'appli"; $("#sondNon").hidden = !retrait;
  }
  const erreur = (t) => { $("#sondErreur").textContent = t; $("#sondErreur").hidden = false; };
  function fin(texte, bouton = "Fermer") { verrou = false; $("#sondFini").textContent = texte; $("#sondFermer").textContent = bouton; etape(3); }
  const entrer = () => { verrou = false; D.close(); };
  for (const b of D.querySelectorAll("[data-choix]")) b.onclick = () => { choix = b.dataset.choix; ecrire(FAIT, choix); compter("usage", choix); retrait = false; etape(niveau() ? 2 : "niveau"); $(niveau() ? "#sondEmail" : "#sondTitreN").focus(); };
  for (const b of D.querySelectorAll("[data-niveau]")) b.onclick = () => {
    ecrire(NIV, b.dataset.niveau); compter("niveau", b.dataset.niveau); dispatchEvent(new Event("mister-niveau"));
    if (seul) { D.close(); return info("C'est noté ✔ Votre niveau se change dans les Réglages."); }
    etape(2); $("#sondEmail").focus();
  };
  // Réglages : changer de niveau. Pas recompté : le tableau de bord montre la réponse donnée à l'entrée.
  $("#btnReglages").addEventListener("click", () => { $("#inNiveau").value = niveau(); });
  $("#inNiveau").onchange = (e) => { if (!niveau()) compter("niveau", e.target.value); ecrire(NIV, e.target.value); dispatchEvent(new Event("mister-niveau")); info("Niveau enregistré ✔"); };
  $("#sondNon").onclick = () => D.close();
  $("#sondFermer").onclick = () => D.close();
  // Échap, toucher à côté, bouton retour du téléphone : la fenêtre reste, ou se rouvre si le navigateur l'a fermée d'office.
  D.addEventListener("cancel", (e) => { if (verrou) e.preventDefault(); });
  D.addEventListener("close", () => { if (verrou) return ouvrirDlg("#sondDlg"); if (seul && !niveau()) ecrire(NIV, "passe"); seul = false; });
  D.querySelector("form").addEventListener("submit", async (e) => {
    e.preventDefault(); if ($("#sondMail").hidden) return;
    const email = $("#sondEmail").value.trim(), b = $("#sondOk");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { erreur("Vérifiez votre adresse e-mail."); return $("#sondEmail").focus(); }
    if (!retrait && !$("#sondAccord").checked) { erreur("Cochez la case pour entrer dans l'appli."); return $("#sondAccord").focus(); }
    b.disabled = true;
    try {
      await envoyer(retrait ? { quoi: "retrait", email } : { quoi: "nouvelles", email, choix, niveau: niveau(), accord: true, site: $("#sondSite").value });
      $("#sondEmail").value = ""; $("#sondAccord").checked = false;
      if (retrait) fin("C'est fait : votre adresse est effacée, vous ne recevrez plus aucun e-mail de Mister Potager."); else { ecrire(DONNE, "1"); entrer(); }
    } catch (x) {
      if (x.code === 422) erreur("Vérifiez votre adresse e-mail.");
      else if (retrait) erreur("Cela n'a pas marché. Vérifiez votre connexion, puis réessayez.");
      else fin("Votre e-mail n'a pas pu être enregistré. Vous pouvez entrer quand même : nous vous le redemanderons la prochaine fois.", "Entrer dans l'appli");
    }
    b.disabled = false;
  });
  // Quelqu'un qui a déjà un compte est déjà passé par ici sur un autre appareil : il entre. Un compte tout neuf ne remplace pas la question.
  addEventListener("mister-connecte", (e) => { $("#sondCompte").hidden = true; if (verrou && !e.detail.nouveau) { ecrire(DONNE, "1"); entrer(); } });
  // Réglages : se retirer des e-mails (nouvelles et liste d'attente).
  $("#btnRetraitMail").onclick = () => { $("#reglages").close(); seul = false; retrait = true; etape(2); ouvrirDlg("#sondDlg"); };
  // Dès l'ouverture, par-dessus l'accueil. L'ancienne adresse mène à la nouvelle, qui demandera ; qui a déjà répondu passe à l'e-mail.
  function poser() {
    if (lire(DONNE) || !navigator.onLine || /\.hostingersite\.com$/.test(location.hostname)) return;
    const deja = lire(FAIT); choix = deja === "passe" ? "" : deja || "";
    verrou = true; retrait = false; etape(!choix ? 1 : niveau() ? 2 : "niveau"); ouvrirDlg("#sondDlg");
  }
  // Déjà entré avant cette question : elle est posée une seule fois, seule, et peut être passée. Jamais par-dessus une autre fenêtre.
  function demanderNiveau() {
    if (!lire(DONNE) || lire(NIV) || document.querySelector("dialog[open]")) return;
    seul = true; retrait = false; etape("niveau"); ouvrirDlg("#sondDlg");
  }
  addEventListener("load", () => {
    for (const [k, quoi] of [[ATTENTE, "usage"], [ATTENTE_N, "niveau"]]) { const a = lire(k); if (a && a !== "x") compter(quoi, a); }
    poser(); setTimeout(demanderNiveau, 1200);
  }, { once: true });
}
