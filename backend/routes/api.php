<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CoursController;
use App\Http\Controllers\NoteController;
use App\Http\Controllers\AbsenceController;
use App\Http\Controllers\EmploiDuTempsController;
use App\Http\Controllers\SemestreController;
use App\Http\Controllers\SalleController;
use App\Http\Controllers\FiliereController;
use App\Http\Controllers\NiveauController;
use App\Http\Controllers\SpecialiteController;
use App\Http\Controllers\EtudiantController;
use App\Http\Controllers\EnseignantController;
use App\Http\Controllers\DashboardController;

// = ...
// ROUTES AUTH PUBLIQUES (sans token)
// ==========================================
Route::post('/etudiant/inscription', [AuthController::class, 'inscriptionEtudiant']);
Route::post('/etudiant/connexion', [AuthController::class, 'connexionEtudiant']);
Route::post('/enseignant/connexion', [AuthController::class, 'connexionEnseignant']);
Route::post('/admin/connexion', [AuthController::class, 'connexionAdmin']);

// ==========================================
// ROUTES PUBLIQUES (Structures, sans token pour l'inscription)
// ==========================================
// Filieres
Route::get('/filiere', [FiliereController::class, 'index']);
Route::get('/filiere/{id}', [FiliereController::class, 'show']);

// Niveaux
Route::get('/niveau', [NiveauController::class, 'index']);
Route::get('/niveau/{id}', [NiveauController::class, 'show']);

// Specialites
Route::get('/specialite', [SpecialiteController::class, 'index']);
Route::get('/specialite/{id}', [SpecialiteController::class, 'show']);
Route::get('/specialite/filiere/{filiere_id}', [SpecialiteController::class, 'parFiliere']);

