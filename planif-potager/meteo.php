<?php
/* Prévisions pour « La météo du potager » (meteo.js).
   GET ?lat=43.06&lon=0.13  ->  { maj, pas: [[heure, heures, temp, min, max, pluie, ciel, vent (m/s), d'où il vient (degrés)], ...] }
   Source : MET Norway (api.met.no), CC BY 4.0. Leurs règles : passer par un serveur, s'identifier, garder la réponse
   jusqu'à son expiration. L'adresse du visiteur ne leur est donc jamais envoyée, et rien n'est noté ici sur lui. */
const PAR_HEURE = 1500; // demandes à MET Norway, au plus
header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');
header('Cache-Control: no-store');
function finir($code, $x) { http_response_code($code); echo json_encode($x); exit; }

$lat = filter_var($_GET['lat'] ?? null, FILTER_VALIDATE_FLOAT);
$lon = filter_var($_GET['lon'] ?? null, FILTER_VALIDATE_FLOAT);
if ($lat === false || $lon === false || $lat < 41 || $lat > 51.5 || $lon < -5.5 || $lon > 10) finir(422, ['ok' => false]);
$lat = number_format($lat, 2, '.', ''); $lon = number_format($lon, 2, '.', ''); // à 1 km près : assez, et partagé entre voisins

$racine = rtrim($_SERVER['DOCUMENT_ROOT'] ?? '', '/');
$d = dirname($racine) . '/donnees-planif-potager/meteo';
if ($racine === '' || (!is_dir($d) && !@mkdir($d, 0750, true)) || !is_writable($d)) finir(500, ['ok' => false]);
$f = "$d/{$lat}_{$lon}_vent.json";
$garde = is_file($f) ? json_decode(file_get_contents($f), true) : null;
if ($garde && $garde['expire'] > time()) finir(200, $garde['rep']);
$secours = fn($code) => $garde && $garde['rep']['maj'] > time() - 172800 ? finir(200, $garde['rep']) : finir($code, ['ok' => false]);

// Compteur de l'heure, et ménage des vieux fichiers.
$c = fopen("$d/compteur", 'c+'); flock($c, LOCK_EX);
[$h, $n] = array_pad(explode(' ', stream_get_contents($c)), 2, 0);
if ($h !== date('YmdH')) { $h = date('YmdH'); $n = 0; foreach (glob("$d/*.json") as $v) if (filemtime($v) < time() - 172800) @unlink($v); }
$n = (int)$n + 1; rewind($c); ftruncate($c, 0); fwrite($c, "$h $n"); fclose($c);
if ($n > PAR_HEURE) $secours(503);

$expire = 0;
$q = curl_init("https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=$lat&lon=$lon");
curl_setopt_array($q, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 12, CURLOPT_FOLLOWLOCATION => true, CURLOPT_ENCODING => '',
  CURLOPT_USERAGENT => 'PlanifPotager/1.0 https://' . preg_replace('/[^a-z0-9.:-]/i', '', $_SERVER['HTTP_HOST'] ?? ''),
  CURLOPT_HEADERFUNCTION => function ($q, $l) use (&$expire) { if (stripos($l, 'expires:') === 0) $expire = (int)strtotime(trim(substr($l, 8))); return strlen($l); }]);
$t = curl_exec($q); $code = curl_getinfo($q, CURLINFO_RESPONSE_CODE); curl_close($q);
$x = in_array($code, [200, 203], true) ? json_decode((string)$t, true) : null;
$serie = $x['properties']['timeseries'] ?? null;
if (!$serie) $secours(502);
$pas = [];
foreach ($serie as $i => $s) {
  $a = strtotime($s['time']); $b = isset($serie[$i + 1]) ? strtotime($serie[$i + 1]['time']) : $a + 21600;
  $n1 = $s['data']['next_1_hours'] ?? null; $n6 = $s['data']['next_6_hours'] ?? null; $long = $b - $a > 3600 || !$n1; $p = $long ? $n6 : $n1;
  $temp = $s['data']['instant']['details']['air_temperature'] ?? null; if ($temp === null) continue;
  $pas[] = [$a, $long ? 6 : 1, $temp, $long ? ($n6['details']['air_temperature_min'] ?? $temp) : $temp, $long ? ($n6['details']['air_temperature_max'] ?? $temp) : $temp, $p['details']['precipitation_amount'] ?? 0, $p['summary']['symbol_code'] ?? '', $s['data']['instant']['details']['wind_speed'] ?? null, $s['data']['instant']['details']['wind_from_direction'] ?? null];
}
$rep = ['ok' => true, 'maj' => time(), 'pas' => $pas];
@file_put_contents($f, json_encode(['expire' => max($expire, time() + 1800), 'rep' => $rep]), LOCK_EX);
finir(200, $rep);
