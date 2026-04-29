<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\Cours;
use App\Models\Emploi_du_temps;

echo "--- DEBUT DU TEST DE PROPAGATION ---\n";

// 1. Assigner Ahamadou (ID 1) au cours de Marketing Digital (ID 6)
$cours = Cours::find(6);
if ($cours) {
    $cours->enseignant_id = 1;
    $cours->save();
    echo "1. Ahamadou assigné au cours ID 6 (Marketing Digital)\n";
} else {
    echo "1. ERREUR: Cours ID 6 non trouvé\n";
    exit(1);
}

// 2. Créer le créneau
$slot = Emploi_du_temps::create([
    'jour' => 'Mercredi',
    'heure_debut' => '14:00',
    'heure_fin' => '16:00',
    'cours_id' => 6,
    'salle_id' => 1,
    'semestre_id' => 1
]);

if ($slot) {
    echo "2. Créneau créé avec succès (ID: {$slot->id}) pour Mercredi 14h-16h\n";
} else {
    echo "2. ERREUR: Échec de la création du créneau\n";
    exit(1);
}

echo "--- FIN DE L'INJECTION ---\n";
