<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Absence;

class AbsenceController extends Controller
{
    // ==========================================
    // LISTE DE TOUTES LES ABSENCES
    // ==========================================
    public function index()
    {
        $absences = Absence::with(['etudiant', 'cours'])->get();
        return response()->json($absences);
    }

    // ==========================================
    // ENREGISTRER UNE ABSENCE
    // ==========================================
    public function store(Request $request)
    {
        $request->validate([
            'date_absence' => 'required|date',
            'justifiee'    => 'boolean',
            'motif'        => 'nullable|string',
            'etudiant_id'  => 'required|exists:etudiant,id',
            'cours_id'     => 'required|exists:cours,id',
        ]);

        $absence = Absence::create([
            'date_absence' => $request->date_absence,
            'justifiee'    => $request->justifiee ?? false,
            'motif'        => $request->motif,
            'etudiant_id'  => $request->etudiant_id,
            'cours_id'     => $request->cours_id,
        ]);

        return response()->json([
            'message' => 'Absence enregistrée avec succès',
            'absence' => $absence->load(['etudiant', 'cours']),
        ], 201);
    }

    // ==========================================
    // VOIR UNE ABSENCE
    // ==========================================
    public function show($id)
    {
        $absence = Absence::with(['etudiant', 'cours'])->find($id);

        if (!$absence) {
            return response()->json(['message' => 'Absence non trouvée'], 404);
        }

        return response()->json($absence);
    }

    // ==========================================
    // MODIFIER UNE ABSENCE (justifier)
    // ==========================================
    public function update(Request $request, $id)
    {
        $absence = Absence::find($id);

        if (!$absence) {
            return response()->json(['message' => 'Absence non trouvée'], 404);
        }

        $request->validate([
            'justifiee' => 'boolean',
            'motif'     => 'nullable|string',
        ]);

        $absence->update([
            'justifiee' => $request->justifiee ?? $absence->justifiee,
            'motif'     => $request->motif ?? $absence->motif,
        ]);

        return response()->json([
            'message' => 'Absence modifiée avec succès',
            'absence' => $absence->load(['etudiant', 'cours']),
        ]);
    }

    // ==========================================
    // SUPPRIMER UNE ABSENCE
    // ==========================================
    public function destroy($id)
    {
        $absence = Absence::find($id);

        if (!$absence) {
            return response()->json(['message' => 'Absence non trouvée'], 404);
        }

        $absence->delete();

        return response()->json(['message' => 'Absence supprimée avec succès']);
    }

    // ==========================================
    // ABSENCES PAR ETUDIANT
    // ==========================================
    public function parEtudiant($etudiant_id)
    {
        $absences = Absence::with(['cours'])
            ->where('etudiant_id', $etudiant_id)
            ->get();

        return response()->json($absences);
    }

    // ==========================================
    // ABSENCES PAR COURS
    // ==========================================
    public function parCours($cours_id)
    {
        $absences = Absence::with(['etudiant'])
            ->where('cours_id', $cours_id)
            ->get();

        return response()->json($absences);
    }
}