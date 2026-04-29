<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Http\Controllers\EmploiDuTempsController;
use Illuminate\Http\Request;

echo "--- VERIFICATION DE PROPAGATION ---\n";

$controller = new EmploiDuTempsController();

// 1. Verifier pour l'Enseignant AHAMADOU (ID 1)
$requestEnseignant = new Request(['semestre_id' => 1]);
$responseEnseignant = $controller->parEnseignant($requestEnseignant, 1);
$dataEnseignant = $responseEnseignant->getData();

$foundEnseignant = false;
foreach($dataEnseignant as $slot) {
    if ($slot->id == 13) $foundEnseignant = true;
}
echo "1. Ahamadou (Teacher 1) reçoit le créneau 13: " . ($foundEnseignant ? "OUI (SUCCÈS)" : "NON (ÉCHEC)") . "\n";

// 2. Verifier pour l'Étudiant DUPONT (ID 1)
$requestEtudiant = new Request(['semestre_id' => 1]);
$responseEtudiant = $controller->parEtudiant($requestEtudiant, 1);
$dataEtudiant = $responseEtudiant->getData();

$foundEtudiant = false;
foreach($dataEtudiant as $slot) {
    if ($slot->id == 13) $foundEtudiant = true;
}
echo "2. Dupont (Student 1) reçoit le créneau 13: " . ($foundEtudiant ? "OUI (SUCCÈS)" : "NON (ÉCHEC)") . "\n";

echo "--- FIN DE LA VERIFICATION ---\n";
