<?php
/* =====================================================================
   Réception automatique des fiches artisans du simulateur.
   POST /simulateur/fiche.php  (JSON : nom, email, tel, zone, lien)
   GET  /simulateur/fiche.php?export=<clé>  -> CSV pour le Google Sheet

   - Ajoute la fiche à un CSV rangé HORS de l'accès web (dossier parent
     de public_html), ou à défaut dans simulateur/prive/ verrouillé par
     .htaccess. Le CSV n'est lisible que par l'export à clé.
   - La clé d'export est générée au premier passage, conservée à côté
     du CSV (jamais dans le dépôt Git) et envoyée par email à Paysage
     Digital avec la formule IMPORTDATA à coller dans le Google Sheet.
   - Notifie Paysage Digital par email (mail(), dispo sur Hostinger).

   Même mécanique que template-paysagiste/api/lead.php.
   ===================================================================== */

header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');

const EMAIL_PAYSAGE_DIGITAL = 'julien.duplouy90@gmail.com';
// Ancien emplacement public (avant v5) : migré puis supprimé automatiquement.
const ANCIEN_CSV = __DIR__ . '/fiches-q7x2m4.csv';

/* ---------- Dossier de données privé ---------- */
function dossierDonnees() {
  $racine = rtrim($_SERVER['DOCUMENT_ROOT'] ?? '', '/');
  if ($racine !== '') {
    $horsWeb = dirname($racine) . '/donnees-simulateur';
    if (is_dir($horsWeb) || @mkdir($horsWeb, 0750, true)) {
      if (is_writable($horsWeb)) return $horsWeb;
    }
  }
  // Repli : sous-dossier verrouillé dans le site.
  $prive = __DIR__ . '/prive';
  if (!is_dir($prive)) @mkdir($prive, 0750, true);
  if (!file_exists($prive . '/.htaccess')) {
    @file_put_contents($prive . '/.htaccess', "Require all denied\nDeny from all\n");
  }
  return $prive;
}

$DOSSIER = dossierDonnees();
$FICHIER_CSV = $DOSSIER . '/fiches.csv';
$FICHIER_CLE = $DOSSIER . '/cle-export.txt';

// Migration de l'ancien CSV public vers le dossier privé.
if (file_exists(ANCIEN_CSV)) {
  if (!file_exists($FICHIER_CSV)) {
    @rename(ANCIEN_CSV, $FICHIER_CSV);
  } else {
    $lignes = file(ANCIEN_CSV);
    if ($lignes) @file_put_contents($FICHIER_CSV, implode('', array_slice($lignes, 1)), FILE_APPEND | LOCK_EX);
    @unlink(ANCIEN_CSV);
  }
}

function urlExport($cle) {
  $hote = $_SERVER['HTTP_HOST'] ?? 'paysagedigital.fr';
  $chemin = strtok($_SERVER['REQUEST_URI'] ?? '/simulateur/fiche.php', '?');
  return 'https://' . $hote . $chemin . '?export=' . $cle;
}

// Clé d'export : créée une seule fois, envoyée par email à Paysage Digital.
if (!file_exists($FICHIER_CLE)) {
  $cle = bin2hex(random_bytes(24));
  if (@file_put_contents($FICHIER_CLE, $cle, LOCK_EX) !== false) {
    @chmod($FICHIER_CLE, 0640);
    $url = urlExport($cle);
    @mail(
      EMAIL_PAYSAGE_DIGITAL,
      '=?UTF-8?B?' . base64_encode('Simulateur : nouvelle adresse du Google Sheet') . '?=',
      implode("\n", [
        'Les fiches artisans sont maintenant protégées.',
        '',
        'Dans le Google Sheet « Artisans — Simulateur Paysage Digital », remplacez',
        'la formule IMPORTDATA par :',
        '',
        '=IMPORTDATA("' . $url . '")',
        '',
        'Gardez ce lien pour vous : il donne accès aux fiches.',
      ]),
      'From: noreply@' . ($_SERVER['HTTP_HOST'] ?? 'paysagedigital.fr') . "\r\n" . 'Content-Type: text/plain; charset=utf-8'
    );
  }
}

