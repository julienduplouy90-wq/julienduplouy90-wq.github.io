"use strict";
/* « Donner mon avis » : une idée, un problème ou un mot gentil, envoyé au tableau de bord (attente.php, quoi: "avis").
   Partent avec le message : la page ouverte, la version et le genre d'appareil, dits sous le formulaire. L'e-mail est facultatif.
   Un envoi raté ne perd rien : le texte reste dans la fenêtre. */
function creerRetour({ $, ouvrirDlg }) {
  const D = $("#retDlg"), T = $("#retTexte"), VERSION = (document.querySelector('script[src^="retour.js"]')?.src.match(/v=(\d+)/) || [])[1] || "";
  const AIDES = { idee: "Ce que vous aimeriez avoir ou changer…", probleme: "Ce que vous faisiez, et ce qui n'a pas marché…", merci: "Ce qui vous plaît…" };
  const genre = () => D.querySelector('[name="retGenre"]:checked')?.value || "";
  const erreur = (t) => { $("#retErreur").textContent = t; $("#retErreur").hidden = !t; };
  const appareil = () => !matchMedia("(pointer: coarse)").matches ? "ordinateur" : Math.min(screen.width, screen.height) < 600 ? "telephone" : "tablette";
  function ouvrir() { $("#retForm").hidden = false; $("#retFini").hidden = true; erreur(""); if ($("#reglages").open) $("#reglages").close(); ouvrirDlg("#retDlg"); }
  document.querySelectorAll("[data-retour]").forEach((b) => { b.onclick = ouvrir; });
  D.addEventListener("change", () => { T.placeholder = AIDES[genre()] || "Écrivez ici…"; });
  $("#retFermer").onclick = $("#retCroix").onclick = () => D.close();
  D.querySelector("form").addEventListener("submit", async (e) => {
    e.preventDefault(); const b = $("#retOk"); if ($("#retForm").hidden || b.disabled) return;
    const texte = T.value.trim(), email = $("#retMail").value.trim();
    if (texte.length < 3) { erreur("Écrivez votre message, même court."); return T.focus(); }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { erreur("Vérifiez votre adresse e-mail, ou laissez la case vide."); return $("#retMail").focus(); }
    erreur(""); b.disabled = true; b.textContent = "Envoi…"; let code = 0;
    try { code = (await fetch("attente.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ quoi: "avis", genre: genre(), texte, email, ou: document.querySelector(".onglet.actif")?.dataset.v || "plan", v: VERSION, appareil: appareil(), site: $("#retSite").value }) })).status; } catch { /* hors ligne */ }
    b.disabled = false; b.textContent = "Envoyer";
    if (code !== 200) return erreur(code === 429 ? "Vous avez déjà envoyé plusieurs messages. Réessayez dans une heure : votre texte reste ici." : code === 0 ? "Pas de réseau. Votre texte reste ici : réessayez une fois connecté." : "Cela n'a pas marché. Votre texte reste ici : réessayez dans un instant.");
    $("#retFini").textContent = email ? "Merci ! Votre message est bien arrivé. Nous vous répondrons par e-mail si besoin." : "Merci ! Votre message est bien arrivé.";
    T.value = ""; D.querySelectorAll('[name="retGenre"]').forEach((x) => { x.checked = false; }); T.placeholder = "Écrivez ici…";
    $("#retForm").hidden = true; $("#retFini").hidden = false; $("#retFermer").focus();
  });
}
