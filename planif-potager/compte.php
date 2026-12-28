<?php
/* Compte facultatif de Mister Potager : connexion par un code à usage unique reçu par e-mail, ou par un mot de passe choisi ensuite,
   et sauvegarde en ligne des potagers (plans, carnets, notes) pour les retrouver sur un autre appareil.

   POST (JSON)
     { quoi: "code", email }                    envoie un code à 6 chiffres, valable 1 heure
     { quoi: "entrer", email, code }            vérifie le code ; crée le compte au besoin ; rend un jeton de session
     { quoi: "entrer-mdp", email, mdp }         vérifie le mot de passe d'un compte qui en a un ; rend un jeton de session
     { quoi: "mdp", jeton, mdp }                choisit ou change le mot de passe ; en cas de changement, les autres appareils sont déconnectés
     { quoi: "lire", jeton }                    rend { donnees, version, maj, mdp: a-t-il un mot de passe ? }
     { quoi: "ecrire", jeton, donnees, base }   enregistre si la version du serveur est encore « base », sinon 409 + la version du serveur
     { quoi: "exporter", jeton }                tout ce que le serveur garde sur la personne
     { quoi: "sortir", jeton }                  oublie ce jeton (déconnexion de cet appareil)
     { quoi: "supprimer", jeton }               efface le compte et ses données

   Données rangées HORS de public_html (la mise en ligne vide ce dossier), un fichier par compte, nommé par
   l'empreinte de l'adresse. Le jeton est « <empreinte>.<secret> » : seule l'empreinte du secret est gardée,
   et un jeton n'ouvre que le fichier de son compte. Pas de base de données, donc pas de requêtes SQL.
   Créer un compte n'inscrit à aucune liste d'e-mails (attente.php s'en occupe, avec son propre accord).

   Envoi des e-mails : Hostinger refuse l'envoi simple (mail()) depuis une adresse qui n'est pas une vraie boîte.
   On passe donc par une boîte e-mail Hostinger (SMTP). Son adresse et son mot de passe sont saisis par le propriétaire
   dans son tableau de bord (/dashboard, carte « E-mails de connexion »), qui appelle :
     { quoi: "reglage-mail", cle, adresse, mdp }   vérifie la clé du tableau de bord, essaie d'envoyer un e-mail
                                                   d'essai à cette adresse, puis seulement enregistre le réglage
     { quoi: "photo-ecrire", jeton, pid, photo } garde la photo aérienne d'un potager du compte (« version|data:image/jpeg;base64,… »)
     { quoi: "photo-lire", jeton, pid }         rend cette photo. « lire » dit lesquelles sont gardées : photos: { pid: version }
     { quoi: "etat-mail", cle }                    dit quelle adresse envoie (jamais le mot de passe)
   Le réglage est écrit dans donnees-planif-potager/config-compte.json, hors de public_html, jamais dans le dépôt. */
const EMPREINTE_BILAN = '91705b60932a9ae02b70a4f098b172c4ec45df71ea120c4114b71478e5ac229a'; // même clé que le tableau de bord
header('X-Robots-Tag: noindex');
header('Cache-Control: no-store');
header('Referrer-Policy: no-referrer');
date_default_timezone_set('Europe/Paris');

const CODE_MINUTES = 60;          // durée de vie d'un code (1 h, demande de l'utilisateur du 2026-12-26)
const CODE_ESSAIS = 5;            // essais par code, puis il ne vaut plus rien
const CODES_PAR_HEURE = 5;        // codes demandés par adresse et par heure
const DEMANDES_PAR_HEURE_IP = 30; // codes demandés par connexion et par heure
const MDP_ESSAIS = 10;            // mots de passe essayés par compte et par heure ; au-delà, il reste le code par e-mail
const MDP_ESSAIS_IP = 30;         // mots de passe essayés par connexion et par heure
const SESSION_JOURS = 365;        // un appareil reste connecté un an
const SESSIONS_MAX = 10;          // appareils connectés en même temps
const TAILLE_MAX = 3000000;       // octets de données par compte
const PHOTO_MAX = 1600000;        // octets par photo aérienne (l'appli n'en garde pas de plus lourde)
const PHOTOS_MAX = 12000000;      // octets de photos par compte

