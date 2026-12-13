<?php
/* Copier en config.php sur le serveur (ce fichier-là n'est pas versionné) et remplir. */
return [
  'stats_key'  => 'une-longue-cle-secrete',          // pour api/stats.php?cle=...
  'abonnes_key'=> 'une-autre-longue-cle-secrete',    // pour api/abonnes.php?cle=... (export CSV)
  'from'       => 'plans@votre-domaine.fr',          // expéditeur des mails (boîte du domaine Hostinger)
  'site_url'   => 'https://votre-domaine.fr/',       // adresse publique du site, avec / final
];
