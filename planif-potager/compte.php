<?php
/* Compte facultatif de Mister Potager : connexion par un code à usage unique reçu par e-mail, sans mot de passe,
   et sauvegarde en ligne des potagers (plans, carnets, notes) pour les retrouver sur un autre appareil.

   POST (JSON)
     { quoi: "code", email }                    envoie un code à 6 chiffres, valable 15 minutes
     { quoi: "entrer", email, code }            vérifie le code ; crée le compte au besoin ; rend un jeton de session
     { quoi: "lire", jeton }                    rend { donnees, version, maj }
     { quoi: "ecrire", jeton, donnees, base }   enregistre si la version du serveur est encore « base », sinon 409 + la version du serveur
     { quoi: "exporter", jeton }                tout ce que le serveur garde sur la personne
     { quoi: "sortir", jeton }                  oublie ce jeton (déconnexion de cet appareil)
     { quoi: "supprimer", jeton }               efface le compte et ses données

   Données rangées HORS de public_html (la mise en ligne vide ce dossier), un fichier par compte, nommé par
   l'empreinte de l'adresse. Le jeton est « <empreinte>.<secret> » : seule l'empreinte du secret est gardée,
   et un jeton n'ouvre que le fichier de son compte. Pas de base de données, donc pas de requêtes SQL.
   Créer un compte n'inscrit à aucune liste d'e-mails (attente.php s'en occupe, avec son propre accord).

   Réglages facultatifs, dans donnees-planif-potager/config-compte.php (jamais dans le dépôt, public) :
     <?php return ['expediteur' => 'bonjour@mondomaine.fr'];
   Sans réglage, l'expéditeur est no-reply@<adresse du site>. */
header('X-Robots-Tag: noindex');
header('Cache-Control: no-store');
header('Referrer-Policy: no-referrer');
date_default_timezone_set('Europe/Paris');

const CODE_MINUTES = 15;          // durée de vie d'un code
const CODE_ESSAIS = 5;            // essais par code, puis il ne vaut plus rien
const CODES_PAR_HEURE = 5;        // codes demandés par adresse et par heure
const DEMANDES_PAR_HEURE_IP = 30; // codes demandés par connexion et par heure
const SESSION_JOURS = 365;        // un appareil reste connecté un an
const SESSIONS_MAX = 10;          // appareils connectés en même temps
const TAILLE_MAX = 3000000;       // octets de données par compte

function repondre($code, $corps) {
  http_response_code($code);
  header('Content-Type: application/json; charset=utf-8');
  echo json_encode($corps, JSON_UNESCAPED_UNICODE);
  exit;
}
function dossier($sous = '') {
  $racine = rtrim($_SERVER['DOCUMENT_ROOT'] ?? '', '/');
  $d = dirname($racine) . '/donnees-planif-potager' . ($sous ? "/$sous" : '');
  if ($racine === '' || (!is_dir($d) && !@mkdir($d, 0750, true)) || !is_writable($d)) repondre(500, ['ok' => false]);
  return $d;
}
function reglages() {
  $f = dossier() . '/config-compte.php';
  $c = is_file($f) ? include $f : [];
  return is_array($c) ? $c : [];
}
// Lit, transforme et réécrit un fichier JSON sans qu'une autre requête passe au milieu. $faire rend [réponse, garder?].
function modifier($fichier, $faire) {
  $f = fopen($fichier, 'c+');
  if (!$f || !flock($f, LOCK_EX)) repondre(500, ['ok' => false]);
  $x = json_decode(stream_get_contents($f), true) ?: [];
  [$r, $garder] = $faire($x);
  if ($garder === 'effacer') { flock($f, LOCK_UN); fclose($f); @unlink($fichier); return $r; }
  if ($garder) { $txt = json_encode($x, JSON_UNESCAPED_UNICODE); rewind($f); ftruncate($f, 0); fwrite($f, $txt); fflush($f); }
  flock($f, LOCK_UN); fclose($f);
  return $r;
}
function adresse($q) {
  $m = is_string($q['email'] ?? null) ? strtolower(trim($q['email'])) : '';
  if (strlen($m) > 200 || !filter_var($m, FILTER_VALIDATE_EMAIL)) repondre(422, ['ok' => false, 'erreur' => 'email']);
  return $m;
}
$empreinte = fn($m) => hash('sha256', 'mister-potager|' . $m);
// Ouvre le compte d'un jeton valide ; sinon 401. Rend [fichier, empreinte du secret].
function compteDuJeton($q) {
  $j = is_string($q['jeton'] ?? null) ? $q['jeton'] : '';
  if (!preg_match('/^([a-f0-9]{64})\.([A-Za-z0-9_-]{43})$/', $j, $m)) repondre(401, ['ok' => false, 'erreur' => 'jeton']);
  $fichier = dossier('comptes') . '/' . $m[1] . '.json';
  if (!is_file($fichier)) repondre(401, ['ok' => false, 'erreur' => 'jeton']);
  $h = hash('sha256', $m[2]);
  $x = json_decode(file_get_contents($fichier), true) ?: [];
  if (($x['sessions'][$h] ?? 0) < time()) repondre(401, ['ok' => false, 'erreur' => 'jeton']);
  return [$fichier, $h];
}
function secret() { return rtrim(strtr(base64_encode(random_bytes(32)), '+/', '-_'), '='); }

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') repondre(405, ['ok' => false]);
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) repondre(415, ['ok' => false]);
$brut = file_get_contents('php://input', false, null, 0, TAILLE_MAX + 1000);
if (strlen($brut) > TAILLE_MAX + 500) repondre(413, ['ok' => false, 'erreur' => 'taille']);
$q = json_decode($brut, true);
$quoi = is_array($q) ? ($q['quoi'] ?? '') : '';
$maintenant = time();

