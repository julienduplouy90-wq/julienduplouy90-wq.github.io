"use strict";
/* Compte et sauvegarde en ligne (compte.php). Demandé à l'entrée depuis la v132 (sondage.js) ; tant que le code n'est pas tapé, un rappel reste en haut de l'app (rappel()).
   Ce qui part en ligne : tous les potagers de l'appareil (plan, carnet de récolte, historique, notes), tels qu'ils sont
   enregistrés dans le navigateur, et leur photo vue du ciel, envoyée à part et une seule fois (photos()).
   Synchronisation : rien n'est jamais écrasé sans prévenir. Si deux appareils ont changé, les deux versions sont gardées
   (la seconde sous un nom « (version du …) ») et la personne choisit celle à supprimer. Hors ligne, l'app continue ;
   l'envoi se fait au retour du réseau.
   Déménagement : l'ancienne adresse envoie tout droit vers NOUVELLE_ADRESSE, avec ses potagers (le navigateur
   garde les potagers par adresse : ils ne suivent pas d'eux-mêmes). Ils voyagent dans l'adresse après le « # », jamais envoyés
   à un serveur, et restent aussi à l'ancienne adresse. Sans potager, on passe directement à la nouvelle. */
const NOUVELLE_ADRESSE = "https://misterpotager.com/app/"; // depuis le 2026-12-26 ; l'ancienne adresse est en .hostingersite.com

