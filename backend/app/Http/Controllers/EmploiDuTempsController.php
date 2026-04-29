<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Emploi_du_temps;

class EmploiDuTempsController extends Controller
{
    // ==========================================
    // LISTE DE TOUS LES EMPLOIS DU TEMPS
    // ==========================================
    public function index()
    {
        $emplois = Emploi_du_temps::with([
            'cours.enseignant', 
            'cours.filiere', 
            'cours.niveau', 
            'cours.specialite',
            'salle', 
            'semestre'
        ])->get();
        return response()->json($emplois);
    }

    // ==========================================
    // CRÉER UN EMPLOI DU TEMPS
    // ==========================================
    public function store(Request $request)
    {
        $request->validate([
            'jour'        => 'required|in:Lundi,Mardi,Mercredi,Jeudi,Vendredi',
            'heure_debut' => 'required|date_format:H:i',
            'heure_fin'   => 'required|date_format:H:i|after:heure_debut',
            'cours_id'    => 'required|exists:cours,id',
            'salle_id'    => 'required|exists:salle,id',
            'semestre_id' => 'required|exists:semestre,id',
        ]);

        $data = $request->all();
        if (isset($data['jour'])) {
            $data['jour'] = trim($data['jour']);
        }

        $emploi = Emploi_du_temps::create($data);

        return response()->json([
            'message' => 'Emploi du temps créé avec succès',
            'emploi'  => $emploi->load(['cours', 'salle', 'semestre']),
        ], 201);
    }

    // ==========================================
    // VOIR UN EMPLOI DU TEMPS
    // ==========================================
    public function show($id)
    {
        $emploi = Emploi_du_temps::with([
            'cours.enseignant', 
            'cours.filiere', 
            'cours.niveau', 
            'cours.specialite',
            'salle', 
            'semestre'
        ])->find($id);

        if (!$emploi) {
            return response()->json(['message' => 'Emploi du temps non trouvé'], 404);
        }

        return response()->json($emploi);
    }

    // ==========================================
    // MODIFIER UN EMPLOI DU TEMPS
    // ==========================================
    public function update(Request $request, $id)
    {
        $emploi = Emploi_du_temps::find($id);

        if (!$emploi) {
            return response()->json(['message' => 'Emploi du temps non trouvé'], 404);
        }

        $request->validate([
            'jour'        => 'sometimes|in:Lundi,Mardi,Mercredi,Jeudi,Vendredi,Samedi',
            'heure_debut' => 'sometimes|date_format:H:i',
            'heure_fin'   => 'sometimes|date_format:H:i',
            'cours_id'    => 'sometimes|exists:cours,id',
            'salle_id'    => 'sometimes|exists:salle,id',
            'semestre_id' => 'sometimes|exists:semestre,id',
        ]);

        $data = $request->all();
        if (isset($data['jour'])) {
            $data['jour'] = trim($data['jour']);
        }

        $emploi->update($data);

        return response()->json([
            'message' => 'Emploi du temps modifié avec succès',
            'emploi'  => $emploi->load(['cours', 'salle', 'semestre']),
        ]);
    }

    // ==========================================
    // SUPPRIMER UN EMPLOI DU TEMPS
    // ==========================================
    public function destroy($id)
    {
        $emploi = Emploi_du_temps::find($id);

        if (!$emploi) {
            return response()->json(['message' => 'Emploi du temps non trouvé'], 404);
        }

        $emploi->delete();

        return response()->json(['message' => 'Emploi du temps supprimé avec succès']);
    }

    // ==========================================
    public function parSemestre($semestre_id)
    {
        $emplois = Emploi_du_temps::with(['cours.enseignant', 'salle'])
            ->where('semestre_id', $semestre_id)
            ->orderBy('jour')
            ->orderBy('heure_debut')
            ->get();

        return response()->json($emplois);
    }

    // ==========================================
    // EMPLOI DU TEMPS PAR SALLE
    // ==========================================
    public function parSalle($salle_id)
    {
        $emplois = Emploi_du_temps::with(['cours.enseignant', 'semestre'])
            ->where('salle_id', $salle_id)
            ->orderBy('jour')
            ->orderBy('heure_debut')
            ->get();

        return response()->json($emplois);
    }

    // ==========================================
    // EMPLOI DU TEMPS PAR ENSEIGNANT
    // ==========================================
    public function parEnseignant(Request $request, $enseignant_id)
    {
        $query = Emploi_du_temps::with([
            'cours.enseignant', 
            'cours.filiere', 
            'cours.niveau', 
            'cours.specialite',
            'salle', 
            'semestre'
        ])
            ->whereHas('cours', function ($query) use ($enseignant_id) {
                $query->where('enseignant_id', $enseignant_id);
            });

        if ($request->filled('semestre_id')) {
            $query->where('semestre_id', $request->semestre_id);
        }

        $emplois = $query->orderBy('jour')
            ->orderBy('heure_debut')
            ->get();

        return response()->json($emplois);
    }

    // ==========================================
    // EMPLOI DU TEMPS PAR ETUDIANT
    // ==========================================
    public function parEtudiant(Request $request, $etudiant_id)
    {
        $etudiant = \App\Models\Etudiant::find($etudiant_id);
        if (!$etudiant) {
            return response()->json(['message' => 'Étudiant non trouvé'], 404);
        }

        // Récupérer les IDs des cours correspondants à l'étudiant
        $queryCours = \App\Models\Cours::where('filiere_id', $etudiant->filiere_id)
            ->where('niveau_id', $etudiant->niveau_id);
        
        // Si l'étudiant a une spécialité, on filtre aussi par spécialité
        // mais on garde aussi les cours qui n'ont pas de spécialité spécifiée (cours communs)
        if ($etudiant->specialite_id) {
            $queryCours->where(function($q) use ($etudiant) {
                $q->where('specialite_id', $etudiant->specialite_id)
                  ->orWhereNull('specialite_id');
            });
        }

        $coursIds = $queryCours->pluck('id');

        $query = Emploi_du_temps::with([
            'cours.enseignant', 
            'cours.filiere', 
            'cours.niveau', 
            'cours.specialite',
            'salle', 
            'semestre'
        ])
            ->whereIn('cours_id', $coursIds);

        if ($request->filled('semestre_id')) {
            $query->where('semestre_id', $request->semestre_id);
        }

        $emplois = $query->orderBy('jour')->orderBy('heure_debut')->get();

        return response()->json($emplois);
    }
}