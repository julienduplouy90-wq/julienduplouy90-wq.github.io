<?php
/* Export CSV des abonnés confirmés : api/abonnes.php?cle=... (clé dans api/config.php).
   Chaque envoi doit contenir le lien de désinscription : <site>/api/inscription.php?d=<jeton> (colonne « desinscription »). */
header('X-Robots-Tag: noindex');
$cfg = @include __DIR__ . '/config.php';
if (!is_array($cfg) || empty($cfg['abonnes_key']) || !hash_equals($cfg['abonnes_key'], (string)($_GET['cle'] ?? ''))) { http_response_code(403); exit('Accès refusé.'); }
$base = $cfg['site_url'] ?? '';
$db = json_decode(@file_get_contents(__DIR__ . '/../data/abonnes.json') ?: '[]', true) ?: [];
header('Content-Type: text/csv; charset=utf-8');
header('Content-Disposition: attachment; filename="abonnes-' . gmdate('Y-m-d') . '.csv"');
$out = fopen('php://output', 'w');
fwrite($out, "\xEF\xBB\xBF");
fputcsv($out, ['email', 'inscrit', 'confirme', 'desinscription'], ';');
foreach ($db as $m => $r) if ($r['statut'] === 'confirme') fputcsv($out, [$m, $r['inscrit'], $r['confirme'] ?? '', $base . 'api/inscription.php?d=' . $r['jeton']], ';');
