<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Etudiant;
use App\Models\Enseignant;
use App\Models\Cours;
use App\Models\Salle;
use App\Models\Emploi_du_temps;
use App\Http\Controllers\EmploiDuTempsController;
use App\Http\Controllers\NoteController;

class DashboardController extends Controller
{
    public function adminStats()
    {
        return response()->json([
            'totalStudents' => Etudiant::count(),
            'totalTeachers' => Enseignant::count(),
            'totalCourses'  => Cours::count(),
            'totalRooms'    => Salle::count(),
            'activeScheduleSlots' => Emploi_du_temps::count(),
        ]);
    }

    public function recentActivity()
    {
        return response()->json($this->getRecentActivityData());
    }

    public function adminDashboardData()
    {
        return response()->json([
            'stats' => [
                'totalStudents' => Etudiant::count(),
                'totalTeachers' => Enseignant::count(),
                'totalCourses'  => Cours::count(),
                'totalRooms'    => Salle::count(),
                'activeScheduleSlots' => Emploi_du_temps::count(),
            ],
            'recentActivity' => $this->getRecentActivityData()
        ]);
    }

    private function getRecentActivityData()
    {
        $activities = [];

        // Derniers étudiants
        $recentStudents = Etudiant::latest()->take(3)->get();
        foreach ($recentStudents as $student) {
            $activities[] = [
                'type' => 'utilisateur',
                'action' => 'Nouvel étudiant inscrit',
                'entity' => $student->nom . ' ' . $student->prenom,
                'date' => $student->created_at ? $student->created_at->format('d M Y') : now()->format('d M Y')
            ];
        }

        // Derniers cours
        $recentCourses = Cours::latest()->take(2)->get();
        foreach ($recentCourses as $course) {
            $activities[] = [
                'type' => 'cours',
                'action' => 'Nouveau cours ajouté',
                'entity' => $course->nom_cours,
                'date' => $course->created_at ? $course->created_at->format('d M Y') : now()->format('d M Y')
            ];
        }

        // Derniers créneaux d'emploi du temps
        try {
            $recentSlots = Emploi_du_temps::with('cours')->latest()->take(2)->get();
            foreach ($recentSlots as $slot) {
                $activities[] = [
                    'type' => 'emploi-du-temps',
                    'action' => 'Emploi du temps mis à jour',
                    'entity' => ($slot->cours->nom_cours ?? 'Cours') . ' (' . $slot->jour . ')',
                    'date' => $slot->created_at ? $slot->created_at->format('d M Y') : now()->format('d M Y')
                ];
            }
        } catch (\Exception $e) {
            // Silently fail if Emploi_du_temps table or relationship is missing/broken
        }

        return $activities;
    }


    public function studentStats(Request $request, $id)
    {
        $semestre_id = $request->query('semestre_id');
        $etudiant = \App\Models\Etudiant::findOrFail($id);
        
        // Parallelizing count and data extraction logic from other controllers for speed
        $grades = \App\Http\Controllers\NoteController::class; // We'll just invoke existing logic or replicate it
        
        $emploisController = new EmploiDuTempsController();
        $notesController = new NoteController();
        
        return response()->json([
            'grades' => $notesController->parEtudiant($request, $id)->getData(),
            'schedule' => $emploisController->parEtudiant($request, $id)->getData(),
            'bulletin' => $notesController->bulletin($id, $semestre_id ?: 1)->getData(),
        ]);
    }

    public function teacherStats(Request $request, $id)
    {
        $emploisController = new EmploiDuTempsController();
        
        return response()->json([
            'courses' => \App\Models\Cours::where('enseignant_id', $id)
                ->with(['filiere:id,nom_filiere', 'niveau:id,nom_niveau'])
                ->get(),
            'schedule' => $emploisController->parEnseignant($request, $id)->getData(),
        ]);
    }

    /**
     * Consolidates all structural metadata for admin pages
     */
    public function adminMetadata()
    {
        return response()->json([
            'filieres' => \App\Models\Filiere::all(),
            'niveaux' => \App\Models\Niveau::all(),
            'specialites' => \App\Models\Specialite::all(),
            'semestres' => \App\Models\Semestre::all(),
            'salles' => \App\Models\Salle::all(),
        ]);
    }

    /**
     * Consolidates all data for the Users admin page
     */
    public function adminUsersPageData()
    {
        return response()->json([
            'teachers' => \App\Models\Enseignant::all(),
            'students' => \App\Models\Etudiant::all(),
            'metadata' => [
                'filieres' => \App\Models\Filiere::all(),
                'niveaux' => \App\Models\Niveau::all(),
                'specialites' => \App\Models\Specialite::all(),
            ]
        ]);
    }

    /**
     * Consolidates all data for the Courses admin page
     */
    public function adminCoursesPageData()
    {
        return response()->json([
            'courses' => \App\Models\Cours::with(['enseignant', 'filiere', 'niveau', 'specialite', 'semestre'])->get(),
            'teachers' => \App\Models\Enseignant::all(),
            'metadata' => [
                'filieres' => \App\Models\Filiere::all(),
                'niveaux' => \App\Models\Niveau::all(),
                'specialites' => \App\Models\Specialite::all(),
                'semestres' => \App\Models\Semestre::all(),
            ]
        ]);
    }

    /**
     * Consolidates all data for the Schedule admin page
     */
    public function adminSchedulePageData()
    {
        return response()->json([
            'schedule' => \App\Models\Emploi_du_temps::with(['cours.filiere', 'cours.niveau', 'cours.specialite', 'semestre', 'salle'])->get(),
            'courses' => \App\Models\Cours::with(['filiere', 'enseignant'])->get(),
            'rooms' => \App\Models\Salle::all(),
            'metadata' => [
                'filieres' => \App\Models\Filiere::all(),
                'niveaux' => \App\Models\Niveau::all(),
                'specialites' => \App\Models\Specialite::all(),
                'semestres' => \App\Models\Semestre::all(),
            ]
        ]);
    }
}

