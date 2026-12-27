"use strict";
/* Qui est là en ce moment (tableau de bord, attente.php) : « une page ouverte, sur tel écran ». Sert à l'appli et au site de présentation.
   Le numéro est tiré au hasard à chaque ouverture et n'est enregistré nulle part sur l'appareil : rien ne relie deux visites, ni un e-mail.
   Rien n'est envoyé quand la page est cachée, sans geste depuis 5 minutes, ou sur un appareil du propriétaire (complete.js). */
{
  const URL_P = new URL("attente.php", document.currentScript.src).href, APPLI = !!document.querySelector(".onglets"), REPOS = 5 * 60e3;
  const FENETRES = { sondDlg: "question", accueil: "accueil", suiteDlg: "creation", vue3dDlg: "3d", compteDlg: "compte", reglages: "reglages", depDlg: "depenses", compDlg: "complete", jeuDlg: "progression", potDlg: "potagers", faireDlg: "creation", recolteDlg: "recolte", ditDlg: "voix", ficheDlg: "fiche", retDlg: "avis" };
  const id = [...crypto.getRandomValues(new Uint8Array(8))].map((x) => x.toString(16).padStart(2, "0")).join("");
  let minuterie = 0, geste = Date.now(), dit = "", quand = 0, dans = 20;
  const muet = () => { try { return navigator.webdriver || top !== self || window.DEMO3D || !/^http/.test(location.protocol) || /\.hostingersite\.com$/.test(location.hostname) || localStorage.getItem("planif-potager-moi") === "1"; } catch { return true; } };
  // L'écran sous les yeux : la fenêtre ouverte si elle compte, sinon l'onglet.
  function ou() {
    if (!APPLI) return "site";
    for (const d of [...document.querySelectorAll("dialog[open]")].reverse()) if (FENETRES[d.id]) return FENETRES[d.id];
    return document.querySelector(".onglet.actif")?.dataset.v || "plan";
  }
  const corps = (x) => JSON.stringify({ id, ...x });
  async function signaler() {
    clearTimeout(minuterie); if (document.hidden || muet() || Date.now() - geste > REPOS) return partir();
    dit = ou(); quand = Date.now(); minuterie = setTimeout(signaler, dans * 1000);
    try { const r = await fetch(URL_P, { method: "POST", headers: { "Content-Type": "application/json" }, body: corps({ quoi: "la", ou: dit }) }), x = r.ok ? await r.json() : {}; if (x.dans >= 10 && x.dans <= 300) dans = x.dans; } catch { /* hors ligne : au prochain tour */ }
  }
  function partir() { clearTimeout(minuterie); if (!dit) return; dit = ""; try { navigator.sendBeacon(URL_P, new Blob([corps({ quoi: "parti" })], { type: "application/json" })); } catch { /* le serveur l'oubliera tout seul */ } }
  // Changement d'écran : dit tout de suite, mais jamais plus d'une fois toutes les 3 secondes.
  function bouger() { if (!dit || ou() === dit) return; clearTimeout(minuterie); minuterie = setTimeout(signaler, Math.max(300, quand + 3000 - Date.now())); }
  function demarrer() {
    signaler(); document.addEventListener("visibilitychange", () => { if (document.hidden) partir(); else { geste = Date.now(); signaler(); } });
    addEventListener("pagehide", partir); addEventListener("pageshow", (e) => { if (e.persisted) signaler(); });
    for (const t of ["pointerdown", "keydown", "scroll", "wheel"]) addEventListener(t, () => { geste = Date.now(); if (!dit) signaler(); }, { passive: true, capture: true });
    if (APPLI) { const o = new MutationObserver(bouger); document.querySelectorAll("dialog").forEach((d) => o.observe(d, { attributes: true, attributeFilter: ["open"] })); document.querySelectorAll(".onglet").forEach((d) => o.observe(d, { attributes: true, attributeFilter: ["class"] })); }
  }
  if (document.readyState === "complete") demarrer(); else addEventListener("load", demarrer, { once: true });
}
