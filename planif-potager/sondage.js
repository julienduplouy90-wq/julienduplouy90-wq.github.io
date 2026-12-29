"use strict";
/* Entrée dans l'appli (obligatoire depuis la v106, demande de l'utilisateur) : la question « Votre potager, c'est pour… »,
   celle du niveau (débutant, intermédiaire, avancé ; demande du 2026-12-27, v126), puis l'e-mail et la case « J'accepte de recevoir… », obligatoire aussi (choix de l'utilisateur :
   une seule liste, « nouvelles » dans attente.php, sans tri). La case n'est jamais cochée d'avance, et on peut se retirer
   dans les Réglages sans perdre l'accès. La fenêtre ne se ferme pas avant, et revient à chaque ouverture.
   Compte obligatoire depuis la v132 (demande de l'utilisateur, 2026-12-28) : l'e-mail donné, on entre tout de suite (v133, demande du même jour) ; un code part
   pendant ce temps, et un rappel reste en haut de l'appli jusqu'à ce qu'il soit tapé (compte.js). Déjà entré sans compte : seul l'e-mail est redemandé.
   Sans réseau ou serveur en panne : on laisse entrer, et on redemande à la visite suivante. Au jardin, l'appli doit s'ouvrir. */
function creerSondage({ $, info, ouvrirDlg, compte, retenu }) {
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
    const ancien = !!lire(DONNE); // déjà entré avant le compte obligatoire, ou déconnecté : l'accord est déjà donné
    $("#sondAccordL").hidden = retrait || ancien; $("#sondTitre2").textContent = retrait ? "Ne plus recevoir d'e-mails" : ancien ? "Votre compte pour entrer" : "Créez votre compte gratuit";
    $("#sondTxt2").textContent = ancien ? "Votre potager est toujours là. Avec un compte, il est aussi gardé en ligne : vous le retrouvez si vous changez d'appareil. Nous vous envoyons un code par e-mail pour le valider." : "Votre potager est gardé en ligne : vous le retrouvez sur tous vos appareils. Nous vous envoyons un code par e-mail pour valider le compte.";
    $("#sondTxt2").hidden = retrait; $("#sondOk").textContent = libelle(); $("#sondNon").hidden = !retrait;
  }
  const libelle = () => (retrait ? "Retirer mon adresse" : compte.connecte() ? "Entrer dans l'appli" : "Créer mon compte");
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
    const accord = !retrait && !lire(DONNE);
    if (accord && !$("#sondAccord").checked) { erreur("Cochez la case pour entrer dans l'appli."); return $("#sondAccord").focus(); }
    b.disabled = true;
    try {
      if (retrait || accord) await envoyer(retrait ? { quoi: "retrait", email } : { quoi: "nouvelles", email, choix, niveau: niveau(), accord: true, site: $("#sondSite").value });
      if (retrait) { $("#sondEmail").value = ""; fin("C'est fait : votre adresse est effacée, vous ne recevrez plus aucun e-mail de Mister Potager."); }
      else {
        ecrire(DONNE, "1"); entrer();
        if (!compte.connecte()) compte.inscrire(email, $("#sondSite").value); // le code part pendant qu'on entre
      }
      $("#sondAccord").checked = false;
    } catch (x) {
      if (x.code === 422) erreur("Vérifiez votre adresse e-mail.");
      else if (retrait) erreur("Cela n'a pas marché. Vérifiez votre connexion, puis réessayez.");
      else fin("Votre e-mail n'a pas pu être enregistré. Vous pouvez entrer quand même : nous vous le redemanderons la prochaine fois.", "Entrer dans l'appli");
    }
    b.disabled = false; b.textContent = libelle();
  });
  // Connecté : on entre. Un compte tout neuf créé par « J'ai déjà un compte » ne remplace pas les questions.
  addEventListener("mister-connecte", (e) => { $("#sondCompte").hidden = true; $("#sondOk").textContent = libelle(); if (verrou && (lire(DONNE) || !e.detail.nouveau)) { ecrire(DONNE, "1"); entrer(); } });
  // Réglages : se retirer des e-mails (nouvelles et liste d'attente).
  $("#btnRetraitMail").onclick = () => { $("#reglages").close(); seul = false; retrait = true; etape(2); ouvrirDlg("#sondDlg"); };
  // Dès l'ouverture, par-dessus l'accueil. L'ancienne adresse mène à la nouvelle, qui demandera ; qui a déjà répondu passe à l'e-mail.
  function poser() {
    if (retenu() || window.DEMO3D || lire(DONNE) === "x" || (lire(DONNE) && (compte.connecte() || compte.aValider())) || !navigator.onLine || /\.hostingersite\.com$/.test(location.hostname)) return;
    const deja = lire(FAIT); choix = deja === "passe" ? "" : deja || "";
    verrou = true; retrait = false; etape(lire(DONNE) ? 2 : !choix ? 1 : niveau() ? 2 : "niveau"); $("#sondEmail").value = compte.adresse(); ouvrirDlg("#sondDlg");
  }
  // Déjà entré avant cette question : elle est posée une seule fois, seule, et peut être passée. Jamais par-dessus une autre fenêtre.
  function demanderNiveau() {
    if (!lire(DONNE) || lire(NIV) || document.querySelector("dialog[open]")) return;
    seul = true; retrait = false; etape("niveau"); ouvrirDlg("#sondDlg");
  }
  /* Venu avec une adresse (page de présentation) : on dessine d'abord son jardin, les questions et l'e-mail viennent ensuite pour le garder
     (demande de l'utilisateur, 2026-12-29). app.js envoie « mister-adresse-finie » quand le terrain est posé, ou abandonné. */
  addEventListener("mister-adresse-finie", (e) => {
    if (e.detail) { const P = e.detail === "potager"; $("#sondTitre").textContent = `${P ? "Un premier potager est planté chez vous." : "Votre jardin est dessiné."} Votre potager, c'est pour…`; $("#sondAvant").textContent = P ? "Deux questions et votre e-mail, pour garder ce plan et tout changer à votre goût." : "Deux questions et votre e-mail, pour garder ce plan et y placer vos légumes."; }
    poser(); setTimeout(demanderNiveau, 1200);
  });
  addEventListener("load", () => {
    for (const [k, quoi] of [[ATTENTE, "usage"], [ATTENTE_N, "niveau"]]) { const a = lire(k); if (a && a !== "x") compter(quoi, a); }
    poser(); setTimeout(demanderNiveau, 1200);
  }, { once: true });
}