// ==========================================
// ROUTES PROTEGEES (avec token)
// ==========================================
Route::middleware('auth:sanctum')->group(function () {

    // Déconnexion
    Route::post('/deconnexion', [AuthController::class, 'deconnexion']);

    // Stats Dashboard
    Route::get('/admin/stats', [DashboardController::class, 'adminStats']);
    Route::get('/admin/recent-activity', [DashboardController::class, 'recentActivity']);
    Route::get('/admin/dashboard-data', [DashboardController::class, 'adminDashboardData']);
    Route::get('/admin/metadata', [DashboardController::class, 'adminMetadata']);
    Route::get('/admin/users-page', [DashboardController::class, 'adminUsersPageData']);
    Route::get('/admin/courses-page', [DashboardController::class, 'adminCoursesPageData']);
    Route::get('/admin/schedule-page', [DashboardController::class, 'adminSchedulePageData']);
    Route::get('/student/stats/{id}', [DashboardController::class, 'studentStats']);
    Route::get('/teacher/stats/{id}', [DashboardController::class, 'teacherStats']);



    // Cours
    Route::get('/cours', [CoursController::class, 'index']);
    Route::post('/cours', [CoursController::class, 'store']);
    Route::get('/cours/{id}', [CoursController::class, 'show']);
    Route::put('/cours/{id}', [CoursController::class, 'update']);
    Route::delete('/cours/{id}', [CoursController::class, 'destroy']);
    Route::get('/cours/filiere/{filiere_id}', [CoursController::class, 'parFiliere']);
    Route::get('/cours/enseignant/{enseignant_id}', [CoursController::class, 'parEnseignant']);

    
    // Notes
    Route::get('/note', [NoteController::class, 'index']);
    Route::post('/note', [NoteController::class, 'store']);
    Route::get('/note/{id}', [NoteController::class, 'show']);
    Route::put('/note/{id}', [NoteController::class, 'update']);
    Route::get('/note/etudiant/{etudiant_id}', [NoteController::class, 'parEtudiant']);
    Route::get('/note/cours/{cours_id}', [NoteController::class, 'parCours']);
    Route::get('/note/bulletin/{etudiant_id}/{semestre_id}', [NoteController::class, 'bulletin']);
    Route::post('/note/batch', [NoteController::class, 'batchSave']);

    // Absences
    Route::get('/absence', [AbsenceController::class, 'index']);
    Route::post('/absence', [AbsenceController::class, 'store']);
    Route::get('/absence/{id}', [AbsenceController::class, 'show']);
    Route::put('/absence/{id}', [AbsenceController::class, 'update']);
    Route::delete('/absence/{id}', [AbsenceController::class, 'destroy']);
    Route::get('/absence/etudiant/{etudiant_id}', [AbsenceController::class, 'parEtudiant']);
    Route::get('/absence/cours/{cours_id}', [AbsenceController::class, 'parCours']);

    // Emploi du temps
    Route::get('/emploi_du_temps', [EmploiDuTempsController::class, 'index']);
    Route::post('/emploi_du_temps', [EmploiDuTempsController::class, 'store']);
    Route::get('/emploi_du_temps/{id}', [EmploiDuTempsController::class, 'show']);
    Route::put('/emploi_du_temps/{id}', [EmploiDuTempsController::class, 'update']);
    Route::delete('/emploi_du_temps/{id}', [EmploiDuTempsController::class, 'destroy']);
    Route::get('/emploi_du_temps/semestre/{semestre_id}', [EmploiDuTempsController::class, 'parSemestre']);
    Route::get('/emploi_du_temps/salle/{salle_id}', [EmploiDuTempsController::class, 'parSalle']);
    Route::get('/emploi_du_temps/etudiant/{etudiant_id}', [EmploiDuTempsController::class, 'parEtudiant']);
    Route::get('/emploi_du_temps/enseignant/{enseignant_id}', [EmploiDuTempsController::class, 'parEnseignant']);

    // Semestres
    Route::get('/semestre', [SemestreController::class, 'index']);
    Route::post('/semestre', [SemestreController::class, 'store']);
    Route::get('/semestre/{id}', [SemestreController::class, 'show']);
    Route::put('/semestre/{id}', [SemestreController::class, 'update']);
    Route::delete('/semestre/{id}', [SemestreController::class, 'destroy']);

    // Salles
    Route::get('/salle', [SalleController::class, 'index']);
    Route::post('/salle', [SalleController::class, 'store']);
    Route::get('/salle/{id}', [SalleController::class, 'show']);
    Route::put('/salle/{id}', [SalleController::class, 'update']);
    Route::delete('/salle/{id}', [SalleController::class, 'destroy']);

    // Filieres (Restreintes aux admins potentiellement)
    Route::post('/filiere', [FiliereController::class, 'store']);
    Route::put('/filiere/{id}', [FiliereController::class, 'update']);
    Route::delete('/filiere/{id}', [FiliereController::class, 'destroy']);



    // Niveaux
    Route::post('/niveau', [NiveauController::class, 'store']);
    Route::put('/niveau/{id}', [NiveauController::class, 'update']);
    Route::delete('/niveau/{id}', [NiveauController::class, 'destroy']);

    // Specialites
    Route::post('/specialite', [SpecialiteController::class, 'store']);
    Route::put('/specialite/{id}', [SpecialiteController::class, 'update']);
    Route::delete('/specialite/{id}', [SpecialiteController::class, 'destroy']);

        // Etudiants
    Route::get('/etudiant', [EtudiantController::class, 'index']);
    Route::get('/etudiant/filiere/{filiere_id}', [EtudiantController::class, 'parFiliere']);
    Route::get('/etudiant/niveau/{niveau_id}', [EtudiantController::class, 'parNiveau']);
    Route::get('/etudiant/{id}', [EtudiantController::class, 'show']);
    Route::put('/etudiant/{id}', [EtudiantController::class, 'update']);
    Route::delete('/etudiant/{id}', [EtudiantController::class, 'destroy']);


     // Enseignants
    Route::get('/enseignant', [EnseignantController::class, 'index']);
    Route::post('/enseignant', [EnseignantController::class, 'store']);
    Route::get('/enseignant/{id}', [EnseignantController::class, 'show']);
    Route::put('/enseignant/{id}', [EnseignantController::class, 'update']);
    Route::delete('/enseignant/{id}', [EnseignantController::class, 'destroy']);

    });