if ($quoi === 'code') {
  $mail = adresse($q);
  if (!empty($q['site'])) repondre(200, ['ok' => true]); // champ caché rempli : un robot
  // Limite par connexion (empreinte de l'IP, jamais l'IP elle-même), puis par adresse.
  $ip = hash('sha256', 'ip|' . ($_SERVER['REMOTE_ADDR'] ?? ''));
  $trop = modifier(dossier() . '/limites.json', function (&$x) use ($ip, $maintenant) {
    foreach ($x as $k => $l) { $x[$k] = array_values(array_filter($l, fn($t) => $t > $maintenant - 3600)); if (!$x[$k]) unset($x[$k]); }
    if (count($x[$ip] ?? []) >= DEMANDES_PAR_HEURE_IP) return [true, true];
    $x[$ip][] = $maintenant; return [false, true];
  });
  if ($trop) repondre(429, ['ok' => false, 'erreur' => 'trop']);
  $code = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);
  $id = $empreinte($mail);
  $ok = modifier(dossier('codes') . "/$id.json", function (&$x) use ($code, $maintenant) {
    $x['demandes'] = array_values(array_filter($x['demandes'] ?? [], fn($t) => $t > $maintenant - 3600));
    if (count($x['demandes']) >= CODES_PAR_HEURE) return [false, true];
    $x['demandes'][] = $maintenant;
    $x['code'] = password_hash($code, PASSWORD_DEFAULT); $x['expire'] = $maintenant + CODE_MINUTES * 60; $x['essais'] = 0;
    return [true, true];
  });
  if (!$ok) repondre(429, ['ok' => false, 'erreur' => 'trop']);
  $c = reglages();
  $hote = preg_replace('/[^a-z0-9.-]/i', '', $_SERVER['HTTP_HOST'] ?? 'localhost');
  $de = filter_var($c['expediteur'] ?? '', FILTER_VALIDATE_EMAIL) ?: 'no-reply@' . preg_replace('/^www\./', '', $hote);
  if (!empty($c['codes_dans_un_fichier'])) { // essais sur un ordinateur de test seulement, jamais en ligne
    file_put_contents(dossier() . '/codes-essai.log', "$mail $code\n", FILE_APPEND | LOCK_EX);
    repondre(200, ['ok' => true]);
  }
  $sujet = '=?UTF-8?B?' . base64_encode("Votre code Mister Potager : $code") . '?=';
  $texte = "Bonjour,\r\n\r\nVotre code pour vous connecter à Mister Potager : $code\r\n\r\nIl est valable " . CODE_MINUTES . " minutes et ne sert qu'une fois.\r\nSi vous n'avez rien demandé, ignorez ce message : personne ne peut entrer sans ce code.\r\n\r\nMister Potager\r\n";
  $entetes = "From: Mister Potager <$de>\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\nAuto-Submitted: auto-generated";
  if (!@mail($mail, $sujet, $texte, $entetes, "-f$de")) repondre(502, ['ok' => false, 'erreur' => 'envoi']);
  repondre(200, ['ok' => true]);
}

