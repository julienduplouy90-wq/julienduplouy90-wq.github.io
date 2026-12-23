<?php
/* Liste d'attente de la « Version complète » de Planif'Potager.
   POST (JSON) { quoi: "ouverture" | "clic" }        compte du jour, sans rien sur la personne
               { quoi: "inscrit", email, accord }     ajoute l'adresse
               { quoi: "retrait", email }             l'efface
               { quoi: "essai" }                      dit si le serveur peut enregistrer
   GET ?bilan=<clé>                                   la page des résultats
   Les données sont rangées HORS de public_html : la mise en ligne vide ce dossier.
   Seule l'empreinte de la clé est ici : le dépôt est public. */
const EMPREINTE = '91705b60932a9ae02b70a4f098b172c4ec45df71ea120c4114b71478e5ac229a';
const MAX_PAR_JOUR = 500; // au-delà, un robot
header('X-Robots-Tag: noindex');
header('Cache-Control: no-store');
header('Referrer-Policy: no-referrer');
date_default_timezone_set('Europe/Paris');

function repondre($code, $corps) {
  http_response_code($code);
  header('Content-Type: application/json; charset=utf-8');
  echo json_encode($corps);
  exit;
}
function dossier() {
  $racine = rtrim($_SERVER['DOCUMENT_ROOT'] ?? '', '/');
  $d = dirname($racine) . '/donnees-planif-potager';
  if ($racine === '' || (!is_dir($d) && !@mkdir($d, 0750, true)) || !is_writable($d)) return null;
  return $d;
}
// Lit, transforme et réécrit le fichier sans qu'une autre visite passe au milieu.
function modifier($d, $faire) {
  $f = fopen($d . '/attente.json', 'c+');
  if (!$f || !flock($f, LOCK_EX)) return null;
  $x = json_decode(stream_get_contents($f), true) ?: [];
  $x += ['jours' => [], 'liste' => []];
  $r = $faire($x);
  $txt = json_encode($x);
  rewind($f); ftruncate($f, 0); fwrite($f, $txt); fflush($f); flock($f, LOCK_UN); fclose($f);
  return $r;
}

$methode = $_SERVER['REQUEST_METHOD'] ?? '';
if ($methode === 'GET') {
  if (!is_string($_GET['bilan'] ?? null) || !hash_equals(EMPREINTE, hash('sha256', $_GET['bilan']))) repondre(403, ['ok' => false]);
  $d = dossier();
  $x = ($d && is_file("$d/attente.json") ? json_decode(file_get_contents("$d/attente.json"), true) : null) ?: [];
  $jours = $x['jours'] ?? []; $liste = $x['liste'] ?? []; krsort($jours);
  $total = fn($k) => array_sum(array_map(fn($j) => $j[$k] ?? 0, $jours));
  $e = fn($t) => htmlspecialchars((string)$t, ENT_QUOTES, 'UTF-8');
  $o = $total('ouverture'); $c = $total('clic'); $n = count($liste);
  header('Content-Type: text/html; charset=utf-8');
  echo '<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Liste d\'attente</title><style>body{font:17px/1.45 system-ui,sans-serif;max-width:620px;margin:0 auto;padding:20px 16px;color:#1f2a22;background:#f6f7f2}.c{display:flex;gap:10px}.c div{flex:1;background:#fff;border-radius:14px;padding:12px;text-align:center}.c b{display:block;font-size:30px;color:#1f4d2b}table{width:100%;border-collapse:collapse;background:#fff;border-radius:14px}td,th{padding:8px 10px;text-align:left;border-top:1px solid #e5e8df}textarea{width:100%;box-sizing:border-box;font:inherit;border-radius:12px;padding:10px}</style>';
  echo '<h1>Version complète : qui est intéressé ?</h1><div class="c"><div><b>' . $o . '</b>visites</div><div><b>' . $c . '</b>clics</div><div><b>' . $n . '</b>inscrits</div></div>';
  echo '<p>Une visite ou un clic compte une fois par jour et par appareil.' . ($o ? ' Clics : ' . round(100 * $c / $o) . ' % des visites.' : '') . '</p>';
  echo '<h2>Par jour</h2><table><tr><th>Jour<th>Visites<th>Clics<th>Inscrits</tr>';
  foreach ($jours as $j => $v) echo '<tr><td>' . $e(date('d/m/Y', strtotime($j))) . '<td>' . (int)($v['ouverture'] ?? 0) . '<td>' . (int)($v['clic'] ?? 0) . '<td>' . count(array_filter($liste, fn($d) => $d === $j)) . '</tr>';
  echo '</table><h2>Adresses</h2><textarea rows="8" readonly>' . $e(implode("\n", array_keys($liste))) . '</textarea><p>Ne partagez pas le lien de cette page : il montre les adresses.</p></html>';
  exit;
}
if ($methode !== 'POST') repondre(405, ['ok' => false]);
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) repondre(415, ['ok' => false]);
$q = json_decode(file_get_contents('php://input', false, null, 0, 2000), true);
$quoi = is_array($q) ? ($q['quoi'] ?? '') : '';
$d = dossier();
if (!$d) repondre(500, ['ok' => false]);
$jour = date('Y-m-d');

if ($quoi === 'essai') repondre(200, ['ok' => true]);
if ($quoi === 'ouverture' || $quoi === 'clic') {
  modifier($d, function (&$x) use ($quoi, $jour) { $x['jours'][$jour][$quoi] = ($x['jours'][$jour][$quoi] ?? 0) + 1; return true; });
  repondre(200, ['ok' => true]);
}
if ($quoi === 'inscrit' || $quoi === 'retrait') {
  $mail = is_string($q['email'] ?? null) ? strtolower(trim($q['email'])) : '';
  if (strlen($mail) > 200 || !filter_var($mail, FILTER_VALIDATE_EMAIL)) repondre(422, ['ok' => false, 'erreur' => 'email']);
  if ($quoi === 'inscrit' && ($q['accord'] ?? false) !== true) repondre(422, ['ok' => false, 'erreur' => 'accord']);
  if (!empty($q['site'])) repondre(200, ['ok' => true]); // champ caché rempli : un robot
  $ok = modifier($d, function (&$x) use ($quoi, $mail, $jour) {
    if ($quoi === 'retrait') { unset($x['liste'][$mail]); return true; }
    if (isset($x['liste'][$mail])) return true;
    if (count(array_filter($x['liste'], fn($j) => $j === $jour)) >= MAX_PAR_JOUR) return false;
    $x['liste'][$mail] = $jour; $x['jours'][$jour] ??= [];
    return true;
  });
  repondre($ok ? 200 : 503, ['ok' => (bool)$ok]);
}
repondre(400, ['ok' => false]);