function repondre($code, $corps) {
  http_response_code($code);
  header('Content-Type: application/json; charset=utf-8');
  echo json_encode($corps, JSON_UNESCAPED_UNICODE);
  exit;
}
function dossier($sous = '') {
  $racine = rtrim($_SERVER['DOCUMENT_ROOT'] ?? '', '/');
  // Les deux adresses (misterpotager.com et l'ancienne) partagent les mêmes données : celles rangées à côté de la nouvelle.
  $d = dirname($racine) . '/donnees-planif-potager'; $n = dirname($racine, 2) . '/misterpotager.com/donnees-planif-potager'; if (@is_dir($n)) $d = $n;
  if ($sous) $d .= "/$sous";
  if ($racine === '' || (!is_dir($d) && !@mkdir($d, 0750, true)) || !is_writable($d)) repondre(500, ['ok' => false]);
  return $d;
}
// Réglages : config-compte.php (écrit à la main, facultatif) puis config-compte.json (écrit par le tableau de bord).
// Le JSON est lu à chaque fois : un fichier PHP inclus peut rester en cache plusieurs minutes après sa modification.
function reglages() {
  $f = dossier() . '/config-compte.php'; $j = dossier() . '/config-compte.json';
  $c = is_file($f) ? include $f : [];
  $d = is_file($j) ? json_decode(file_get_contents($j), true) : [];
  return array_merge(is_array($c) ? $c : [], is_array($d) ? $d : []);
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
// Envoie un e-mail en deux versions, texte et page simple : un message bien formé est moins souvent pris pour un indésirable.
// Par la boîte Hostinger si elle est réglée (SMTP), sinon par mail().
function envoyerMail($c, $a, $sujet, $texte, $html = '') {
  $de = $c['smtp_utilisateur'] ?? ($c['expediteur'] ?? '');
  $hote = preg_replace('/[^a-z0-9.-]/i', '', $_SERVER['HTTP_HOST'] ?? 'localhost');
  if (!filter_var($de, FILTER_VALIDATE_EMAIL)) $de = 'no-reply@' . preg_replace('/^www\./', '', $hote);
  $s64 = '=?UTF-8?B?' . base64_encode($sujet) . '?=';
  if ($html === '') $html = '<p>' . str_replace("\r\n", '<br>', str_replace("\r\n\r\n", '</p><p>', htmlspecialchars(trim($texte)))) . '</p>';
  $html = "<!DOCTYPE html>\r\n<html lang=\"fr\"><head><meta charset=\"utf-8\"><title>" . htmlspecialchars($sujet) . "</title></head>\r\n<body style=\"margin:0;padding:24px;font:17px/1.5 Arial,Helvetica,sans-serif;color:#14251c;background:#ffffff\">$html</body></html>\r\n";
  $sep = 'mp-' . bin2hex(random_bytes(12));
  $partie = fn($type, $x) => "--$sep\r\nContent-Type: $type; charset=UTF-8\r\nContent-Transfer-Encoding: quoted-printable\r\n\r\n" . quoted_printable_encode($x) . "\r\n";
  $corps = $partie('text/plain', $texte) . $partie('text/html', $html) . "--$sep--\r\n";
  $entetes = "From: Mister Potager <$de>\r\nMIME-Version: 1.0\r\nContent-Type: multipart/alternative; boundary=\"$sep\"\r\nAuto-Submitted: auto-generated";
  if (empty($c['smtp_mdp'])) return @mail($a, $s64, $corps, $entetes, "-f$de");
  return smtp($c['smtp_hote'] ?? 'smtp.hostinger.com', (int)($c['smtp_port'] ?? 465), $de, $c['smtp_mdp'], $a, $s64, $entetes, $corps, !empty($c['smtp_sans_verif']));
}
// Petit client SMTP (SSL direct, AUTH LOGIN), sans dépendance. Rend true si le serveur a accepté le message.
function smtp($hote, $port, $de, $mdp, $a, $sujet, $entetes, $corps, $sansVerif = false) {
  $ctx = stream_context_create(['ssl' => $sansVerif ? ['verify_peer' => false, 'verify_peer_name' => false] : []]);
  $s = @stream_socket_client("ssl://$hote:$port", $en, $es, 15, STREAM_CLIENT_CONNECT, $ctx);
  if (!$s) return false;
  stream_set_timeout($s, 40); // le serveur a mis 13 s à répondre le 2026-12-26
  $lire = function () use ($s) { $r = ''; while (($l = fgets($s, 515)) !== false) { $r .= $l; if (strlen($l) < 4 || $l[3] === ' ') break; } return $r; };
  $dire = function ($t, $attendu) use ($s, $lire) { if ($t !== null) fwrite($s, $t . "\r\n"); return (int)substr($lire(), 0, 3) === $attendu; };
  $id = bin2hex(random_bytes(12)) . '@' . substr(strrchr($de, '@'), 1);
  $corps = str_replace("\n.", "\n..", $corps);
  $msg = "$entetes\r\nTo: <$a>\r\nSubject: $sujet\r\nDate: " . date('r') . "\r\nMessage-ID: <$id>\r\n\r\n$corps\r\n.";
  $ok = $dire(null, 220) && $dire('EHLO ' . preg_replace('/[^a-z0-9.-]/i', '', $_SERVER['HTTP_HOST'] ?? 'localhost'), 250) && $dire('AUTH LOGIN', 334) && $dire(base64_encode($de), 334) && $dire(base64_encode($mdp), 235)
    && $dire("MAIL FROM:<$de>", 250) && $dire("RCPT TO:<$a>", 250) && $dire('DATA', 354) && $dire($msg, 250);
  @fwrite($s, "QUIT\r\n"); fclose($s);
  return $ok;
}
// Les potagers sont gardés en texte et rendus tels quels : décodés en tableaux PHP, les objets vides « {} » deviendraient des listes « [] ».
function potagers($x) { return is_string($x['donnees'] ?? null) ? json_decode($x['donnees']) : ($x['donnees'] ?? null); }
// Les photos aériennes d'un compte, une par potager, rangées à part : [pid => fichier].
function photosDe($fichier) {
  $L = [];
  foreach (glob(dossier('photos') . '/' . basename($fichier, '.json') . '-*.txt') ?: [] as $f) $L[substr(basename($f, '.txt'), 65)] = $f;
  return $L;
}
// Les potagers du compte qui ont une photo : un potager supprimé, ou sa photo retirée, et elle disparaît aussi du serveur.
function avecPhoto($don) {
  $L = [];
  foreach (is_array($don->tous ?? null) ? $don->tous : [] as $p) if (is_object($p->etat->calque ?? null)) $L[(string)($p->pid ?? '')] = 1;
  return $L;
}
// Ouvre une session de plus sur un compte (en mémoire) : seule l'empreinte du secret est gardée.
function ouvrirSession(&$x, $s, $maintenant) {
  $x['sessions'] = array_filter($x['sessions'] ?? [], fn($t) => $t > $maintenant);
  asort($x['sessions']); while (count($x['sessions']) >= SESSIONS_MAX) array_shift($x['sessions']);
  $x['sessions'][hash('sha256', $s)] = $maintenant + SESSION_JOURS * 86400;
  $x['vu'] = date('c', $maintenant);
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
  if (!empty($c['codes_dans_un_fichier'])) { // essais sur un ordinateur de test seulement, jamais en ligne
    file_put_contents(dossier() . '/codes-essai.log', "$mail $code\n", FILE_APPEND | LOCK_EX);
    if (empty($c['smtp_mdp'])) repondre(200, ['ok' => true]);
  }
  $texte = "Bonjour,\r\n\r\nVotre code pour vous connecter à Mister Potager : $code\r\n\r\nIl est valable 1 heure et ne sert qu'une fois. Revenez dans l'application et tapez-le.\r\n\r\nVous recevez ce message parce que cette adresse a été écrite dans l'application Mister Potager. Si ce n'est pas vous, ignorez-le : personne ne peut entrer sans ce code.\r\n\r\nMister Potager, l'application pour dessiner son potager\r\nUne question ? Répondez simplement à cet e-mail.\r\n";
  $html = "<p>Bonjour,</p>\r\n<p>Votre code pour vous connecter à Mister Potager :</p>\r\n<p style=\"font-size:32px;font-weight:bold;letter-spacing:4px;color:#14382a;margin:8px 0 20px\">$code</p>\r\n<p>Il est valable 1 heure et ne sert qu'une fois. Revenez dans l'application et tapez-le.</p>\r\n<p style=\"font-size:14px;color:#55625a\">Vous recevez ce message parce que cette adresse a été écrite dans l'application Mister Potager. Si ce n'est pas vous, ignorez-le&nbsp;: personne ne peut entrer sans ce code.</p>\r\n<p style=\"font-size:14px;color:#55625a\">Mister Potager, l'application pour dessiner son potager<br>Une question&nbsp;? Répondez simplement à cet e-mail.</p>\r\n";
  if (!envoyerMail($c, $mail, "Votre code Mister Potager : $code", $texte, $html)) repondre(502, ['ok' => false, 'erreur' => 'envoi']);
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
  $nouveau = modifier(dossier('comptes') . "/$id.json", function (&$x) use ($mail, $s, $maintenant, &$aMdp) {
    $neuf = empty($x['email']);
    if ($neuf) $x = ['email' => $mail, 'cree' => date('c', $maintenant), 'version' => 0, 'donnees' => null, 'maj' => null, 'sessions' => []];
    ouvrirSession($x, $s, $maintenant); $aMdp = !empty($x['mdp']);
    return [$neuf, true];
  });
  repondre(200, ['ok' => true, 'jeton' => "$id.$s", 'nouveau' => $nouveau, 'mdp' => $aMdp]);
}

if ($quoi === 'entrer-mdp') {
  $mail = adresse($q); $id = $empreinte($mail);
  $mdp = is_string($q['mdp'] ?? null) ? $q['mdp'] : '';
  if ($mdp === '' || strlen($mdp) > 72) repondre(403, ['ok' => false, 'erreur' => 'mdp']);
  // L'essai est compté avant d'être vérifié : plusieurs demandes en même temps ne passent pas à travers la limite.
  $cIp = 'mi|' . hash('sha256', 'ip|' . ($_SERVER['REMOTE_ADDR'] ?? '')); $cId = "mc|$id";
  $trop = modifier(dossier() . '/limites.json', function (&$x) use ($cIp, $cId, $maintenant) {
    foreach ($x as $k => $l) { $x[$k] = array_values(array_filter($l, fn($t) => $t > $maintenant - 3600)); if (!$x[$k]) unset($x[$k]); }
    if (count($x[$cIp] ?? []) >= MDP_ESSAIS_IP || count($x[$cId] ?? []) >= MDP_ESSAIS) return [true, true];
    $x[$cIp][] = $maintenant; $x[$cId][] = $maintenant; return [false, true];
  });
  if ($trop) repondre(429, ['ok' => false, 'erreur' => 'trop']);
  $fichier = dossier('comptes') . "/$id.json";
  $h = is_file($fichier) ? ((json_decode(file_get_contents($fichier), true) ?: [])['mdp'] ?? '') : '';
  // Même réponse et même durée, que le compte existe ou non : on n'apprend pas qui est inscrit.
  $bon = $h ? password_verify($mdp, $h) : !password_hash($mdp, PASSWORD_DEFAULT); // un calcul aussi long, et jamais bon
  if (!$bon) repondre(403, ['ok' => false, 'erreur' => 'mdp']);
  $s = secret();
  modifier($fichier, function (&$x) use ($s, $maintenant) { ouvrirSession($x, $s, $maintenant); return [true, true]; });
  modifier(dossier() . '/limites.json', function (&$x) use ($cId) { unset($x[$cId]); return [true, true]; });
  repondre(200, ['ok' => true, 'jeton' => "$id.$s", 'nouveau' => false, 'mdp' => true]);
}

if ($quoi === 'mdp') {
  [$fichier, $h] = compteDuJeton($q);
  $mdp = is_string($q['mdp'] ?? null) ? $q['mdp'] : '';
  $x = json_decode(file_get_contents($fichier), true) ?: [];
  if (mb_strlen($mdp) < 8) repondre(422, ['ok' => false, 'erreur' => 'court']);
  if (strlen($mdp) > 72 || preg_match('/[\x00-\x1f\x7f]/', $mdp)) repondre(422, ['ok' => false, 'erreur' => 'long']); // bcrypt ne lit que 72 octets
  $bas = mb_strtolower($mdp);
  if ($bas === ($x['email'] ?? '') || count(array_unique(mb_str_split($bas))) < 3 || in_array($bas, ['12345678', '123456789', '1234567890', '87654321', 'motdepasse', 'azertyuiop', 'azerty123', 'qwertyuiop', 'password', 'password1', 'jardinier', 'monpotager', 'misterpotager', 'mister potager'], true)) repondre(422, ['ok' => false, 'erreur' => 'facile']);
  $mh = password_hash($mdp, PASSWORD_DEFAULT);
  $change = modifier($fichier, function (&$x) use ($mh, $h) {
    $avait = !empty($x['mdp']); $x['mdp'] = $mh;
    if ($avait) $x['sessions'] = array_intersect_key($x['sessions'], [$h => 1]); // il a changé : les autres appareils devront le taper
    return [$avait, true];
  });
  repondre(200, ['ok' => true, 'change' => $change]);
}

if ($quoi === 'lire' || $quoi === 'exporter') {
  [$fichier] = compteDuJeton($q);
  $x = json_decode(file_get_contents($fichier), true) ?: [];
  $photos = [];
  foreach (photosDe($fichier) as $pid => $f) $photos[$pid] = $quoi === 'lire' ? (int)file_get_contents($f, false, null, 0, 20) : explode('|', file_get_contents($f), 2)[1] ?? '';
  if ($quoi === 'lire') repondre(200, ['ok' => true, 'email' => $x['email'], 'version' => (int)$x['version'], 'maj' => $x['maj'], 'mdp' => !empty($x['mdp']), 'photos' => (object)$photos, 'donnees' => potagers($x)]);
  repondre(200, ['ok' => true, 'compte' => ['email' => $x['email'], 'cree' => $x['cree'], 'derniere_connexion' => $x['vu'] ?? null, 'mot_de_passe' => empty($x['mdp']) ? 'non' : 'oui (gardé sous forme chiffrée)', 'appareils_connectes' => count($x['sessions'] ?? []), 'derniere_sauvegarde' => $x['maj']], 'photos' => (object)$photos, 'donnees' => potagers($x)]);
}

if ($quoi === 'ecrire') {
  [$fichier] = compteDuJeton($q);
  $don = json_decode($brut)->donnees ?? null; // en objets, pas en tableaux
  if (!is_object($don) || !is_array($don->tous ?? null)) repondre(422, ['ok' => false]);
  $don = json_encode($don, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRESERVE_ZERO_FRACTION);
  $base = (int)($q['base'] ?? -1);
  $r = modifier($fichier, function (&$x) use ($don, $base, $maintenant) {
    if ((int)$x['version'] !== $base) return [['conflit', $x], false]; // un autre appareil a écrit entre-temps
    $x['donnees'] = $don; $x['version']++; $x['maj'] = date('c', $maintenant);
    return [['ok', $x], true];
  });
  if ($r[0] === 'conflit') repondre(409, ['ok' => false, 'erreur' => 'conflit', 'version' => (int)$r[1]['version'], 'maj' => $r[1]['maj'], 'donnees' => potagers($r[1])]);
  foreach (array_diff_key(photosDe($fichier), avecPhoto(potagers($r[1]))) as $f) @unlink($f);
  repondre(200, ['ok' => true, 'version' => (int)$r[1]['version'], 'maj' => $r[1]['maj']]);
}

if ($quoi === 'photo-lire' || $quoi === 'photo-ecrire') {
  [$fichier] = compteDuJeton($q);
  $pid = is_int($q['pid'] ?? null) && $q['pid'] > 0 ? (string)$q['pid'] : ''; $L = photosDe($fichier);
  if ($quoi === 'photo-lire') isset($L[$pid]) ? repondre(200, ['ok' => true, 'photo' => file_get_contents($L[$pid])]) : repondre(404, ['ok' => false]);
  $ph = is_string($q['photo'] ?? null) ? $q['photo'] : '';
  if (strlen($ph) > PHOTO_MAX) repondre(413, ['ok' => false]);
  // Une vraie image JPEG, rien d'autre, et seulement pour un potager du compte qui attend une photo.
  $m = explode('|data:image/jpeg;base64,', $ph, 2); $im = count($m) === 2 && preg_match('/^\d{1,14}$/', $m[0]) ? base64_decode($m[1], true) : false;
  if (!$im || substr($im, 0, 3) !== "\xFF\xD8\xFF" || !isset(avecPhoto(potagers(json_decode(file_get_contents($fichier), true) ?: []))[$pid])) repondre(422, ['ok' => false]);
  unset($L[$pid]);
  if (array_sum(array_map('filesize', $L)) + strlen($ph) > PHOTOS_MAX) repondre(413, ['ok' => false]);
  $f = dossier('photos') . '/' . basename($fichier, '.json') . "-$pid.txt"; $tmp = $f . '.' . bin2hex(random_bytes(4));
  if (file_put_contents($tmp, $ph) !== strlen($ph) || !rename($tmp, $f)) { @unlink($tmp); repondre(500, ['ok' => false]); }
  repondre(200, ['ok' => true]);
}

if ($quoi === 'sortir') {
  [$fichier, $h] = compteDuJeton($q);
  modifier($fichier, function (&$x) use ($h) { unset($x['sessions'][$h]); return [true, true]; });
  repondre(200, ['ok' => true]);
}

if ($quoi === 'supprimer') {
  [$fichier] = compteDuJeton($q);
  foreach (photosDe($fichier) as $f) @unlink($f);
  modifier($fichier, fn(&$x) => [true, 'effacer']);
  @unlink(dossier('codes') . '/' . basename($fichier));
  repondre(200, ['ok' => true]);
}

if ($quoi === 'reglage-mail' || $quoi === 'etat-mail') {
  // La clé envoyée, ou le témoin de l'appareil du propriétaire (attente.php, acces.json).
  $t = $_COOKIE['mp_tableau'] ?? null; $a = dossier() . '/acces.json';
  $la = isset($q['cle']) ? is_string($q['cle']) && hash_equals(EMPREINTE_BILAN, hash('sha256', $q['cle'])) : is_string($t) && is_file($a) && ((json_decode(file_get_contents($a), true) ?: [])['temoins'][hash('sha256', $t)] ?? 0) > time();
  if (!$la) { sleep(1); repondre(403, ['ok' => false]); }
  $c = reglages(); $f = dossier() . '/config-compte.json';
  if ($quoi === 'etat-mail') repondre(200, ['ok' => true, 'adresse' => !empty($c['smtp_mdp']) ? $c['smtp_utilisateur'] : null]);
  $adr = is_string($q['adresse'] ?? null) ? strtolower(trim($q['adresse'])) : '';
  $mdp = is_string($q['mdp'] ?? null) ? $q['mdp'] : '';
  if (!filter_var($adr, FILTER_VALIDATE_EMAIL) || $mdp === '' || strlen($mdp) > 200) repondre(422, ['ok' => false, 'erreur' => 'champs']);
  $essai = $c + ['smtp_hote' => 'smtp.hostinger.com', 'smtp_port' => 465];
  $essai['smtp_utilisateur'] = $adr; $essai['smtp_mdp'] = $mdp;
  if (!envoyerMail($essai, $adr, 'Mister Potager : e-mails de connexion branchés', "Bonjour,\r\n\r\nCet e-mail d'essai confirme que Mister Potager peut envoyer les codes de connexion depuis $adr.\r\n\r\nMister Potager\r\n"))
    repondre(502, ['ok' => false, 'erreur' => 'smtp']);
  $ok = file_put_contents($f, json_encode(array_intersect_key($essai, array_flip(['smtp_hote', 'smtp_port', 'smtp_utilisateur', 'smtp_mdp', 'smtp_sans_verif']))), LOCK_EX);
  if ($ok === false) repondre(500, ['ok' => false]);
  @chmod($f, 0640);
  repondre(200, ['ok' => true, 'adresse' => $adr]);
}

repondre(400, ['ok' => false]);