/* ---------- Export CSV protégé (pour IMPORTDATA) ---------- */
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET' && isset($_GET['export'])) {
  $cle = file_exists($FICHIER_CLE) ? trim((string)file_get_contents($FICHIER_CLE)) : '';
  if ($cle === '' || !hash_equals($cle, (string)$_GET['export'])) {
    http_response_code(403);
    echo json_encode(['ok' => false, 'error' => 'forbidden']);
    exit;
  }
  header('Content-Type: text/csv; charset=utf-8');
  header('Cache-Control: no-store');
  if (file_exists($FICHIER_CSV)) readfile($FICHIER_CSV);
  else echo "date,entreprise,email,telephone,zone,lien\n";
  exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
  http_response_code(405);
  echo json_encode(['ok' => false, 'error' => 'method']);
  exit;
}

$data = json_decode(file_get_contents('php://input'), true);
if (!is_array($data)) {
  http_response_code(400);
  echo json_encode(['ok' => false, 'error' => 'bad-json']);
  exit;
}

/* ---------- Normalisation ---------- */
function nettoyer($v, $max = 300) {
  $v = trim((string)($v ?? ''));
  $v = preg_replace('/[\r\n\t]+/', ' ', $v);
  return mb_substr($v, 0, $max);
}

$fiche = [
  'date'       => date('d/m/Y H:i'),
  'entreprise' => nettoyer($data['nom'] ?? ''),
  'email'      => nettoyer($data['email'] ?? ''),
  'telephone'  => nettoyer($data['tel'] ?? '', 40),
  'zone'       => nettoyer($data['zone'] ?? ''),
  'lien'       => nettoyer($data['lien'] ?? '', 3000),
];

if ($fiche['entreprise'] === '' || !filter_var($fiche['email'], FILTER_VALIDATE_EMAIL)) {
  http_response_code(422);
  echo json_encode(['ok' => false, 'error' => 'invalid']);
  exit;
}

/* ---------- 1. Ajout au CSV (créé avec en-têtes au premier passage) ---------- */
$nouveau = !file_exists($FICHIER_CSV);
$f = fopen($FICHIER_CSV, 'a');
if ($f) {
  flock($f, LOCK_EX);
  if ($nouveau) {
    fputcsv($f, ['date', 'entreprise', 'email', 'telephone', 'zone', 'lien']);
  }
  fputcsv($f, array_values($fiche));
  flock($f, LOCK_UN);
  fclose($f);
}

/* ---------- 2. Notification email à Paysage Digital ---------- */
$sujet = 'Nouvelle fiche artisan — ' . $fiche['entreprise'];
$corps = implode("\n", [
  'Nouvelle fiche artisan via le simulateur',
  '',
  'Entreprise : ' . $fiche['entreprise'],
  'Email      : ' . $fiche['email'],
  'Téléphone  : ' . $fiche['telephone'],
  'Zone       : ' . $fiche['zone'],
  '',
  'Lien du simulateur :',
  $fiche['lien'],
  '',
  '(La fiche est aussi dans le Google Sheet « Artisans — Simulateur Paysage Digital ».)',
]);
$entetes = 'From: noreply@' . ($_SERVER['HTTP_HOST'] ?? 'paysagedigital.fr') . "\r\n"
         . 'Content-Type: text/plain; charset=utf-8';
@mail(EMAIL_PAYSAGE_DIGITAL, '=?UTF-8?B?' . base64_encode($sujet) . '?=', $corps, $entetes);

/* ---------- 3. Email de bienvenue à l'artisan (son lien + le code) ---------- */
$iframe = '<iframe src="' . $fiche['lien'] . '" style="width:100%;min-height:700px;border:0;border-radius:12px" title="Estimer mon projet" loading="lazy"></iframe>';
$sujetArtisan = 'Votre simulateur de prix est prêt';
$corpsArtisan = implode("\n", [
  'Bonjour ' . $fiche['entreprise'] . ',',
  '',
  'Votre simulateur de prix est prêt. Les demandes de vos clients arriveront directement sur cet email.',
  '',
  'VOTRE LIEN (à garder précieusement, il contient toute votre configuration) :',
  $fiche['lien'],
  '',
  'POUR L\'AJOUTER À VOTRE SITE, collez ce code à l\'endroit voulu',
  '(WordPress : bloc HTML personnalisé - Wix/Hostinger : élément "Code d\'intégration" - Webflow : Embed) :',
  '',
  $iframe,
  '',
  'Une question ? Répondez simplement à cet email.',
  '',
  '— Paysage Digital',
]);
@mail($fiche['email'], '=?UTF-8?B?' . base64_encode($sujetArtisan) . '?=', $corpsArtisan, $entetes);

echo json_encode(['ok' => true]);
