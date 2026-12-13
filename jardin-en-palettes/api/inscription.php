<?php
/* Lettre d'information avec double validation (RGPD), sans service tiers.
   POST email            -> enregistre l'adresse « en attente » et envoie un mail de confirmation
   GET  ?c=JETON         -> confirme l'inscription
   GET  ?d=JETON         -> désinscrit (efface l'adresse) ; ce lien figure dans chaque envoi
   Données : data/abonnes.json (dossier interdit au web). Export : api/abonnes.php?cle=... */
header('X-Robots-Tag: noindex');
$cfg = @include __DIR__ . '/config.php'; if (!is_array($cfg)) $cfg = [];
$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
$host = preg_replace('/[^a-z0-9.\-:]/i', '', $_SERVER['HTTP_HOST'] ?? 'localhost');
$base = $cfg['site_url'] ?? (($https ? 'https://' : 'http://') . $host . rtrim(dirname(dirname($_SERVER['SCRIPT_NAME'])), '/') . '/');
$from = $cfg['from'] ?? ('plans@' . preg_replace('/^www\./', '', preg_replace('/:\d+$/', '', $host)));
$file = __DIR__ . '/../data/abonnes.json';
$h = fn($s) => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');

function with_db(string $file, callable $fn) {
  $fh = fopen($file, 'c+'); if (!$fh) return null;
  flock($fh, LOCK_EX);
  $db = json_decode(stream_get_contents($fh) ?: '[]', true) ?: [];
  $now = time();
  foreach ($db as $m => $r) if ($r['statut'] === 'attente' && $now - strtotime($r['inscrit']) > 30 * 86400) unset($db[$m]);
  $res = $fn($db);
  ftruncate($fh, 0); rewind($fh);
  fwrite($fh, json_encode($db, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
  flock($fh, LOCK_UN); fclose($fh);
  return $res;
}
function page_html(string $title, string $text, string $base) {
  header('Content-Type: text/html; charset=utf-8');
  $h = fn($s) => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
  echo '<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>' . $h($title) . ' | Le Jardin en Palettes</title><link rel="stylesheet" href="' . $h($base) . 'assets/site.css"><body><main class="band"><div class="prose"><h1>' . $h($title) . '</h1><p>' . $text . '</p><p><a class="btn" href="' . $h($base) . 'configurateur/">Ouvrir le configurateur</a> <a href="' . $h($base) . '">Accueil</a></p></div></main></body></html>';
  exit;
}
function reply(bool $ok, string $msg, string $base) {
  if (str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json')) {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => $ok, 'message' => $msg], JSON_UNESCAPED_UNICODE); exit;
  }
  page_html($ok ? 'Presque fini' : 'Inscription', htmlspecialchars($msg, ENT_QUOTES, 'UTF-8'), $base);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
  $c = preg_replace('/[^a-f0-9]/', '', $_GET['c'] ?? ''); $d = preg_replace('/[^a-f0-9]/', '', $_GET['d'] ?? '');
  if (strlen($c) === 32) {
    $ok = with_db($file, function (&$db) use ($c) { foreach ($db as $m => &$r) if (hash_equals($r['jeton'], $c)) { $r['statut'] = 'confirme'; $r['confirme'] = $r['confirme'] ?? gmdate('c'); return true; } return false; });
    if ($ok) page_html('Inscription confirmée', 'Merci ! Tu recevras un mail à chaque nouveau plan, et rien d\'autre.', $base);
    page_html('Lien expiré', 'Ce lien de confirmation n\'est plus valable. Tu peux te réinscrire depuis la page d\'accueil.', $base);
  }
  if (strlen($d) === 32) {
    with_db($file, function (&$db) use ($d) { foreach ($db as $m => $r) if (hash_equals($r['jeton'], $d)) unset($db[$m]); });
    page_html('Désinscription faite', 'Ton adresse a été effacée. Tu ne recevras plus de mail du Jardin en Palettes.', $base);
  }
  http_response_code(400); page_html('Lien incomplet', 'Ce lien est incomplet.', $base);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
if (!empty($_POST['site_web'])) reply(true, 'Merci ! Regarde ta boîte mail pour confirmer.', $base); // piège à robots
$mail = strtolower(trim((string)($_POST['email'] ?? '')));
if (strlen($mail) > 190 || !filter_var($mail, FILTER_VALIDATE_EMAIL)) reply(false, 'Cette adresse e-mail ne semble pas valide.', $base);

$res = with_db($file, function (&$db) use ($mail) {
  $now = time();
  $recent = 0; foreach ($db as $r) if ($r['statut'] === 'attente' && $now - strtotime($r['inscrit']) < 3600) $recent++;
  if ($recent > 30) return 'charge';
  if (isset($db[$mail]) && $db[$mail]['statut'] === 'confirme') return 'deja';
  if (isset($db[$mail]) && $now - strtotime($db[$mail]['envoi'] ?? $db[$mail]['inscrit']) < 600) return 'attendre';
  $db[$mail] = ['statut' => 'attente', 'jeton' => $db[$mail]['jeton'] ?? bin2hex(random_bytes(16)), 'inscrit' => $db[$mail]['inscrit'] ?? gmdate('c'), 'envoi' => gmdate('c')];
  return $db[$mail]['jeton'];
});
if ($res === null) reply(false, 'L\'inscription est momentanément indisponible. Réessaie plus tard.', $base);
if ($res === 'deja') reply(true, 'Tu es déjà inscrit : tu recevras les prochains plans.', $base);
if ($res === 'attendre') reply(true, 'Un mail de confirmation vient déjà de partir : regarde ta boîte (et les indésirables).', $base);
if ($res === 'charge') reply(false, 'Trop d\'inscriptions en ce moment. Réessaie dans une heure.', $base);

$link = $base . 'api/inscription.php?c=' . $res;
$stop = $base . 'api/inscription.php?d=' . $res;
$body = "Bonjour,\r\n\r\nPour recevoir les plans du Jardin en Palettes, confirme ton adresse en ouvrant ce lien :\r\n$link\r\n\r\nSi tu n'as rien demandé, ignore ce mail : ton adresse sera effacée d'elle-même dans 30 jours.\r\n\r\nÀ bientôt,\r\nJulien, Le Jardin en Palettes\r\n";
$headers = "From: Le Jardin en Palettes <$from>\r\nReply-To: $from\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\nList-Unsubscribe: <$stop>";
$sent = @mail($mail, '=?UTF-8?B?' . base64_encode('Confirme ton inscription au Jardin en Palettes') . '?=', $body, $headers, '-f' . $from);
if (!$sent) reply(false, 'Le mail de confirmation n\'a pas pu partir. Réessaie plus tard.', $base);
reply(true, 'Merci ! Regarde ta boîte mail et clique sur le lien pour confirmer.', $base);
