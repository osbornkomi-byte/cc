<?php
namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Filiere;
use App\Models\Niveau;
use App\Models\Specialite;

class FiliereNiveauSpecialiteSeeder extends Seeder
{
    public function run(): void
    {
        // ==========================================
        // FILIERES
        // ==========================================
        $informatique = Filiere::create(['nom_filiere' => 'Informatique']);
        $gestion = Filiere::create(['nom_filiere' => 'Gestion']);
        $droit = Filiere::create(['nom_filiere' => 'Droit']);

        // ==========================================
        // NIVEAUX
        // ==========================================
        Niveau::create(['nom_niveau' => 'L1']);
        Niveau::create(['nom_niveau' => 'L2']);
        Niveau::create(['nom_niveau' => 'L3']);
        Niveau::create(['nom_niveau' => 'M1']);
        Niveau::create(['nom_niveau' => 'M2']);

        // ==========================================
        // SPECIALITES
        // ==========================================
        Specialite::create([
            'nom_specialite' => 'SRI-Systèmes et Réseaux Informatiques',
            'filiere_id' => $informatique->id,
        ]);
        Specialite::create([
            'nom_specialite' => 'SI-Sécurité Informatique',
            'filiere_id' => $informatique->id,
        ]);

        Specialite::create([
            'nom_specialite' => 'DA-Développement d\'Applications',
            'filiere_id' => $informatique->id,
        ]);
        
        Specialite::create([
            'nom_specialite' => 'IA-Intelligence Artificielle et Big Data',
            'filiere_id' => $informatique->id,
        ]);
        
        Specialite::create([
            'nom_specialite' => 'CCA-Comptabilité Contrôle Audit',
            'filiere_id' => $gestion->id,
        ]);
        Specialite::create([
            'nom_specialite' => 'BF-Banque et Finance',
            'filiere_id' => $gestion->id,
        ]);
        Specialite::create([
            'nom_specialite' => ' GRH-Gestion des Ressources Humaines',
            'filiere_id' => $gestion->id,
        ]);
        Specialite::create([
            'nom_specialite' => 'MC-Marketing et Communication',
            'filiere_id' => $gestion->id,
        ]);

        Specialite::create([
            'nom_specialite' => 'Droit Privé:Droit des Affaires',
            'filiere_id' => $droit->id,
        ]);
        Specialite::create([
            'nom_specialite' => 'Assistance Juridique et Administrative',
            'filiere_id' => $droit->id,
        ]);
        Specialite::create([
            'nom_specialite' => 'Droit Public: Administration Générale',
            'filiere_id' => $droit->id,
        ]);
        Specialite::create([
            'nom_specialite' => 'Droit du Développement Durable et Gestion des Collectivités Territoriales',
            'filiere_id' => $droit->id,
        ]);
    }
}