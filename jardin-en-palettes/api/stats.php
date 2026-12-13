<?php
/* Tableau des statistiques : api/stats.php?cle=VOTRE_CLE (clé dans api/config.php). */
header('X-Robots-Tag: noindex');
$cfg = @include __DIR__ . '/config.php';
if (!is_array($cfg) || empty($cfg['stats_key']) || !hash_equals($cfg['stats_key'], (string)($_GET['cle'] ?? ''))) { http_response_code(403); exit('Accès refusé.'); }
$data = json_decode(@file_get_contents(__DIR__ . '/../data/stats.json') ?: '{}', true) ?: [];
krsort($data);
$keys = [];
foreach ($data as $row) foreach ($row as $k => $v) $keys[$k] = ($keys[$k] ?? 0) + $v;
arsort($keys);
$h = fn($s) => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
echo '<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Statistiques</title><style>body{font:15px system-ui;margin:20px}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:4px 8px;text-align:right}th:first-child,td:first-child{text-align:left}</style><h1>Statistiques</h1>';
echo '<table><tr><th>Jour</th>'; foreach ($keys as $k => $t) echo '<th>' . $h($k) . '<br><small>' . $t . '</small></th>'; echo '</tr>';
foreach ($data as $d => $row) { echo '<tr><td>' . $h($d) . '</td>'; foreach ($keys as $k => $t) echo '<td>' . ($row[$k] ?? '') . '</td>'; echo '</tr>'; }
echo '</table>';