if ($quoi === 'entrer') {
  $mail = adresse($q);
  $code = is_string($q['code'] ?? null) ? preg_replace('/\D/', '', $q['code']) : '';
  $id = $empreinte($mail);
  $fc = dossier('codes') . "/$id.json";
  if (strlen($code) !== 6 || !is_file($fc)) repondre(403, ['ok' => false, 'erreur' => 'code']);
  $bon = modifier($fc, function (&$x) use ($code, $maintenant) {
    if (empty($x['code']) || ($x['expire'] ?? 0) < $maintenant) return ['expire', true];
    if (++$x['essais'] > CODE_ESSAIS) { unset($x['code']); return ['essais', true]; }
    if (!password_verify($code, $x['code'])) return [false, true];
    unset($x['code'], $x['expire']); return [true, true]; // à usage unique
  });
  if ($bon !== true) repondre(403, ['ok' => false, 'erreur' => $bon ?: 'code']);
  $s = secret();
  $nouveau = modifier(dossier('comptes') . "/$id.json", function (&$x) use ($mail, $s, $maintenant) {
    $neuf = empty($x['email']);
    if ($neuf) $x = ['email' => $mail, 'cree' => date('c', $maintenant), 'version' => 0, 'donnees' => null, 'maj' => null, 'sessions' => []];
    $x['sessions'] = array_filter($x['sessions'], fn($t) => $t > $maintenant);
    asort($x['sessions']); while (count($x['sessions']) >= SESSIONS_MAX) array_shift($x['sessions']);
    $x['sessions'][hash('sha256', $s)] = $maintenant + SESSION_JOURS * 86400;
    $x['vu'] = date('c', $maintenant);
    return [$neuf, true];
  });
  repondre(200, ['ok' => true, 'jeton' => "$id.$s", 'nouveau' => $nouveau]);
}

if ($quoi === 'lire' || $quoi === 'exporter') {
  [$fichier] = compteDuJeton($q);
  $x = json_decode(file_get_contents($fichier), true) ?: [];
  if ($quoi === 'lire') repondre(200, ['ok' => true, 'email' => $x['email'], 'version' => (int)$x['version'], 'maj' => $x['maj'], 'donnees' => $x['donnees']]);
  repondre(200, ['ok' => true, 'compte' => ['email' => $x['email'], 'cree' => $x['cree'], 'derniere_connexion' => $x['vu'] ?? null, 'appareils_connectes' => count($x['sessions'] ?? []), 'derniere_sauvegarde' => $x['maj']], 'donnees' => $x['donnees']]);
}

if ($quoi === 'ecrire') {
  [$fichier] = compteDuJeton($q);
  $don = $q['donnees'] ?? null;
  if (!is_array($don) || !is_array($don['tous'] ?? null)) repondre(422, ['ok' => false]);
  $base = (int)($q['base'] ?? -1);
  $r = modifier($fichier, function (&$x) use ($don, $base, $maintenant) {
    if ((int)$x['version'] !== $base) return [['conflit', $x], false]; // un autre appareil a écrit entre-temps
    $x['donnees'] = $don; $x['version']++; $x['maj'] = date('c', $maintenant);
    return [['ok', $x], true];
  });
  if ($r[0] === 'conflit') repondre(409, ['ok' => false, 'erreur' => 'conflit', 'version' => (int)$r[1]['version'], 'maj' => $r[1]['maj'], 'donnees' => $r[1]['donnees']]);
  repondre(200, ['ok' => true, 'version' => (int)$r[1]['version'], 'maj' => $r[1]['maj']]);
}

if ($quoi === 'sortir') {
  [$fichier, $h] = compteDuJeton($q);
  modifier($fichier, function (&$x) use ($h) { unset($x['sessions'][$h]); return [true, true]; });
  repondre(200, ['ok' => true]);
}

if ($quoi === 'supprimer') {
  [$fichier] = compteDuJeton($q);
  modifier($fichier, fn(&$x) => [true, 'effacer']);
  @unlink(dossier('codes') . '/' . basename($fichier));
  repondre(200, ['ok' => true]);
}

repondre(400, ['ok' => false]);
