<?php
/* Mesure d'audience sans cookie : compte les pages vues et quelques actions, par jour.
   Aucune adresse IP ni identifiant n'est enregistré : seulement des totaux dans data/stats.json.
   Consultation : télécharger data/stats.json depuis le gestionnaire de fichiers Hostinger,
   ou ouvrir api/stats.php?cle=... (clé définie dans api/config.php, non versionné). */
header('Content-Type: text/plain; charset=utf-8');
header('X-Robots-Tag: noindex');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
$ua = $_SERVER['HTTP_USER_AGENT'] ?? '';
if ($ua === '' || preg_match('/bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse/i', $ua)) { http_response_code(204); exit; }
$events = ['vue','partage','whatsapp','impression','inverse','modele','inscription','montage3d','atelier','youtube'];
$e = $_POST['e'] ?? 'vue';
if (!in_array($e, $events, true)) { http_response_code(400); exit; }
$p = $_POST['p'] ?? '/';
if (!preg_match('#^/[a-z0-9/_-]{0,80}$#', $p)) $p = '/autre';
$key = $e === 'vue' ? 'vue ' . $p : $e;
$file = __DIR__ . '/../data/stats.json';
$fh = fopen($file, 'c+');
if (!$fh) { http_response_code(500); exit; }
flock($fh, LOCK_EX);
$data = json_decode(stream_get_contents($fh) ?: '{}', true) ?: [];
$day = gmdate('Y-m-d');
$data[$day][$key] = ($data[$day][$key] ?? 0) + 1;
/* conservation : 25 mois au plus */
$limit = gmdate('Y-m-d', strtotime('-25 months'));
foreach (array_keys($data) as $d) if ($d < $limit) unset($data[$d]);
ksort($data);
ftruncate($fh, 0); rewind($fh);
fwrite($fh, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
flock($fh, LOCK_UN); fclose($fh);
http_response_code(204);
