<?php
// Compteur anonyme d'utilisateurs du simulateur.
//   GET  → {"personnes": N}
//   POST → compte une personne de plus (au plus une fois par jour et par connexion), renvoie {"personnes": N}
// Le navigateur ne poste qu'une fois (repère localStorage). Aucune donnée personnelle n'est conservée :
// l'adresse IP n'est gardée que sous forme d'empreinte salée, et le sel comme les empreintes sont jetés chaque jour.
// Les données vivent HORS de public_html, car un déploiement par archive vide public_html.

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

$dir = dirname(__DIR__, 2) . '/donnees-taxe-serre';
if (!is_dir($dir) && !@mkdir($dir, 0750, true)) {
    // Repli dans le site, protégé par .htaccess.
    $dir = __DIR__ . '/prive';
    if (!is_dir($dir)) {
        @mkdir($dir, 0750, true);
        @file_put_contents($dir . '/.htaccess', "Require all denied\n");
    }
}
$fichier = $dir . '/compteur.json';

$fp = @fopen($fichier, 'c+');
if (!$fp) {
    http_response_code(500);
    echo json_encode(['erreur' => 'stockage indisponible']);
    exit;
}
flock($fp, LOCK_EX);
$data = json_decode(stream_get_contents($fp), true);
if (!is_array($data)) $data = [];
$data += ['personnes' => 0, 'jour' => '', 'sel' => '', 'vus' => []];

$jour = gmdate('Y-m-d');
$modifie = false;
if ($data['jour'] !== $jour) {
    $data['jour'] = $jour;
    $data['sel'] = bin2hex(random_bytes(16));
    $data['vus'] = [];
    $modifie = true;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    $empreinte = substr(hash('sha256', $data['sel'] . $ip), 0, 16);
    if (!isset($data['vus'][$empreinte])) {
        $data['vus'][$empreinte] = 1;
        $data['personnes']++;
        $modifie = true;
    }
} elseif ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
}
if ($modifie) {
    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($data));
    fflush($fp);
}
flock($fp, LOCK_UN);
fclose($fp);

echo json_encode(['personnes' => (int) $data['personnes']]);
