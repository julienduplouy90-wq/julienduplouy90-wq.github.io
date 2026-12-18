/* Simulateur de taxe d'aménagement pour une serre ou un abri de jardin.
 * Règles : CGI art. 1635 quater A et s., BOFiP BOI-IF-TU (à jour de la loi de finances 2026).
 * Taux : jeu de données DGFiP « delta_deliberation_tam » sur data.economie.gouv.fr (API Opendatasoft, CORS ouvert).
 */
(function (root) {
  'use strict';

  // ---------------------------------------------------------------- Constantes
  // Valeur forfaitaire au m² [hors Île-de-France, Île-de-France], par année du fait générateur.
  var VALEURS = {
    2022: [820, 929],
    2023: [886, 1004],
    2024: [914, 1036],
    2025: [930, 1054],
    2026: [892, 1011]
  };
  var DERNIERE_VALEUR = 2026;
  var DEPTS_IDF = ['75', '77', '78', '91', '92', '93', '94', '95'];
  var TAUX_TAP = 0.40; // taxe d'archéologie préventive, %
  var HAUTEUR_MIN = 1.80; // m : en dessous ou égal, la surface n'est pas taxable
  var SEUIL_EXO_PLEIN_DROIT = 5; // m²
  var SEUIL_SERRE_JARDIN = 20; // m² (exonération facultative depuis 2026)
  var SEUIL_PAIEMENT_UNIQUE = 1500; // € : au-delà, deux échéances
  // Dans le jeu de données DGFiP, le « taux » 99 n'est pas un taux : il marque les parcelles exclues de la part
  // communale (ZAC, PUP), où les équipements sont financés par l'aménageur.
  var CODE_SECTEUR_EXCLU = 99;

  function valeurForfaitaire(annee, idf) {
    var a = VALEURS[annee] ? annee : DERNIERE_VALEUR;
    return { valeur: VALEURS[a][idf ? 1 : 0], annee: a, provisoire: !VALEURS[annee] };
  }

  // ------------------------------------------------- Géométrie : largeur taxable
  // Renvoie la largeur (m) de la bande où la hauteur intérieure dépasse strictement 1,80 m.
  function largeurTaxable(forme, W, h1, h2) {
    var s = HAUTEUR_MIN;
    if (!(W > 0)) return 0;
    if (forme === 'plat') return h1 > s ? W : 0;
    var bas = Math.min(h1, h2), haut = Math.max(h1, h2);
    if (bas > s) return W;
    if (haut <= s) return 0;
    var r = (s - bas) / (haut - bas); // 0..1
    if (forme === 'chapelle') return W * (1 - r); // deux pentes symétriques
    if (forme === 'appentis') return W * (1 - r); // une pente
    if (forme === 'tunnel') return W * Math.sqrt(1 - r * r); // arc elliptique
    return 0;
  }

  function hauteurMax(forme, h1, h2) {
    return forme === 'plat' ? h1 : Math.max(h1, h2);
  }

  function arrondi2(x) { return Math.round(x * 100) / 100; }

  // ------------------------------------------------------------ Calcul complet
  function calculer(p) {
    var r = { notes: [], badges: [], parts: [], total: 0, ta: 0, tap: 0 };
    var hmax = hauteurMax(p.forme, p.h1, p.h2);
    var w = largeurTaxable(p.forme, p.largeur, p.h1, p.h2);
    r.emprise = arrondi2(p.longueur * p.largeur);
    r.largeurTaxable = arrondi2(w);
    r.surfaceTaxable = p.close ? arrondi2(p.longueur * w) : 0;
    r.surfaceExclue = arrondi2(r.emprise - r.surfaceTaxable);
    r.hmax = hmax;

    var abri = p.type === 'abri';
    r.abri = abri;

    // Formalité d'urbanisme (code de l'urbanisme)
    if (abri) {
      // Construction nouvelle : R.421-2 a) (5 m² ou moins), R.421-9 a) (jusqu'à 20 m²), sinon permis.
      var surf = Math.max(r.emprise, r.surfaceTaxable);
      if (surf <= 5 && hmax <= 12) r.formalite = 'aucune';
      else if (surf <= 20 && hmax <= 12) r.formalite = 'DP';
      else r.formalite = 'PC';
    } else {
      // Serres : R.421-2 (1,80 m ou moins) et R.421-9 (jusqu'à 4 m et 2 000 m² au sol).
      if (hmax <= HAUTEUR_MIN) r.formalite = 'aucune';
      else if (hmax <= 4 && r.emprise <= 2000) r.formalite = 'DP';
      else r.formalite = 'PC';
    }

    var projet = r.surfaceTaxable + (p.autres || 0);
    r.surfaceProjet = arrondi2(projet);

    // Cas où rien n'est dû
    if (r.formalite === 'aucune') {
      r.statut = 'hors-champ';
      r.motif = abri
        ? "Un abri de 5 m² ou moins au sol est dispensé de toute formalité d'urbanisme (hors secteur protégé) : pas de taxe d'aménagement."
        : "La serre ne dépasse pas 1,80 m de haut : elle est dispensée de toute formalité d'urbanisme, donc hors du champ de la taxe d'aménagement.";
      return r;
    }
    if (!p.close) {
      r.statut = 'zero';
      r.motif = (abri ? 'Un abri ouvert (préau, auvent)' : "Une serre qui n'est pas fermée sur tous ses côtés") + " ne crée pas de surface close et couverte : pas de surface taxable. L'autorisation d'urbanisme reste nécessaire.";
      return r;
    }
    if (r.surfaceTaxable <= 0) {
      r.statut = 'zero';
      r.motif = "Aucune partie intérieure ne dépasse 1,80 m de hauteur : la surface taxable est nulle. L'autorisation d'urbanisme reste nécessaire.";
      return r;
    }
    if (projet <= SEUIL_EXO_PLEIN_DROIT) {
      r.statut = 'exonere';
      r.motif = 'Surface taxable du projet de ' + fmtM2(projet) + ' : les constructions de 5 m² ou moins sont exonérées de plein droit (CGI, art. 1635 quater D, I-10°).';
      return r;
    }
    if (p.usage === 'agricole') {
      r.statut = 'exonere';
      r.motif = abri
        ? "Dans une exploitation ou coopérative agricole, les locaux destinés à abriter les récoltes ou à ranger et entretenir le matériel agricole sont exonérés de plein droit (CGI, art. 1635 quater D, I-3°)."
        : "Les serres de production d'une exploitation ou coopérative agricole sont exonérées de plein droit (CGI, art. 1635 quater D, I-3°). L'exonération suppose une activité agricole réelle et des serres liées à l'exploitation.";
      return r;
    }

    r.statut = 'du';
    var vf = valeurForfaitaire(p.annee, p.idf);
    var V = p.valeur > 0 ? p.valeur : vf.valeur;
    var Vab = Math.floor(V / 2); // valeur après abattement, arrondie à l'euro inférieur
    r.valeur = V;
    r.valeurAbattue = Vab;

    // Abattement de 50 % (annexe de la résidence principale, 100 premiers m²)
    var Sab = 0;
    if (p.annexe && p.usage === 'jardin') {
      Sab = Math.min(r.surfaceTaxable, Math.max(0, 100 - (p.existant || 0)));
    }
    r.surfaceAbattue = arrondi2(Sab);
    var Splein = r.surfaceTaxable - Sab;
    r.base = Splein * V + Sab * Vab;

    // Exonération facultative serres/abris de jardin
    var eligible;
    if (p.usage !== 'jardin') eligible = false;
    else if (p.annee >= 2026) eligible = r.surfaceTaxable <= SEUIL_SERRE_JARDIN;
    else eligible = r.formalite === 'DP';
    r.exoEligible = eligible;

    var parts = [
      { cle: 'com', nom: 'Part communale', taux: p.tCom, exo: p.xCom },
      { cle: 'dep', nom: 'Part départementale', taux: p.tDep, exo: p.xDep }
    ];
    if (p.idf) parts.push({ cle: 'reg', nom: 'Part régionale (Île-de-France)', taux: p.tReg, exo: p.xReg });

    parts.forEach(function (pt) {
      var t = pt.taux > 0 ? pt.taux : 0;
      var x = eligible && pt.exo > 0 ? Math.min(pt.exo, 100) : 0;
      var montant = r.base * (1 - x / 100) * t / 100;
      r.parts.push({ cle: pt.cle, nom: pt.nom, taux: t, exo: x, montant: Math.round(montant) });
      r.ta += Math.round(montant);
    });

    r.tap = p.fondations ? Math.round(r.base * TAUX_TAP / 100) : 0;
    r.total = r.ta + r.tap;
    r.echeances = r.ta > SEUIL_PAIEMENT_UNIQUE ? 2 : 1;
    return r;
  }

  // --------------------------------------------------------------- Formatage
  var nf0 = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
  var nf2 = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
  function esp(t) { return t.replace(/[\u202f\u2009]/g, '\u00a0'); }
  function fmtEur(x) { return esp(nf0.format(x)) + '\u00a0€'; }
  function fmtM2(x) { return esp(nf2.format(x)) + '\u00a0m²'; }
  function fmtPct(x) { return nf2.format(x) + '\u00a0%'; }
  function fmtM(x) { return nf2.format(x) + '\u00a0m'; }

  var api = {
    calculer: calculer, largeurTaxable: largeurTaxable, valeurForfaitaire: valeurForfaitaire,
    VALEURS: VALEURS, DEPTS_IDF: DEPTS_IDF
  };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  // ======================================================================= UI
  var DS = 'https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/delta_deliberation_tam_17_01_23/records';
  var GEO = 'https://geo.api.gouv.fr/communes';
  var $ = function (id) { return document.getElementById(id); };

  var etat = {
    commune: null,      // {nom, code, dep, codes:[...], paris}
    lignesBase: [],     // délibérations communales (toute la commune)
    lignesDep: [],
    lignesReg: [],
    lignesSecteur: [],  // lignes trouvées pour la parcelle saisie
    secteurs: [],       // [{taux, n}]
    auto: {}            // valeurs remplies automatiquement
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function num(id) { var v = parseFloat(String($(id).value).replace(',', '.')); return isNaN(v) ? 0 : v; }
  function annee() { return parseInt($('annee').value, 10); }
  function an(d) { return d ? parseInt(String(d).slice(0, 4), 10) : null; }

  function q(params) {
    var u = DS + '?' + new URLSearchParams(params).toString();
    return fetch(u).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }).then(function (j) { return j.results || []; });
  }

  // Code commune tel que stocké par la DGFiP : sans le département, sans zéros de tête.
  function codeDGFiP(insee, dep) {
    return String(parseInt(insee.slice(dep.length), 10));
  }
  function condCommune(c) {
    if (c.paris) return 'commune is null';
    return 'commune in (' + c.codes.map(function (x) { return '"' + x + '"'; }).join(',') + ')';
  }

  // Ligne en vigueur pour l'année : la plus récente dont la période couvre l'année.
  function enVigueur(lignes, Y) {
    var ok = lignes.filter(function (l) {
      var d = an(l.date_effet), f = an(l.date_fin);
      return d !== null && d <= Y && (f === null || f >= Y);
    });
    ok.sort(function (a, b) {
      if (a.date_effet !== b.date_effet) return a.date_effet < b.date_effet ? 1 : -1;
      return (a.def_prov === 'DEFINITIF' ? 0 : 1) - (b.def_prov === 'DEFINITIF' ? 0 : 1);
    });
    return ok[0] || null;
  }

  // ------------------------------------------------------- Autocomplétion
  var acTimer, acItems = [], acIndex = -1;
  $('commune').addEventListener('input', function () {
    clearTimeout(acTimer);
    var v = this.value.trim();
    if (v.length < 2) { fermerAc(); return; }
    acTimer = setTimeout(function () { chercherCommunes(v); }, 220);
  });
  $('commune').addEventListener('keydown', function (e) {
    var list = $('ac-list');
    if (list.hidden) return;
    if (e.key === 'ArrowDown') { acIndex = Math.min(acIndex + 1, acItems.length - 1); majAc(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { acIndex = Math.max(acIndex - 1, 0); majAc(); e.preventDefault(); }
    else if (e.key === 'Enter') { if (acItems[acIndex >= 0 ? acIndex : 0]) choisirCommune(acItems[acIndex >= 0 ? acIndex : 0]); e.preventDefault(); }
    else if (e.key === 'Escape') fermerAc();
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.ac')) fermerAc(); });

  function chercherCommunes(v) {
    var params = new URLSearchParams({
      fields: 'nom,code,codeDepartement,codesPostaux,codeParent,population',
      type: 'commune-actuelle,arrondissement-municipal',
      limit: '10'
    });
    if (/^\d{5}$/.test(v)) params.set('codePostal', v);
    else if (/^(\d[\dAB]\d{3})$/i.test(v)) params.set('code', v.toUpperCase());
    else { params.set('nom', v); params.set('boost', 'population'); }
    fetch(GEO + '?' + params).then(function (r) { return r.json(); }).then(function (list) {
      acItems = Array.isArray(list) ? list : [];
      acIndex = -1;
      var ul = $('ac-list');
      if (!acItems.length) { ul.innerHTML = '<li aria-disabled="true"><small>Aucune commune trouvée</small></li>'; ul.hidden = false; return; }
      ul.innerHTML = acItems.map(function (c, i) {
        var cp = (c.codesPostaux || []).slice(0, 3).join(', ');
        return '<li role="option" data-i="' + i + '">' + esc(c.nom) + ' <small>(' + esc(c.codeDepartement) + ')' + (cp ? ' — ' + esc(cp) : '') + '</small></li>';
      }).join('');
      ul.hidden = false;
      Array.prototype.forEach.call(ul.querySelectorAll('li[data-i]'), function (li) {
        li.addEventListener('click', function () { choisirCommune(acItems[+li.dataset.i]); });
      });
    }).catch(function () {
      $('commune-status').textContent = "Recherche de commune indisponible pour le moment (geo.api.gouv.fr). Réessayez dans un instant.";
    });
  }
  function majAc() {
    Array.prototype.forEach.call($('ac-list').querySelectorAll('li[data-i]'), function (li, i) {
      li.setAttribute('aria-selected', i === acIndex ? 'true' : 'false');
    });
  }
  function fermerAc() { $('ac-list').hidden = true; }

  function choisirCommune(c) {
    fermerAc();
    $('commune').value = c.nom + ' (' + c.codeDepartement + ')';
    var dep = c.codeDepartement;
    var codes = [codeDGFiP(c.code, dep)];
    if (c.codeParent) codes.push(codeDGFiP(c.codeParent, dep));
    etat.commune = { nom: c.nom, code: c.code, dep: dep, codes: codes, paris: dep === '75' };
    etat.lignesSecteur = [];
    $('section').value = '';
    $('parcelle').value = '';
    $('parcelle-status').textContent = '';
    try { history.replaceState(null, '', '#insee=' + c.code + (typeConstruction() === 'abri' ? '&abri' : '')); } catch (e) { /* ignore */ }
    chargerTaux();
  }

  // ------------------------------------------------------ Chargement des taux
  var CHAMPS = 'siren,siren_beneficiaire,date_effet,date_fin,def_prov,zone_application,commune,libelle_commune,taux,section,parcelle,abris_de_jardin';

  function chargerTaux() {
    var c = etat.commune;
    $('commune-status').innerHTML = '<p class="hint">Recherche des taux votés…</p>';
    var dep = 'departement="' + c.dep + '"';
    var idf = DEPTS_IDF.indexOf(c.dep) >= 0;
    Promise.all([
      q({ select: CHAMPS, where: 'zone_application="Communale" and ' + dep + ' and ' + condCommune(c) + ' and section is null and parcelle is null', limit: 100 }),
      q({ select: CHAMPS, where: 'zone_application="Départementale" and ' + dep, limit: 100 }),
      idf ? q({ select: CHAMPS, where: 'zone_application="Régionale" and ' + dep, limit: 100 }) : Promise.resolve([]),
      q({ select: 'taux, count(*) as n', group_by: 'taux', where: 'zone_application="Communale" and ' + dep + ' and ' + condCommune(c) + ' and (section is not null or parcelle is not null)', limit: 50 })
    ]).then(function (res) {
      etat.lignesBase = res[0];
      etat.lignesDep = res[1];
      etat.lignesReg = res[2];
      etat.secteurs = res[3];
      appliquerTaux();
    }).catch(function () {
      $('commune-status').innerHTML = '<span class="notice warn" style="display:block">Les taux officiels n\'ont pas pu être récupérés (service data.economie.gouv.fr indisponible). Saisissez-les à la main dans le volet « Taux appliqués » ou réessayez plus tard.</span>';
      etat.lignesBase = []; etat.lignesDep = []; etat.lignesReg = []; etat.secteurs = [];
      appliquerTaux(true);
    });
  }

  function choisirLigneBase(Y) {
    // Priorité au code exact (arrondissement), puis à la commune parente.
    var c = etat.commune;
    for (var i = 0; i < c.codes.length; i++) {
      var code = c.codes[i];
      var l = enVigueur(etat.lignesBase.filter(function (x) { return c.paris || String(x.commune) === code; }), Y);
      if (l) return l;
    }
    return null;
  }

  function choisirLigneDep(Y, ligneCom) {
    var lignes = etat.lignesDep;
    var sirens = {};
    lignes.forEach(function (l) { sirens[l.siren] = true; });
    if (Object.keys(sirens).length > 1 && ligneCom) {
      // Ex. Rhône / Métropole de Lyon : la part départementale revient à la collectivité dont relève la commune.
      var memes = lignes.filter(function (l) { return l.siren === ligneCom.siren_beneficiaire || l.siren === ligneCom.siren; });
      if (memes.length) return enVigueur(memes, Y);
    }
    if (Object.keys(sirens).length > 1) {
      // Sinon, le conseil départemental (SIREN en 22…).
      var cd = lignes.filter(function (l) { return /^22/.test(l.siren); });
      if (cd.length) return enVigueur(cd, Y);
    }
    return enVigueur(lignes, Y);
  }

  function appliquerTaux(echec) {
    var c = etat.commune;
    if (!c) return;
    var Y = annee();
    var idf = DEPTS_IDF.indexOf(c.dep) >= 0;
    var sources = [];
    var msgs = [];

    var base = choisirLigneBase(Y);
    var sect = enVigueurSecteur(Y);
    var tCom, xCom = 0;
    if (base) {
      tCom = base.taux;
      xCom = base.abris_de_jardin || 0;
      sources.push('Commune : ' + fmtPct(base.taux) + ' — ' + esc(base.libelle_commune) + ', délibération en vigueur depuis le ' + new Date(base.date_effet).toLocaleDateString('fr-FR') + (base.def_prov === 'PROVISOIRE' ? ' (provisoire)' : ''));
    } else if (!echec) {
      tCom = 1;
      msgs.push('<div class="notice warn">Aucune délibération communale n\'est enregistrée pour ' + esc(c.nom) + ' en ' + Y + '. Taux retenu par défaut : <strong>1 %</strong> (taux de plein droit des communes dotées d\'un PLU). Si votre commune n\'a pas institué la taxe d\'aménagement, mettez 0 % dans le volet « Taux appliqués » — la mairie peut vous le confirmer.</div>');
    }
    if (sect) {
      var ref = esc((sect.section || '') + (sect.parcelle ? ' ' + sect.parcelle : ''));
      if (sect.taux === CODE_SECTEUR_EXCLU) {
        tCom = 0;
        sources.push('Parcelle ' + ref + ' : secteur exclu de la part communale (code 99 de la DGFiP)');
      } else {
        tCom = sect.taux;
        sources.push('Secteur de la parcelle ' + ref + ' : ' + fmtPct(sect.taux));
      }
    }

    var ld = choisirLigneDep(Y, base);
    var tDep, xDep = 0;
    if (ld) { tDep = ld.taux; xDep = ld.abris_de_jardin || 0; sources.push('Département : ' + fmtPct(ld.taux) + ' (en vigueur depuis ' + an(ld.date_effet) + ')'); }
    else if (!echec) { tDep = 0; msgs.push('<div class="notice warn">Taux départemental introuvable pour ' + Y + ' : vérifiez-le auprès de la DDT(M) et saisissez-le dans le volet « Taux appliqués ».</div>'); }

    var tReg = 0, xReg = 0;
    if (idf) {
      var lr = enVigueur(etat.lignesReg, Y);
      if (lr) { tReg = lr.taux; xReg = lr.abris_de_jardin || 0; sources.push('Région Île-de-France : ' + fmtPct(lr.taux)); }
      else tReg = 1;
    }

    var vf = valeurForfaitaire(Y, idf);
    sources.push('Valeur forfaitaire ' + vf.annee + ' : ' + fmtEur(vf.valeur) + '/m²' + (idf ? ' (Île-de-France)' : ''));
    if (vf.provisoire) msgs.push('<div class="notice warn">La valeur forfaitaire ' + Y + ' n\'est pas encore publiée : celle de ' + vf.annee + ' est utilisée.</div>');

    etat.auto = { tCom: tCom, xCom: xCom, tDep: tDep, xDep: xDep, tReg: tReg, xReg: xReg, valeur: vf.valeur };
    setVal('t-com', tCom); setVal('x-com', xCom);
    setVal('t-dep', tDep); setVal('x-dep', xDep);
    setVal('t-reg', idf ? tReg : 0); setVal('x-reg', idf ? xReg : 0);
    $('t-reg').disabled = $('x-reg').disabled = !idf;
    setVal('valeur', vf.valeur);

    // Secteurs à taux différencié
    var tousSecteurs = etat.secteurs.map(function (s) { return s.taux; }).filter(function (t) { return t != null; });
    var exclus = tousSecteurs.indexOf(CODE_SECTEUR_EXCLU) >= 0;
    var tauxSecteurs = tousSecteurs.filter(function (t) { return t !== CODE_SECTEUR_EXCLU; });
    var differents = tauxSecteurs.filter(function (t) { return !base || t !== base.taux; });
    if (differents.length || exclus) {
      $('parcelle-box').hidden = false;
      var phr = [];
      if (differents.length) phr.push('applique des taux différents selon les secteurs (' + tauxSecteurs.sort(function (a, b) { return a - b; }).map(fmtPct).join(', ') + ')');
      if (exclus) phr.push((differents.length ? 'et ' : '') + 'exclut certaines parcelles de la part communale (zones d\'aménagement concerté ou projets urbains partenariaux, où l\'aménageur finance les équipements)');
      $('secteurs-info').innerHTML = esc(c.nom) + ' ' + phr.join(' ') + '. Indiquez la référence cadastrale de votre terrain pour obtenir le taux exact.';
    } else {
      $('parcelle-box').hidden = true;
    }

    $('commune-status').innerHTML = (echec ? $('commune-status').innerHTML : '') + msgs.join('');
    $('taux-sources').innerHTML = sources.join('<br>');
    calculerEtAfficher();
  }

  function setVal(id, v) { $(id).value = v == null ? '' : String(Math.round(v * 100) / 100); }

  // --------------------------------------------------------- Parcelle / secteur
  var pTimer;
  ['section', 'parcelle'].forEach(function (id) {
    $(id).addEventListener('input', function () { clearTimeout(pTimer); pTimer = setTimeout(chercherParcelle, 450); });
  });

  function normSection(s) {
    s = s.trim().toUpperCase().replace(/\s+/g, '');
    if (s.length === 1) s = '0' + s;
    return s;
  }
  function chercherParcelle() {
    var c = etat.commune;
    if (!c) return;
    var s = normSection($('section').value);
    var n = String(parseInt($('parcelle').value, 10) || '');
    if (!s) { etat.lignesSecteur = []; $('parcelle-status').textContent = ''; appliquerTaux(); return; }
    var where = 'zone_application="Communale" and departement="' + c.dep + '" and ' + condCommune(c) +
      ' and section="' + s.replace(/"/g, '') + '" and (parcelle is null' + (n ? ' or parcelle="' + n + '"' : '') + ')';
    $('parcelle-status').textContent = 'Recherche du secteur…';
    q({ select: CHAMPS, where: where, limit: 100 }).then(function (rows) {
      etat.lignesSecteur = rows;
      var l = enVigueurSecteur(annee());
      $('parcelle-status').textContent = l
        ? (l.taux === CODE_SECTEUR_EXCLU ? 'Parcelle exclue de la part communale (ZAC ou PUP) : ' + (DEPTS_IDF.indexOf(c.dep) >= 0 ? 'seules les parts départementale et régionale sont dues' : 'seule la part départementale est due') + '. Faites-le confirmer en mairie.' : 'Parcelle située dans un secteur à ' + fmtPct(l.taux) + '.')
        : 'Cette parcelle ne fait pas partie d\'un secteur à taux particulier : le taux général de la commune s\'applique.' + (n ? '' : ' (Indiquez aussi le numéro de parcelle.)');
      appliquerTaux();
    }).catch(function () {
      $('parcelle-status').textContent = 'Recherche de secteur indisponible. Vérifiez le taux de votre secteur en mairie.';
    });
  }
  function enVigueurSecteur(Y) {
    var avecParcelle = etat.lignesSecteur.filter(function (l) { return l.parcelle; });
    return enVigueur(avecParcelle, Y) || enVigueur(etat.lignesSecteur.filter(function (l) { return !l.parcelle; }), Y);
  }

  // ------------------------------------------------------------- Formulaire
  var LIBELLES = {
    chapelle: ['Hauteur parois (m)', 'Hauteur faîtage (m)'],
    tunnel: ['Hauteur côtés (m)', 'Hauteur centre (m)'],
    appentis: ['Hauteur côté bas (m)', 'Hauteur côté haut (m)'],
    plat: ['Hauteur (m)', '']
  };
  function forme() { return document.querySelector('input[name=forme]:checked').value; }
  function typeConstruction() { return document.querySelector('input[name=type]:checked').value; }

  // Bascule serre / abri de jardin : libellés, formes proposées et dimensions types.
  var USAGES = {
    serre: ['Serre de jardin d\'un particulier', 'Serre de production agricole (exploitation, coopérative)', 'Serre professionnelle non agricole'],
    abri: ['Abri de jardin d\'un particulier', 'Local agricole (matériel, récoltes) d\'une exploitation', 'Abri à usage professionnel']
  };
  var DIMS = {
    serre: { chapelle: [5, 3, 1.6, 2.4] },
    abri: { chapelle: [3, 2.5, 2, 2.4] }
  };
  function majType(init) {
    var t = typeConstruction();
    var opts = $('usage').options;
    for (var i = 0; i < 3; i++) opts[i].textContent = USAGES[t][i];
    $('tunnel-opt').hidden = t === 'abri';
    if (t === 'abri' && forme() === 'tunnel') document.querySelector('input[name=forme][value=chapelle]').checked = true;
    if (!init) {
      var d = DIMS[t].chapelle;
      document.querySelector('input[name=forme][value=chapelle]').checked = true;
      $('longueur').value = d[0]; $('largeur').value = d[1]; $('h1').value = d[2].toFixed(2); $('h2').value = d[3].toFixed(2);
    }
    $('close-lbl').textContent = t === 'abri' ? 'Fermé (murs et porte)' : 'Fermée sur tous les côtés';
    document.title = t === 'abri' ? 'Taxe d\'aménagement d\'un abri de jardin — simulateur toutes communes' : 'Taxe d\'aménagement d\'une serre — simulateur toutes communes';
    majForme();
  }

  function majForme() {
    var f = forme();
    $('h1-label').textContent = LIBELLES[f][0];
    $('h2-label').textContent = LIBELLES[f][1];
    $('h2-box').hidden = f === 'plat';
    if (f === 'tunnel' && num('h1') > 1.2 && !majForme.tunnelInit) { $('h1').value = '0'; majForme.tunnelInit = true; }
  }

  function lireParams() {
    var c = etat.commune;
    return {
      type: typeConstruction(),
      forme: forme(),
      longueur: num('longueur'), largeur: num('largeur'), h1: num('h1'), h2: num('h2'),
      close: $('close').checked, fondations: $('fondations').checked,
      usage: $('usage').value, annee: annee(),
      annexe: $('annexe').checked, existant: num('existant'), autres: num('autres'),
      idf: !!(c && DEPTS_IDF.indexOf(c.dep) >= 0),
      tCom: num('t-com'), tDep: num('t-dep'), tReg: num('t-reg'),
      xCom: num('x-com'), xDep: num('x-dep'), xReg: num('x-reg'),
      valeur: num('valeur')
    };
  }

  // -------------------------------------------------------------- Dessin coupe
  function dessinerProfil(p, r) {
    var svg = $('profil');
    var W = Math.max(p.largeur, 0.5), H = Math.max(hauteurMax(p.forme, p.h1, p.h2), 2.2);
    var pad = 46, vw = 360, vh = 150;
    var sx = (vw - 2 * pad) / W, sy = (vh - 34) / (H * 1.08), sc = Math.min(sx, sy);
    var ox = (vw - W * sc) / 2, oy = vh - 20;
    var X = function (x) { return (ox + x * sc).toFixed(1); };
    var Yp = function (y) { return (oy - y * sc).toFixed(1); };
    var pts = [], i, n = 60;
    var h1 = p.h1, h2 = p.h2;
    if (p.forme === 'plat') pts = [[0, 0], [0, h1], [W, h1], [W, 0]];
    else if (p.forme === 'chapelle') pts = [[0, 0], [0, h1], [W / 2, h2], [W, h1], [W, 0]];
    else if (p.forme === 'appentis') pts = [[0, 0], [0, h1], [W, h2], [W, 0]];
    else {
      pts.push([0, 0]);
      for (i = 0; i <= n; i++) {
        var t = -1 + 2 * i / n;
        pts.push([(t + 1) * W / 2, h1 + (h2 - h1) * Math.sqrt(Math.max(0, 1 - t * t))]);
      }
      pts.push([W, 0]);
    }
    var d = pts.map(function (q2, k) { return (k ? 'L' : 'M') + X(q2[0]) + ' ' + Yp(q2[1]); }).join(' ');
    var wt = r.largeurTaxable, x0 = (p.forme === 'appentis') ? W - wt : (W - wt) / 2;
    var bande = wt > 0 && p.close
      ? '<rect x="' + X(x0) + '" y="' + Yp(H * 1.08) + '" width="' + (wt * sc).toFixed(1) + '" height="' + (H * 1.08 * sc).toFixed(1) + '" class="c-tax" clip-path="url(#clip)"/>'
      : '';
    svg.innerHTML =
      '<defs><clipPath id="clip"><path d="' + d + ' Z"/></clipPath></defs>' +
      '<path d="' + d + ' Z" class="c-int"/>' + bande +
      '<path d="' + d + '" class="c-trait"/>' +
      '<line x1="' + (ox - 12) + '" x2="' + (+X(W) + 12) + '" y1="' + Yp(1.8) + '" y2="' + Yp(1.8) + '" class="c-seuil"/>' +
      '<text x="' + (ox - 16) + '" y="' + (+Yp(1.8) + 4) + '" text-anchor="end" class="c-lbl-seuil">1,80 m</text>' +
      '<line x1="' + (ox - 12) + '" x2="' + (+X(W) + 12) + '" y1="' + oy + '" y2="' + oy + '" class="c-sol"/>' +
      (wt > 0 && p.close ? '<text x="' + ((+X(x0) + +X(x0 + wt)) / 2) + '" y="' + (oy + 15) + '" text-anchor="middle" class="c-lbl">' + esc(fmtM(wt)) + ' taxables sur ' + esc(fmtM(p.largeur)) + '</text>' : '');
    $('profil-legende').innerHTML = p.close
      ? '<span class="pastille"></span>Taxable : <strong>' + esc(fmtM2(r.surfaceTaxable)) + '</strong> sur ' + esc(fmtM2(r.emprise)) + ' au sol'
      : 'Construction ouverte : aucune surface close et couverte.';
  }

  // --------------------------------------------------------------- Résultat
  var FORMALITES = {
    aucune: 'Aucune formalité',
    DP: 'Déclaration préalable',
    PC: 'Permis de construire'
  };

  // Volets du résultat : on garde ceux que l'utilisateur a ouverts d'un calcul à l'autre.
  var voletsOuverts = {};
  function volet(cle, titre, contenu) {
    return '<details data-k="' + cle + '"' + (voletsOuverts[cle] ? ' open' : '') + '><summary>' + titre + '</summary>' + contenu + '</details>';
  }
  function memoriserVolets() {
    Array.prototype.forEach.call($('result').querySelectorAll('details[data-k]'), function (d) { voletsOuverts[d.dataset.k] = d.open; });
  }

  function majResumes(p) {
    var t = 'Commune ' + fmtPct(p.tCom) + ' · Dép. ' + fmtPct(p.tDep) + (p.idf ? ' · Région ' + fmtPct(p.tReg) : '');
    $('taux-resume').textContent = etat.commune ? t : '—';
    var s = [];
    if (p.annexe) s.push('abattement 50 %');
    if (p.autres > 0) s.push('+ ' + fmtM2(p.autres));
    $('sit-resume').textContent = s.length ? s.join(' · ') : 'aucun abattement';
  }

  function majBarre(r) {
    var b = $('barre');
    b.hidden = !etat.commune;
    document.body.classList.toggle('has-barre', !!etat.commune);
    $('barre-total').textContent = r.statut === 'du' ? fmtEur(r.total) : '0\u00a0€';
  }

  // ------------------------------------------------- Compteur d'utilisateurs
  // Une personne est comptée une seule fois, à son premier calcul avec une commune.
  var COMPTEUR = 'api/compteur.php';
  var CLE_COMPTE = 'taxe-serre-compte';
  function afficherCompteur(n) {
    n = Math.max(0, Math.floor(Number(n) || 0));
    var el = $('compteur');
    if (n === 0) {
      el.innerHTML = '<span><span class="cpt-long">Soyez le premier à l\'utiliser</span><span class="cpt-court">Soyez le premier</span></span>';
      el.hidden = false;
      return;
    }
    el.innerHTML = '<span><strong>' + esc(esp(nf0.format(n))) + '</strong> <span class="cpt-long">' +
      (n > 1 ? 'personnes l\'ont déjà utilisé' : 'personne l\'a déjà utilisé') + '</span><span class="cpt-court">' +
      (n > 1 ? 'utilisateurs' : 'utilisateur') + '</span></span>';
    el.hidden = false;
  }
  function lireCompteur() {
    fetch(COMPTEUR, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j) afficherCompteur(j.personnes); }).catch(function () { /* hors Hostinger : pas de compteur */ });
  }
  var compte = false;
  function compterUtilisateur() {
    if (compte) return;
    compte = true;
    try { if (localStorage.getItem(CLE_COMPTE)) return; } catch (e) { /* stockage indisponible */ }
    fetch(COMPTEUR, { method: 'POST', cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j) return;
        try { localStorage.setItem(CLE_COMPTE, '1'); } catch (e) { /* ignore */ }
        afficherCompteur(j.personnes);
      }).catch(function () { /* ignore */ });
  }

  function calculerEtAfficher() {
    var p = lireParams();
    var r = calculer(p);
    if (etat.commune) compterUtilisateur();
    dessinerProfil(p, r);
    majResumes(p);
    majBarre(r);
    memoriserVolets();
    var el = $('result');
    if (!etat.commune) {
      el.innerHTML = '<h2>Résultat</h2><p class="total apercu">' + esc(fmtM2(r.surfaceTaxable)) + '</p><p class="sub">de surface taxable · ' + esc(FORMALITES[r.formalite].toLowerCase()) + '</p><p class="placeholder">Indiquez votre commune pour obtenir le montant avec les taux officiels.</p>';
      return;
    }
    var h = '<h2>Taxe estimée</h2>';
    h += '<div class="badges"><span class="badge">' + esc(etat.commune.nom) + '</span><span class="badge">' + p.annee + '</span><span class="badge' + (r.formalite === 'PC' ? ' warn' : '') + '">' + esc(FORMALITES[r.formalite]) + '</span></div>';

    if (r.statut !== 'du') {
      h += '<p class="total">0\u00a0€</p>';
      h += '<p class="sub">' + (r.statut === 'exonere' ? 'Exonérée' : 'Aucune taxe due') + '</p>';
      h += '<p class="notice ok">' + esc(r.motif) + '</p>';
      h += volet('surface', 'Surface prise en compte', detailSurface(p, r));
      el.innerHTML = h;
      return;
    }

    h += '<p class="total">' + fmtEur(r.total) + '</p>';
    h += '<p class="sub">' + fmtM2(r.surfaceTaxable) + ' taxables sur ' + fmtM2(r.emprise) + ' au sol' + (r.echeances === 2 ? ' · payable en deux fois' : '') + '</p>';

    h += '<table><tbody>';
    h += '<tr><td>Base d\'imposition<small>' + baseDetail(r) + '</small></td><td class="m">' + fmtEur(Math.round(r.base)) + '</td></tr>';
    r.parts.forEach(function (pt) {
      h += '<tr><td>' + esc(pt.nom) + '<small>' + fmtPct(pt.taux) + (pt.exo ? ' · ' + (p.type === 'abri' ? 'abris' : 'serres') + ' de jardin exonérés à ' + fmtPct(pt.exo) : '') + '</small></td><td class="m">' + fmtEur(pt.montant) + '</td></tr>';
    });
    if (p.fondations) h += '<tr><td>Archéologie préventive<small>' + fmtPct(TAUX_TAP) + ' de la base (fondations)</small></td><td class="m">' + fmtEur(r.tap) + '</td></tr>';
    h += '<tr class="tot"><td>Total</td><td class="m">' + fmtEur(r.total) + '</td></tr>';
    h += '</tbody></table>';

    var noms = p.type === 'abri' ? 'abris' : 'serres';
    var ex = '<ul>';
    if (p.usage === 'jardin') {
      if (r.exoEligible) {
        var anyExo = r.parts.some(function (pt) { return pt.exo > 0; });
        ex += '<li>' + (anyExo ? 'Exonération des ' + noms + ' de jardin appliquée là où elle a été votée.' : (p.type === 'abri' ? 'Un abri' : 'Une serre') + ' de jardin de 20 m² au plus peut être exonéré' + (p.type === 'abri' ? '' : 'e') + ', mais ni la commune, ni le département' + (p.idf ? ', ni la région' : '') + ' ne l\'ont voté.') + '</li>';
      } else {
        ex += '<li>Exonération des ' + noms + ' de jardin impossible : ' + (p.annee >= 2026 ? 'la surface taxable dépasse 20 m².' : 'avant 2026, elle était réservée aux constructions soumises à déclaration préalable.') + '</li>';
      }
      if (p.annexe) {
        ex += '<li>' + (r.surfaceAbattue > 0 ? 'Abattement de 50 % sur ' + fmtM2(r.surfaceAbattue) + ' (valeur ramenée à ' + fmtEur(r.valeurAbattue) + '/m²).' : 'Pas d\'abattement : les 100 premiers m² de la résidence principale sont déjà atteints.') + '</li>';
      } else {
        ex += '<li>Pas d\'abattement de 50 % : ' + (p.type === 'abri' ? 'l\'abri' : 'la serre') + ' n\'est pas déclaré' + (p.type === 'abri' ? '' : 'e') + ' comme annexe de la résidence principale (voir « Situation personnelle »).</li>';
      }
    } else {
      ex += '<li>Usage professionnel : ni exonération des abris et serres de jardin, ni abattement « résidence principale ».</li>';
    }
    if (p.fondations) ex += '<li>La taxe d\'archéologie préventive n\'est pas concernée par les exonérations votées localement.</li>';
    ex += '</ul>';

    var pay = '<ul>';
    pay += '<li>Déclarez ' + (p.type === 'abri' ? 'l\'abri' : 'la serre') + ' dans les 90 jours suivant la fin des travaux, depuis votre espace sur impots.gouv.fr (« Biens immobiliers »).</li>';
    pay += '<li>' + (r.echeances === 1 ? 'Jusqu\'à 1 500 € de taxe d\'aménagement : paiement en une fois.' : 'Plus de 1 500 € de taxe d\'aménagement : deux échéances d\'environ ' + fmtEur(Math.round(r.ta / 2)) + '.') + '</li>';
    pay += '</ul>';

    h += volet('exo', 'Exonérations et abattements', ex);
    h += volet('surface', 'Surface prise en compte', detailSurface(p, r));
    h += volet('paiement', 'Déclarer et payer', pay);
    if (p.valeur !== etat.auto.valeur || p.tCom !== etat.auto.tCom || p.tDep !== etat.auto.tDep) {
      h += '<p class="notice info" style="margin-top:8px">Certains taux ou la valeur au m² ont été modifiés à la main.</p>';
    }
    h += '<button class="btn" type="button" onclick="window.print()">Imprimer</button>';
    el.innerHTML = h;
  }

  function baseDetail(r) {
    var plein = r.surfaceTaxable - r.surfaceAbattue;
    var s = [];
    if (plein > 0) s.push(fmtM2(plein) + ' × ' + fmtEur(r.valeur));
    if (r.surfaceAbattue > 0) s.push(fmtM2(r.surfaceAbattue) + ' × ' + fmtEur(r.valeurAbattue));
    return s.join(' + ');
  }

  function detailSurface(p, r) {
    var h = '<ul>';
    h += '<li>Surface au sol (intérieure) : ' + fmtM2(r.emprise) + '</li>';
    if (r.abri) {
      h += '<li>' + FORMALITES[r.formalite] + (r.formalite === 'aucune' ? ' : 5 m² ou moins au sol' : r.formalite === 'DP' ? ' : entre 5 et 20 m² au sol' : ' : plus de 20 m² au sol') + '</li>';
      if (r.formalite === 'PC') h += '<li>En zone urbaine d\'un PLU, un abri accolé à la maison reste en déclaration préalable jusqu\'à 40 m².</li>';
    } else {
      h += '<li>Hauteur maximale : ' + fmtM(r.hmax) + ' → ' + FORMALITES[r.formalite].toLowerCase() + (r.formalite === 'DP' ? ' (entre 1,80 m et 4 m, 2 000 m² au sol au plus)' : r.formalite === 'PC' ? ' (plus de 4 m ou plus de 2 000 m² au sol)' : '') + '</li>';
    }
    if (p.close) h += '<li>Surface taxable (hauteur &gt; 1,80 m) : <strong>' + fmtM2(r.surfaceTaxable) + '</strong>' + (r.surfaceExclue > 0 ? ' ; ' + fmtM2(r.surfaceExclue) + ' exclus car sous 1,80 m' : '') + '</li>';
    if (p.autres > 0) h += '<li>Surface totale du projet autorisé : ' + fmtM2(r.surfaceProjet) + '</li>';
    if (r.formalite !== 'aucune') h += '<li>En site patrimonial remarquable, aux abords d\'un monument historique ou en site classé, des règles plus strictes peuvent s\'appliquer.</li>';
    h += '</ul>';
    return h;
  }

  // Barre du total sur téléphone : masquée quand le résultat est à l'écran.
  $('barre-btn').addEventListener('click', function () { $('result').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  if ('IntersectionObserver' in window) {
    var obsResultat = new IntersectionObserver(function (entries) {
      $('barre').classList.toggle('cache', entries[0].isIntersecting);
      document.body.classList.toggle('barre-cachee', entries[0].isIntersecting);
    }, { threshold: 0.25 });
    obsResultat.observe($('result'));
  }

  // ------------------------------------------------------------- Événements
  document.querySelectorAll('input[name=type]').forEach(function (r) {
    r.addEventListener('change', function () {
      majType(false);
      if (etat.commune) { try { history.replaceState(null, '', '#insee=' + etat.commune.code + (typeConstruction() === 'abri' ? '&abri' : '')); } catch (e) { /* ignore */ } }
      calculerEtAfficher();
    });
  });
  document.querySelectorAll('input[name=forme]').forEach(function (r) {
    r.addEventListener('change', function () { majForme(); calculerEtAfficher(); });
  });
  ['longueur', 'largeur', 'h1', 'h2', 'existant', 'autres', 't-com', 't-dep', 't-reg', 'x-com', 'x-dep', 'x-reg', 'valeur'].forEach(function (id) {
    $(id).addEventListener('input', calculerEtAfficher);
  });
  ['close', 'fondations', 'usage'].forEach(function (id) { $(id).addEventListener('change', calculerEtAfficher); });
  $('annexe').addEventListener('change', function () { $('annexe-box').hidden = !this.checked; calculerEtAfficher(); });
  $('usage').addEventListener('change', function () {
    var pro = this.value !== 'jardin';
    $('annexe').disabled = pro;
    if (pro) { $('annexe').checked = false; $('annexe-box').hidden = true; }
  });
  $('annee').addEventListener('change', function () { if (etat.commune) appliquerTaux(); else calculerEtAfficher(); });

  // Commune passée dans l'URL (#insee=65440)
  var m = /insee=([0-9AB]{5})/i.exec(location.hash);
  if (m) {
    fetch(GEO + '?code=' + m[1].toUpperCase() + '&type=commune-actuelle,arrondissement-municipal&fields=nom,code,codeDepartement,codesPostaux,codeParent')
      .then(function (r) { return r.json(); })
      .then(function (l) { if (l && l[0]) choisirCommune(l[0]); })
      .catch(function () { /* ignore */ });
  }

  lireCompteur();
  if (/abri/.test(location.hash)) { document.querySelector('input[name=type][value=abri]').checked = true; majType(false); } else majType(true);
  calculerEtAfficher();
})(this);