function creerCompte({ $, esc, info, demander, ouvrirDlg }) {
  const CLE = "planif-potager-v2", CLE_TOUS = "planif-potager-tous", ETAT = "planif-potager-compte", FLASH = "planif-potager-compte-msg";
  const lireJ = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } };
  const ecrireJ = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  let st = lireJ(ETAT, null); // { email, jeton, version, signature, maj }
  const garder = () => ecrireJ(ETAT, st);

  /* ---------- Les potagers de l'appareil, en un seul paquet ---------- */
  function paquet() {
    const actif = lireJ(CLE, null), tous = (lireJ(CLE_TOUS, []) || []).filter((x) => x && x.pid && x.etat);
    const m = new Map(tous.map((x) => [x.pid, x.etat]));
    if (actif && actif.pid && !actif.exemple) m.set(actif.pid, actif); // l'enregistrement habituel fait foi pour le potager affiché
    return { v: 1, actif: actif && !actif.exemple ? actif.pid : null, tous: [...m].sort((a, b) => a[0] - b[0]).map(([pid, etat]) => ({ pid, etat })) };
  }
  // Contenu comparable : l'app renumérote ses éléments (« id ») à chaque ouverture, sans que rien ne change pour la personne.
  // L'ordre des champs peut aussi changer d'une ouverture à l'autre : on les range par ordre alphabétique.
  // La façon de regarder le plan (dessin, photo, les deux) n'est pas une modification : sinon, toucher ce bouton sur deux appareils créerait une copie.
  const VUE = ["vu", "seule", "glisse"], contenu = (x, avecVue) => JSON.stringify(x, (k, v) => (k === "id" ? undefined : k === "calque" && v && !avecVue ? Object.fromEntries(Object.keys(v).filter((c) => !VUE.includes(c)).sort().map((c) => [c, v[c]])) : v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((c) => [c, v[c]])) : v));
  // Empreinte courte du contenu, pour savoir si quelque chose a changé depuis la dernière synchronisation.
  function signature(p, avecVue) { const t = contenu(p.tous, avecVue); let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + "." + t.length; }
  const vide = (p) => !p || !p.tous || !p.tous.length;
  // Pose un paquet sur l'appareil, puis recharge l'app (elle relit tout au démarrage).
  // « pose » : ce que la synchronisation retient, seulement une fois le paquet vraiment écrit ici.
  function poser(p, message, pose) {
    const tous = p.tous || [], actif = tous.find((x) => x.pid === p.actif) || tous[tous.length - 1];
    if (!actif) return true;
    if (!ecrireJ(CLE_TOUS, tous.filter((x) => x.pid !== actif.pid)) || !ecrireJ(CLE, { ...actif.etat, pid: actif.pid })) { info("Pas assez de place sur cet appareil pour les potagers en ligne."); return false; }
    if (message) try { sessionStorage.setItem(FLASH, message); } catch { /* rien */ }
    if (st) { Object.assign(st, pose, { resigner: true }); garder(); } // l'app peut réécrire ses données à sa façon au démarrage : l'empreinte se reprend après
    location.reload(); return true;
  }
  const memePlan = (a, b) => contenu({ ...a, titre: 0, pid: 0 }) === contenu({ ...b, titre: 0, pid: 0 }), VERSION = / \(version du [^)]*\)$/, nomDe = (e) => (e.titre || "Mon potager").replace(VERSION, "");
  // Deux versions ont changé : on garde tout. Même potager modifié des deux côtés : celui de l'autre côté devient une copie.
  function fusion(a, b) {
    const m = new Map((a.tous || []).map((x) => [x.pid, x.etat])); let n = 0, pid = Math.max(Date.now(), ...[...m.keys()].map((k) => k + 1));
    const quand = new Date().toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
    for (const x of b.tous || []) {
      if (!m.has(x.pid)) { m.set(x.pid, x.etat); continue; }
      if (contenu(m.get(x.pid)) === contenu(x.etat)) continue;
      if ([...m.values()].some((e) => VERSION.test(e.titre || "") && nomDe(e) === nomDe(x.etat) && memePlan(e, x.etat))) continue; // copie déjà gardée : l'app avait été fermée avant de la poser ici
      m.set(pid, { ...x.etat, pid, titre: `${nomDe(x.etat)} (version du ${quand})`.slice(0, 60) }); pid++; n++;
    }
    return { p: { v: 1, actif: b.actif ?? a.actif, tous: [...m].sort((x, y) => x[0] - y[0]).map(([pid, etat]) => ({ pid, etat })) }, doubles: n };
  }

  /* ---------- Serveur ---------- */
  async function appel(x) {
    const r = await fetch("compte.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(x) });
    let j = {}; try { j = await r.json(); } catch { /* rien */ }
    return { code: r.status, ...j };
  }
  function oublier(msg, garderMail) { if (garderMail && st) adresseVue = st.email; st = null; garder(); dessiner(); if (msg) info(msg); }

  let enCours = false, enPose = false, etatTxt = "";
  async function synchro(force) {
    if (!st || enCours || enPose) return;
    if (!navigator.onLine) { etatTxt = "Hors ligne : l'envoi se fera au retour du réseau."; return dessiner(); }
    enCours = true;
    try {
      for (let essai = 0; essai < 2; essai++) {
        const s = await appel({ quoi: "lire", jeton: st.jeton });
        if (s.code === 401) return oublier("Vous avez été déconnecté. Touchez « Connexion » pour retrouver vos potagers.", true);
        if (!s.ok) throw new Error(s.code);
        st.mdp = !!s.mdp;
        const local = paquet(), sigL = signature(local), distant = s.donnees && Array.isArray(s.donnees.tous) ? s.donnees : null;
        const premiere = st.version === undefined || st.version === null;
        const localChange = premiere || sigL !== st.signature, distantChange = premiere ? !vide(distant) : s.version !== st.version;
        let aEnvoyer = null, aPoser = null, message = "";
        if (!distantChange && !localChange) { /* à jour */ }
        else if (!distantChange) aEnvoyer = local;
        else if (!localChange || vide(local)) { aPoser = distant; message = "Vos potagers sont à jour depuis votre compte ✔"; }
        else if (distant && signature(distant) === sigL) { /* même contenu des deux côtés */ }
        else { const f = fusion(distant, local); aEnvoyer = f.p; aPoser = f.doubles ? f.p : (vide(distant) ? null : f.p); message = f.doubles ? `Un potager avait changé sur deux appareils : les deux versions sont gardées (« version du … »). Supprimez celle dont vous ne voulez plus.` : "Vos potagers de cet appareil et ceux du compte sont réunis ✔"; }
        let version = s.version;
        if (aEnvoyer) {
          const w = await appel({ quoi: "ecrire", jeton: st.jeton, donnees: aEnvoyer, base: s.version });
          if (w.code === 409) continue; // un autre appareil vient d'écrire : on recommence avec sa version
          if (w.code === 401) return oublier("Vous avez été déconnecté. Touchez « Connexion » pour vous reconnecter.", true);
          if (w.code === 413) { etatTxt = "Trop de données pour la sauvegarde en ligne."; return dessiner(); }
          if (!w.ok) throw new Error(w.code);
          version = w.version; st.maj = w.maj;
        } else st.maj = s.maj;
        const pose = { version, signature: signature(aPoser || aEnvoyer || local) };
        etatTxt = ""; dessiner();
        // Rien n'est retenu avant la pose : si l'app est fermée d'ici là, ou le potager modifié, on reprend la comparaison depuis le début.
        if (aPoser) { enPose = true; return attendreCalme(() => { if (!st) { enPose = false; return; } if (signature(paquet()) !== sigL) { enPose = false; return void setTimeout(synchro, 0); } if (poser(aPoser, message, pose)) return; etatTxt = "Pas assez de place sur cet appareil pour les potagers en ligne."; dessiner(); }); }
        Object.assign(st, pose); garder();
        if (force) info("Sauvegardé en ligne ✔");
        photos(s.photos || {});
        return;
      }
    } catch { etatTxt = "La sauvegarde en ligne n'a pas répondu. Nouvel essai bientôt."; dessiner(); }
    finally { enCours = false; }
  }
  /* Les photos vues du ciel : celle qui manque au compte part d'ici, celle qui manque ici en arrive. « v » reconnaît une image. */
  const versionDe = (d) => (d ? +d.slice(0, d.indexOf("|")) : 0), reglees = new Set(), PHOTO = /^\d+\|data:image\/jpeg;base64,[\w+/=]+$/; let enPhotos = false;
  async function photos(la) {
    if (enPhotos || !st) return; enPhotos = true; const jeton = st.jeton;
    try {
      const L = paquet().tous.filter((x) => x.etat.calque?.v).map((x) => ({ pid: x.pid, v: x.etat.calque.v }));
      for (const { pid, v } of L) {
        const quoi = `${jeton}|${pid}|${v}|${la[pid]}`; if (reglees.has(quoi)) continue;
        let d = lireT(photoDe(pid));
        if (versionDe(d) !== v) { // pas ici : un autre potager de l'appareil a la même (copie), ou le compte
          const jumeau = L.find((x) => x.pid !== pid && x.v === v && versionDe(lireT(photoDe(x.pid))) === v), source = Object.keys(la).find((k) => la[k] === v);
          d = jumeau ? lireT(photoDe(jumeau.pid)) : source ? (await appel({ quoi: "photo-lire", jeton, pid: +source })).photo : null;
          if (!d) continue; // nulle part encore : on regardera à la prochaine sauvegarde
          if (st?.jeton !== jeton) return;
          if (!PHOTO.test(d) || versionDe(d) !== v) { reglees.add(quoi); continue; }
          const avant = lireT(photoDe(pid)); // une photo ne doit pas prendre la place qu'il faut pour continuer à travailler
          try { localStorage.setItem(photoDe(pid), d); localStorage.setItem("planif-potager-essai", "x".repeat(4e5)); } catch { try { localStorage.removeItem(photoDe(pid)); if (avant) localStorage.setItem(photoDe(pid), avant); } catch { /* rien */ } reglees.add(quoi); continue; } finally { localStorage.removeItem("planif-potager-essai"); }
          dispatchEvent(new CustomEvent("mister-photo", { detail: { pid } }));
        }
        if (la[pid] !== v) { const r = await appel({ quoi: "photo-ecrire", jeton, pid, photo: d }); if (!r.ok && r.code !== 413 && r.code !== 422) continue; }
        reglees.add(quoi);
      }
    } catch { /* pas de réseau : à la prochaine sauvegarde */ } finally { enPhotos = false; }
  }
  // On ne recharge pas l'app sous les doigts de quelqu'un qui remplit une fenêtre.
  function attendreCalme(f) { if (document.querySelector(`dialog[open]:not(#reglages)${etape === "mdp" ? "" : ":not(#compteDlg)"}:not(#accueil.ecran)`) || document.hidden) return setTimeout(() => attendreCalme(f), 2000); f(); }

  /* ---------- La fenêtre « Se connecter » / « Mon compte », ouverte par tout bouton data-compte ---------- */
  // Le temps d'aller lire l'e-mail, le téléphone peut fermer l'appli : on retient qu'un code est attendu (il vaut 1 h).
  const VALIDER = "planif-potager-a-valider", ATTEND = "planif-potager-code", attendu = lireJ(ATTEND, null), encore = attendu && attendu.email && Date.now() - attendu.t < 3600000;
  let etape = encore ? "code" : "adresse", adresseVue = encore ? attendu.email : "";
  const quandTxt = (iso) => iso ? new Date(iso).toLocaleString("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : "";
  function dessiner() {
    const Z = $("#compteZone"); if (!Z) return;
    $("#btnCompte span").textContent = st ? "Compte" : "Connexion"; $("#btnCompte").classList.toggle("oui", !!st); $("#btnCompte").title = st ? `Mon compte : ${st.email}` : "Se connecter ou créer un compte";
    $("#regCompte").textContent = st ? "Mon compte" : "Se connecter ou créer un compte"; $("#compteFermer").hidden = !!st && etape === "mdp"; $("#compteTitre").textContent = st ? "Mon compte" : "Se connecter";
    if (st && etape === "mdp") { // choisir son mot de passe ; la sauvegarde en cours ne doit pas effacer ce qui est tapé
      $("#compteTitre").textContent = "Votre mot de passe"; if ($("#compteNeuf")) return;
      Z.innerHTML = `<p>${st.mdp ? "Vous pouvez en choisir un nouveau. Vos autres appareils devront alors se reconnecter." : "Choisissez-en un : la prochaine fois, vous entrerez sans attendre d'e-mail."}</p>
        <input type="email" class="piege" autocomplete="username" value="${esc(st.email)}" tabindex="-1" aria-hidden="true" readonly>
        <label>Mot de passe, 8 caractères ou plus<span class="mdp"><input type="password" id="compteNeuf" autocomplete="new-password" maxlength="72" autocapitalize="none"><button type="button" class="lien" data-c="voir">Voir</button></span></label>
        <p class="alerte" id="compteErreur" role="alert" hidden></p>
        <div class="actions"><button type="submit" class="btn plein" data-c="mdp">Enregistrer</button><button type="button" class="lien" data-c="plus-tard">${st.mdp ? "Garder l'ancien" : "Plus tard"}</button></div>`;
      return;
    }
    if (st) {
      Z.innerHTML = `<p>Connecté : <b>${esc(st.email)}</b></p><p class="note" role="status">${esc(etatTxt || (st.maj ? "Sauvegardé en ligne le " + quandTxt(st.maj) + "." : "Première sauvegarde en cours…"))}</p>
        <div class="actions"><button type="button" class="btn" data-c="synchro">Sauvegarder maintenant</button><button type="button" class="btn" data-c="choisir">${st.mdp ? "Changer mon mot de passe" : "Choisir un mot de passe"}</button><button type="button" class="btn" data-c="exporter">Télécharger mes données</button><button type="button" class="btn" data-c="sortir">Me déconnecter</button></div>
        <button type="button" class="lien rouge" data-c="supprimer">Supprimer mon compte et mes données en ligne</button>`;
      return;
    }
    Z.innerHTML = etape === "code"
      ? `<p>Code envoyé à <b>${esc(adresseVue)}</b></p>
        <div class="spam" role="status"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5 22 20.5H2z"/><path d="M12 10v4.5M12 17.6v.1"/></svg><div><b>Regardez dans vos spams</b><p>Le code y arrive souvent. Ouvrez le dossier « Spam » ou « Indésirables » de votre messagerie.</p><p>Une fois trouvé, touchez « Non spam » : cela aide les prochains à arriver au bon endroit.</p></div></div>
        <p>Le message s'appelle « Votre code Mister Potager ». Le code est dans son titre et marche pendant 1 heure.</p>
        <label>Code reçu par e-mail<input id="compteCode" inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="123456"></label>
        <p class="alerte" id="compteErreur" role="alert" hidden></p>
        <div class="actions"><button type="submit" class="btn plein" data-c="entrer">Me connecter</button><button type="button" class="lien" data-c="autre">Retour, ou renvoyer un code</button></div>
        <p class="aide-mail"><b>Toujours pas de code ? Écrivez-nous</b><a href="mailto:contact@misterpotager.com">contact@misterpotager.com</a></p>`
      : `<p>Vos potagers vous suivent sur le téléphone et l'ordinateur.</p>
        <label>Votre e-mail<input type="email" id="compteMail" autocomplete="username" inputmode="email" maxlength="200" placeholder="vous@exemple.fr" value="${esc(adresseVue)}"></label>
        <label>Mot de passe<span class="mdp"><input type="password" id="compteMdp" autocomplete="current-password" maxlength="72" autocapitalize="none"><button type="button" class="lien" data-c="voir">Voir</button></span></label>
        <input type="text" id="compteSite" class="piege" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="alerte" id="compteErreur" role="alert" hidden></p>
        <button type="submit" class="btn plein" data-c="entrer-mdp">Me connecter</button>
        <div class="sinon"><p><b>Première fois, ou mot de passe oublié ?</b> Écrivez votre e-mail ci-dessus, puis :</p><button type="button" class="btn" data-c="code">Recevoir un code par e-mail</button></div>
        <p class="note">Le compte est gratuit. Vous pouvez le supprimer quand vous voulez.</p>`;
  }
  // parCode : première fois ou mot de passe oublié, c'est le moment d'en choisir un.
  function connecter(email, r, parCode) {
    st = { email: email.toLowerCase(), jeton: r.jeton, version: null, signature: "", mdp: !!r.mdp }; garder(); etape = parCode ? "mdp" : "adresse"; adresseVue = ""; ecrireJ(ATTEND, null); ecrireJ(VALIDER, null); rappel();
    etatTxt = "Première sauvegarde en cours…"; dessiner(); info(r.nouveau ? "Compte créé ✔ Vos potagers partent en ligne." : "Connecté ✔");
    dispatchEvent(new CustomEvent("mister-connecte", { detail: { nouveau: !!r.nouveau } }));
    return synchro();
  }
  // Un code part vers cette adresse. 1 : parti, l'écran du code s'affiche. Sinon, la réponse du serveur (0 : pas de réseau).
  async function demanderCode(email, site) {
    let r; try { r = await appel({ quoi: "code", email, site }); } catch { r = { code: 0 }; }
    if (r.ok) { adresseVue = email; etape = "code"; ecrireJ(ATTEND, { email, t: Date.now() }); if (lireJ(VALIDER, null)) ecrireJ(VALIDER, email); dessiner(); }
    return r;
  }
  /* Inscrit, compte pas encore validé : on se sert de l'appli, le potager reste sur l'appareil, et un rappel attend le code. */
  let envoi = "";
  const codeAttendu = () => { const a = lireJ(ATTEND, null); return !!(a && a.email && Date.now() - a.t < 3600000); };
  function rappel() {
    const m = !st && lireJ(VALIDER, null); $("#valider").hidden = !m; if (!m) return;
    const parti = codeAttendu(), b = $("#validerOk");
    $("#validerTxt").textContent = envoi === "part" ? `Nous envoyons un code à ${m}…` : parti ? `Tapez le code envoyé à ${m}. Il est souvent dans les spams.` : envoi === "rate" ? "Le code n'a pas pu partir. Votre potager reste sur cet appareil en attendant." : "Votre potager n'est que sur cet appareil. Un code par e-mail, et il est aussi gardé en ligne.";
    b.textContent = parti ? "Taper mon code" : "Recevoir un code"; b.disabled = envoi === "part";
  }
  async function envoyerRappel(email, site) {
    envoi = "part"; rappel(); const r = await demanderCode(email, site); envoi = r.ok ? "" : "rate"; rappel();
    if (!r.ok) info(r.code === 429 ? "Trop de demandes : réessayez dans une heure." : r.code === 0 ? "Pas de réseau : réessayez une fois connecté." : "Le code n'a pas pu partir. Réessayez plus tard.");
    return r.ok;
  }
  $("#validerOk").onclick = async () => { const m = lireJ(VALIDER, ""); if (codeAttendu()) { if (etape !== "code") { etape = "code"; adresseVue = lireJ(ATTEND, null).email; } dessiner(); voirCode(); } else if (await envoyerRappel(m, "")) voirCode(); };
  function voirCode() { if (!$("#compteDlg").open) ouvrirDlg("#compteDlg"); $("#compteDlg").scrollTop = 0; if (matchMedia("(pointer: coarse)").matches) document.activeElement?.blur(); else $("#compteCode")?.focus(); } // au doigt, le clavier cacherait « Regardez dans vos spams »
  $("#compteDlg").addEventListener("close", () => { if (etape === "mdp") { etape = "adresse"; dessiner(); } });
  const erreur = (t) => { const e = $("#compteErreur"); if (e) { e.textContent = t; e.hidden = false; } };
  async function action(c, b) {
    if (c === "code") {
      const email = $("#compteMail").value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return erreur("Vérifiez votre adresse e-mail.");
      const dit = b.textContent; b.disabled = true; b.textContent = "Envoi en cours…"; // le serveur d'e-mails répond en 10 à 15 s
      const r = await demanderCode(email, $("#compteSite").value); b.disabled = false; b.textContent = dit;
      if (r.ok) return voirCode();
      return erreur(r.code === 429 ? "Trop de demandes : réessayez dans une heure." : r.code === 422 ? "Vérifiez votre adresse e-mail." : r.code === 0 ? "Pas de réseau : réessayez une fois connecté." : "L'e-mail n'a pas pu partir. Réessayez plus tard.");
    }
    if (c === "voir") { const i = b.parentElement.querySelector("input"), vu = i.type === "password"; i.type = vu ? "text" : "password"; b.textContent = vu ? "Cacher" : "Voir"; return i.focus(); }
    if (c === "entrer-mdp") {
      const email = $("#compteMail").value.trim(), mdp = $("#compteMdp").value;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return erreur("Vérifiez votre adresse e-mail.");
      if (!mdp) return erreur("Écrivez votre mot de passe. Si vous n'en avez pas encore, recevez un code.");
      b.disabled = true; let r; try { r = await appel({ quoi: "entrer-mdp", email, mdp }); } catch { r = { code: 0 }; } b.disabled = false;
      if (!r.ok) return erreur(r.code === 429 ? "Trop d'essais : attendez une heure, ou recevez un code." : r.code === 0 ? "Pas de réseau : réessayez une fois connecté." : r.code === 403 ? "E-mail ou mot de passe incorrect. Si vous n'avez pas encore choisi de mot de passe, recevez un code." : "Cela n'a pas marché. Réessayez dans un instant.");
      return connecter(email, r);
    }
    if (c === "choisir") { etape = "mdp"; dessiner(); return $("#compteNeuf").focus(); }
    if (c === "plus-tard") { etape = "adresse"; return dessiner(); }
    if (c === "mdp") {
      const mdp = $("#compteNeuf").value; if ([...mdp].length < 8) return erreur("Il faut au moins 8 caractères.");
      b.disabled = true; let r; try { r = await appel({ quoi: "mdp", jeton: st.jeton, mdp }); } catch { r = { code: 0 }; } b.disabled = false;
      if (r.code === 401) { etape = "adresse"; return oublier("Vous avez été déconnecté. Touchez « Connexion » pour vous reconnecter."); }
      if (!r.ok) return erreur(r.erreur === "facile" ? "Trop facile à deviner : choisissez-en un autre." : r.erreur === "long" ? "Trop long : 72 caractères au plus, sans caractère spécial rare." : r.code === 0 ? "Pas de réseau : réessayez une fois connecté." : "Cela n'a pas marché. Réessayez dans un instant.");
      st.mdp = true; garder(); etape = "adresse"; dessiner(); return info(r.change ? "Mot de passe changé ✔ Vos autres appareils devront se reconnecter." : "Mot de passe enregistré ✔");
    }
    if (c === "autre") { etape = "adresse"; ecrireJ(ATTEND, null); rappel(); return dessiner(); }
    if (c === "entrer") {
      const code = $("#compteCode").value.replace(/\D/g, "");
      if (code.length !== 6) return erreur("Le code a 6 chiffres.");
      b.disabled = true; let r; try { r = await appel({ quoi: "entrer", email: adresseVue, code }); } catch { r = { code: 0 }; } b.disabled = false;
      if (!r.ok) return erreur(r.erreur === "expire" ? "Ce code a expiré : demandez-en un nouveau." : r.erreur === "essais" ? "Trop d'essais : demandez un nouveau code." : r.code === 0 ? "Pas de réseau : réessayez une fois connecté." : "Code incorrect.");
      return connecter(adresseVue, r, true);
    }
    if (c === "synchro") return synchro(true);
    if (c === "exporter") {
      let r; try { r = await appel({ quoi: "exporter", jeton: st.jeton }); } catch { r = {}; }
      if (!r.ok) return info("Pas de réseau : réessayez une fois connecté.");
      const nom = `mister-potager-mes-donnees-${new Date().toISOString().slice(0, 10)}.json`, txt = JSON.stringify({ compte: r.compte, potagers: r.donnees, photos: r.photos }, null, 1);
      try { const f = new File([txt], nom, { type: "application/json" }); if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [f] })) return await navigator.share({ files: [f] }); } catch (e) { if (e.name === "AbortError") return; }
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "application/json" })); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      return;
    }
    if (c === "sortir") {
      try { await appel({ quoi: "sortir", jeton: st.jeton }); } catch { /* hors ligne : le jeton expirera */ }
      return oublier("Déconnecté. Vos potagers restent sur cet appareil.");
    }
    if (c === "supprimer") {
      $("#compteDlg").close();
      if (!(await demander("Supprimer votre compte et toutes vos données en ligne ? Vos potagers restent sur cet appareil. Pour rouvrir l'appli plus tard, il faudra créer un nouveau compte."))) return;
      let r; try { r = await appel({ quoi: "supprimer", jeton: st.jeton }); } catch { r = {}; }
      if (!r.ok) return info("La suppression n'a pas pu se faire : vérifiez votre connexion, puis réessayez.");
      return oublier("Compte et données en ligne supprimés. Vos potagers restent sur cet appareil.");
    }
  }
  document.addEventListener("click", (e) => { if (!e.target.closest("[data-compte]") || $("#compteDlg").open) return; if ($("#reglages").open) $("#reglages").close(); dessiner(); ouvrirDlg("#compteDlg"); });
  $("#compteFermer").onclick = () => $("#compteDlg").close(); $("#compteDlg form").addEventListener("submit", (e) => e.preventDefault());
  $("#compteZone").addEventListener("input", () => { const e = $("#compteErreur"); if (e) e.hidden = true; });
  $("#compteZone").addEventListener("click", (e) => { const b = e.target.closest("[data-c]"); if (b) action(b.dataset.c, b); });
  $("#compteZone").addEventListener("keydown", (e) => { if (e.key !== "Enter" || e.target.tagName !== "INPUT") return; e.preventDefault(); if (e.target.id === "compteMail") return $("#compteMdp").focus(); $("#compteZone .plein")?.click(); });

  /* ---------- Changement d'adresse : emporter ses potagers ---------- */
  const b64 = { de: (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode(...u8.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }, vers: (t) => Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)) };
  async function serrer(txt) {
    if (typeof CompressionStream === "undefined") return "j" + b64.de(new TextEncoder().encode(txt));
    const z = await new Response(new Blob([txt]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
    return "z" + b64.de(new Uint8Array(z));
  }
  async function desserrer(t) {
    const u = b64.vers(t.slice(1));
    if (t[0] === "j") return new TextDecoder().decode(u);
    return await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
  }
  const ailleurs = /\.hostingersite\.com$/.test(location.hostname) && !window.DEMO3D, PARTI = "planif-potager-emporte";
  const REGLAGES = ["sondage", "niveau", "moi", "ouverture", "aide-vue", "install-vu"], photoDe = (pid) => "planif-potager-photo-" + pid, lireT = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  // Les photos vues du ciel suivent aussi, tant que l'adresse reste d'une longueur que tous les navigateurs acceptent.
  // Une photo trop lourde pour cette place part en plus légère, plutôt que de manquer à l'arrivée.
  async function alleger(d, max) {
    const i = new Image(); try { await new Promise((ok, non) => { i.onload = ok; i.onerror = non; i.src = d.slice(d.indexOf("|") + 1); }); } catch { return ""; }
    for (const [k, q] of [[1, 0.6], [0.8, 0.6], [0.65, 0.5], [0.5, 0.5]]) { const c = document.createElement("canvas"); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); const t = versionDe(d) + "|" + c.toDataURL("image/jpeg", q); if (t.length <= max) return t; }
    return "";
  }
  async function emballer() {
    const p = paquet(); let reste = 7e5; p.photos = {}; p.reglages = {};
    for (const { pid } of [...p.tous].sort((a, b) => (b.pid === p.actif) - (a.pid === p.actif))) { let d = lireT(photoDe(pid)); if (d && d.length > reste) d = await alleger(d, reste); if (d) { p.photos[pid] = d; reste -= d.length; } }
    for (const k of REGLAGES) { const v = lireT("planif-potager-" + k); if (v) p.reglages[k] = v; }
    return p;
  }
  async function emporter() {
    const p = await emballer(); const colis = await serrer(JSON.stringify(p)); ecrireJ(PARTI, signature(p)); location.replace(NOUVELLE_ADRESSE + "#emporter=" + colis);
  }
  // À l'ancienne adresse : on va tout droit à la nouvelle, sans message (demande de l'utilisateur, 2026-12-28), avec ses potagers s'ils n'y sont pas déjà.
  function partir() {
    if (!navigator.onLine) return void addEventListener("online", partir, { once: true });
    const p = paquet(); if (vide(p) || lireJ(PARTI, "") === signature(p)) return location.replace(NOUVELLE_ADRESSE);
    emporter();
  }
  async function accueillir() {
    const m = location.hash.match(/^#emporter=([jz][A-Za-z0-9_-]+)$/); if (!m) return;
    history.replaceState(null, "", location.pathname + location.search);
    let p; try { p = JSON.parse(await desserrer(m[1])); } catch { return info("Les potagers apportés n'ont pas pu être lus."); }
    if (vide(p)) return;
    if (!vide(paquet()) && !(await demander(`Ajouter ${p.tous.length > 1 ? `les ${p.tous.length} potagers apportés` : "le potager apporté"} de l'ancienne adresse ? Ceux déjà ici sont gardés.`))) return;
    const f = fusion(paquet(), p);
    try {
      for (const { pid } of p.tous) { const d = p.photos?.[pid]; if (typeof d === "string" && PHOTO.test(d) && !lireT(photoDe(pid))) localStorage.setItem(photoDe(pid), d); }
      for (const k of REGLAGES) { const v = p.reglages?.[k]; if (typeof v === "string" && /^[\w-]{1,20}$/.test(v) && !lireT("planif-potager-" + k)) localStorage.setItem("planif-potager-" + k, v); }
    } catch { /* plus de place : les potagers passent avant les photos */ }
    poser(f.p, "Potagers apportés ✔ Vous pouvez maintenant utiliser cette adresse.");
  }

  /* ---------- Démarrage ---------- */
  dessiner(); rappel(); addEventListener("focus", rappel);
  addEventListener("load", () => {
    try { const m = sessionStorage.getItem(FLASH); if (m) { sessionStorage.removeItem(FLASH); setTimeout(() => info(m), 600); } } catch { /* rien */ }
    if (ailleurs) partir(); else accueillir();
    if (st && !st.sansVue) { const p = paquet(); if (st.signature && st.signature === signature(p, true)) st.signature = signature(p); st.sansVue = 1; garder(); } // empreintes d'avant la v113
    if (st?.resigner) { st.signature = signature(paquet()); delete st.resigner; garder(); }
    if (st) setTimeout(synchro, 1500);
  }, { once: true });
  setInterval(() => { if (st && !document.hidden) synchro(); }, 30000);
  addEventListener("online", () => synchro());
  document.addEventListener("visibilitychange", () => { if (st) synchro(); });
  return { synchro, connecte: () => !!st, adresse: () => adresseVue,
    aValider: () => !!lireJ(VALIDER, null), inscrire: (email, site) => { ecrireJ(VALIDER, email); envoyerRappel(email, site); } };
}
