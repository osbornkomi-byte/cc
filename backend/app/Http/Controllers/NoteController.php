<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Note;

class NoteController extends Controller
{
    // ==========================================
    // LISTE DE TOUTES LES NOTES
    // ==========================================
    public function index()
    {
        $note = Note::with(['etudiant', 'cours', 'semestre'])->get();
        return response()->json($note);
    }

    // ==========================================
    // SAISIR UNE NOTE
    // ==========================================
    public function store(Request $request)
    {
        $request->validate([
            'note_cc' => 'nullable|numeric|min:0|max:20',
            'note_exam' => 'nullable|numeric|min:0|max:20',
            'etudiant_id' => 'required|exists:etudiant,id',
            'cours_id' => 'required|exists:cours,id',
            'semestre_id' => 'required|exists:semestre,id',
        ]);

        // Calcul automatique de la moyenne
        $moyenne = null;
        $mention = null;

        if ($request->note_cc !== null && $request->note_exam !== null) {
            $moyenne = ($request->note_cc * 0.4) + ($request->note_exam * 0.6);

            if ($moyenne >= 16)
                $mention = 'Très Bien';
            elseif ($moyenne >= 14)
                $mention = 'Bien';
            elseif ($moyenne >= 12)
                $mention = 'Assez Bien';
            elseif ($moyenne >= 10)
                $mention = 'Passable';
            else
                $mention = 'Insuffisant';
        }

        $note = Note::create([
            'note_cc' => $request->note_cc,
            'note_exam' => $request->note_exam,
            'moyenne' => $moyenne,
            'mention' => $mention,
            'etudiant_id' => $request->etudiant_id,
            'cours_id' => $request->cours_id,
            'semestre_id' => $request->semestre_id,
        ]);

        return response()->json([
            'message' => 'Note saisie avec succès',
            'note' => $note->load(['etudiant', 'cours', 'semestre']),
        ], 201);
    }

    // ==========================================
    // VOIR UNE NOTE
    // ==========================================
    public function show($id)
    {
        $note = Note::with(['etudiant', 'cours', 'semestre'])->find($id);

        if (!$note) {
            return response()->json(['message' => 'Note non trouvée'], 404);
        }

        return response()->json($note);
    }

    // ==========================================
    // MODIFIER UNE NOTE
    // ==========================================
    public function update(Request $request, $id)
    {
        $note = Note::find($id);

        if (!$note) {
            return response()->json(['message' => 'Note non trouvée'], 404);
        }

        $request->validate([
            'note_cc' => 'nullable|numeric|min:0|max:20',
            'note_exam' => 'nullable|numeric|min:0|max:20',
        ]);

        $note_cc = $request->note_cc ?? $note->note_cc;
        $note_exam = $request->note_exam ?? $note->note_exam;

        $moyenne = null;
        $mention = null;

        if ($note_cc !== null && $note_exam !== null) {
            $moyenne = ($note_cc * 0.4) + ($note_exam * 0.6);

            if ($moyenne >= 16)
                $mention = 'Très Bien';
            elseif ($moyenne >= 14)
                $mention = 'Bien';
            elseif ($moyenne >= 12)
                $mention = 'Assez Bien';
            elseif ($moyenne >= 10)
                $mention = 'Passable';
            else
                $mention = 'Insuffisant';
        }

        $note->update([
            'note_cc' => $note_cc,
            'note_exam' => $note_exam,
            'moyenne' => $moyenne,
            'mention' => $mention,
        ]);

        return response()->json([
            'message' => 'Note modifiée avec succès',
            'note' => $note->load(['etudiant', 'cours', 'semestre']),
        ]);
    }

    // ==========================================
    // NOTES PAR ETUDIANT
    // ==========================================
    public function parEtudiant(Request $request, $etudiant_id)
    {
        $query = Note::with(['cours', 'semestre'])
            ->where('etudiant_id', $etudiant_id);

        if ($request->has('semestre_id')) {
            $query->where('semestre_id', $request->semestre_id);
        }

        $notes = $query->get();

        return response()->json($notes);
    }

    // ==========================================
    // NOTES PAR COURS
    // ==========================================
    public function parCours($cours_id)
    {
        $note = Note::with(['etudiant', 'semestre'])
            ->where('cours_id', $cours_id)
            ->get();

        return response()->json($note);
    }

    // ==========================================
    // BULLETIN ETUDIANT (toutes notes d'un semestre)
    // ==========================================
    public function bulletin($etudiant_id, $semestre_id)
    {
        $note = Note::with(['cours', 'etudiant'])
            ->where('etudiant_id', $etudiant_id)
            ->where('semestre_id', $semestre_id)
            ->get();

        $moyenne_generale = $note->avg('moyenne');

        return response()->json([
            'note' => $note,
            'moyenne_generale' => round($moyenne_generale, 2),
        ]);
    }

    // ==========================================
    // SAUVEGARDE GROUPEE (FIX AUDIT)
    // ==========================================
    public function batchSave(Request $request)
    {
        $request->validate([
            'notes' => 'required|array',
            'notes.*.etudiant_id' => 'required|exists:etudiant,id',
            'notes.*.cours_id' => 'required|exists:cours,id',
            'notes.*.semestre_id' => 'required|exists:semestre,id',
            'notes.*.note_cc' => 'nullable|numeric|min:0|max:20',
            'notes.*.note_exam' => 'nullable|numeric|min:0|max:20',
        ]);

        $results = [];

        foreach ($request->notes as $noteData) {
            $moyenne = null;
            $mention = null;

            if ($noteData['note_cc'] !== null && $noteData['note_exam'] !== null) {
                $moyenne = ($noteData['note_cc'] * 0.4) + ($noteData['note_exam'] * 0.6);

                if ($moyenne >= 16) $mention = 'Très Bien';
                elseif ($moyenne >= 14) $mention = 'Bien';
                elseif ($moyenne >= 12) $mention = 'Assez Bien';
                elseif ($moyenne >= 10) $mention = 'Passable';
                else $mention = 'Insuffisant';
            }

            $note = Note::updateOrCreate(
                [
                    'etudiant_id' => $noteData['etudiant_id'],
                    'cours_id' => $noteData['cours_id'],
                    'semestre_id' => $noteData['semestre_id'],
                ],
                [
                    'note_cc' => $noteData['note_cc'],
                    'note_exam' => $noteData['note_exam'],
                    'moyenne' => $moyenne,
                    'mention' => $mention,
                ]
            );

            $results[] = $note;
        }

        return response()->json([
            'message' => 'Notes sauvegardées avec succès',
            'notes' => $results
        ]);
    }
}