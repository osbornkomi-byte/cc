<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\Salle;
use App\Models\Semestre;
use App\Models\Etudiant;
use App\Models\Cours;
use App\Models\Emploi_du_temps;
use App\Models\Note;
use App\Models\Absence;
use App\Models\Filiere;
use App\Models\Niveau;
use App\Models\Specialite;
use App\Models\Enseignant;
use Carbon\Carbon;

class DummyDataSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Semestres
        $semestre1 = Semestre::firstOrCreate(
            ['nom_semestre' => 'Semestre 1'],
            [
                'date_debut' => '2025-09-01',
                'date_fin' => '2026-01-31',
                'annee_universitaire' => '2025-2026',
            ]
        );
        $semestre2 = Semestre::firstOrCreate(
            ['nom_semestre' => 'Semestre 2'],
            [
                'date_debut' => '2026-02-01',
                'date_fin' => '2026-06-30',
                'annee_universitaire' => '2025-2026',
            ]
        );

        $sallesCount = Salle::count();
        if ($sallesCount == 0) {
            // 2. Salles
            $salles = [];
            $salles[] = Salle::create(['nom_salle' => 'Amphi A', 'capacite' => 200]);
            $salles[] = Salle::create(['nom_salle' => 'Amphi B', 'capacite' => 150]);
            $salles[] = Salle::create(['nom_salle' => 'Salle 101', 'capacite' => 50]);
            $salles[] = Salle::create(['nom_salle' => 'Salle 102', 'capacite' => 45]);
            $salles[] = Salle::create(['nom_salle' => 'Labo Info 1', 'capacite' => 30]);
        } else {
            $salles = Salle::all()->all();
        }

        // Récupérer les données existantes
        $filieres = Filiere::all();
        $niveaux = Niveau::all();
        $specialites = Specialite::all();
        $enseignants = Enseignant::all();

        if ($filieres->isEmpty() || $niveaux->isEmpty() || $enseignants->isEmpty() || $specialites->isEmpty()) {
            $this->command->info('Veuillez d\'abord exécuter les seeders Filiere, Niveau, Specialite & Admin.');
            return;
        }

        // 3. Etudiants
        $etudiants = [];
        $noms = ['Dupont', 'Martin', 'Bernard', 'Dubois', 'Thomas', 'Robert', 'Richard', 'Petit', 'Durand', 'Leroy'];
        $prenoms = ['Jean', 'Pierre', 'Michel', 'Philippe', 'Alain', 'Marie', 'Nathalie', 'Isabelle', 'Sylvie', 'Catherine'];

        for ($i = 0; $i < 10; $i++) {
            $filiere = $filieres->random();
            $filiere_specialites = $specialites->where('filiere_id', $filiere->id);
            $specialite = $filiere_specialites->count() > 0 ? $filiere_specialites->random() : $specialites->random();
            
            $etudiants[] = Etudiant::updateOrCreate(
                ['email' => strtolower($prenoms[$i]) . '.' . strtolower($noms[$i]) . '@etudiant.com'],
                [
                    'nom' => $noms[$i],
                    'prenom' => $prenoms[$i],
                    'password' => Hash::make('password123'),
                    'date_naissance' => Carbon::now()->subYears(rand(18, 25))->format('Y-m-d'),
                    'lieu_naissance' => 'Paris',
                    'filiere_id' => $filiere->id,
                    'niveau_id' => $niveaux->random()->id,
                    'specialite_id' => $specialite->id,
                ]
            );
        }

        // 4. Cours
        $coursList = [];
        $matiereNoms = ['Algorithmique', 'Base de donnees', 'Developpement Web', 'Mathematiques', 'Droit des Affaires', 'Marketing Digital', 'Reseaux', 'Securite Informatique', 'Comptabilite', 'Intelligence Artificielle'];
        
        foreach ($matiereNoms as $index => $matiere) {
            $coursList[] = Cours::updateOrCreate(
                ['nom_cours' => $matiere, 'filiere_id' => $filieres->random()->id],
                [
                    'volume_horaire' => rand(20, 60),
                    'credits' => rand(2, 6),
                    'enseignant_id' => $enseignants->random()->id,
                    'niveau_id' => $niveaux->random()->id,
                    'semestre_id' => rand(1, 2) == 1 ? $semestre1->id : $semestre2->id,
                ]
            );
        }

        // 5. Emploi du temps
        Emploi_du_temps::query()->delete();
        $jours = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];
        $heures = [
            ['08:00:00', '10:00:00'],
            ['10:00:00', '12:00:00'],
            ['14:00:00', '16:00:00'],
            ['16:00:00', '18:00:00'],
        ];

        foreach ($coursList as $cours) {
            $h = $heures[array_rand($heures)];
            Emploi_du_temps::create([
                'jour' => $jours[array_rand($jours)],
                'heure_debut' => $h[0],
                'heure_fin' => $h[1],
                'cours_id' => $cours->id,
                'salle_id' => $salles[array_rand($salles)]->id,
                'semestre_id' => $cours->semestre_id,
            ]);
        }

        // 6. Notes & Absences (S'assurer que le premier étudiant a des données cohérentes)
        $firstStudent = $etudiants[0];
        $firstFiliere = $firstStudent->filiere_id;
        $firstNiveau = $firstStudent->niveau_id;
        
        // Assigner au moins 3 cours à cet étudiant spécifiquement
        $relevantCourses = array_filter($coursList, function($c) use ($firstFiliere, $firstNiveau) {
            return $c->filiere_id == $firstFiliere && $c->niveau_id == $firstNiveau;
        });
        
        if (empty($relevantCourses)) {
            // Créer un cours forcé pour Jean Dupont
            $forcedCourse = Cours::create([
                'nom_cours' => 'Algorithmique Appliquée',
                'volume_horaire' => 45,
                'credits' => 5,
                'enseignant_id' => $enseignants->random()->id,
                'filiere_id' => $firstFiliere,
                'niveau_id' => $firstNiveau,
                'semestre_id' => $semestre1->id,
            ]);
            $relevantCourses[] = $forcedCourse;
            
            // Et un emploi du temps
            Emploi_du_temps::create([
                'jour' => 'Lundi',
                'heure_debut' => '08:00:00',
                'heure_fin' => '10:00:00',
                'cours_id' => $forcedCourse->id,
                'salle_id' => $salles[0]->id,
                'semestre_id' => $semestre1->id,
            ]);
        }

        foreach ($etudiants as $etudiantIndex => $etudiant) {
            $nbCours = rand(3, 6);
            $coursArray = $coursList;
            if ($etudiantIndex === 0) {
                $coursAssignes = $relevantCourses;
            } else {
                shuffle($coursArray);
                $coursAssignes = array_slice($coursArray, 0, $nbCours);
            }
            
            foreach ($coursAssignes as $cours) {
                $noteCc = rand(8, 20);
                $noteExam = rand(5, 20);
                $moyenne = ($noteCc + $noteExam * 2) / 3;
                
                $mention = 'Ajourne';
                if ($moyenne >= 10 && $moyenne < 12) $mention = 'Passable';
                elseif ($moyenne >= 12 && $moyenne < 14) $mention = 'Assez Bien';
                elseif ($moyenne >= 14 && $moyenne < 16) $mention = 'Bien';
                elseif ($moyenne >= 16) $mention = 'Tres Bien';

                Note::updateOrCreate(
                    [
                        'etudiant_id' => $etudiant->id,
                        'cours_id' => $cours->id,
                        'semestre_id' => $cours->semestre_id,
                    ],
                    [
                        'note_cc' => $noteCc,
                        'note_exam' => $noteExam,
                        'moyenne' => round($moyenne, 2),
                        'mention' => $mention,
                    ]
                );

                if (rand(1, 100) <= 20) {
                    Absence::create([
                        'date_absence' => Carbon::now()->subDays(rand(1, 60))->format('Y-m-d'),
                        'etudiant_id' => $etudiant->id,
                        'cours_id' => $cours->id,
                    ]);
                }
            }
        }
    }
}
