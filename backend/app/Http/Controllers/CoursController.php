<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Cours;

class CoursController extends Controller
{
    public function index()
    {
        $cours = Cours::with(['enseignant','niveau','semestre','filiere','specialite'])->get();
        return response()->json($cours);
    }

    public function store(Request $request)
    {
        $request->validate([
            'nom_cours'      => 'required|string',
            'code_cours'     => 'nullable|string',
            'volume_horaire' => 'nullable|integer',
            'credits'        => 'nullable|integer',
            'enseignant_id'  => 'required|exists:enseignant,id',
            'niveau_id'      => 'required|exists:niveau,id',
            'semestre_id'    => 'required|exists:semestre,id',
            'filiere_id'     => 'required|exists:filiere,id',
            'specialite_id'  => 'nullable|exists:specialite,id',
        ]);

        $cours = Cours::create($request->all());

        return response()->json([
            'message' => 'Cours créé avec succès',
            'cours'   => $cours->load(['enseignant','niveau','semestre','filiere','specialite']),
        ], 201);
    }

    public function show($id)
    {
        $cours = Cours::with(['enseignant','niveau','semestre','filiere','specialite'])->find($id);
        if (!$cours) {
            return response()->json(['message' => 'Cours non trouvé'], 404);
        }
        return response()->json($cours);
    }

    public function update(Request $request, $id)
    {
        $cours = Cours::find($id);
        if (!$cours) {
            return response()->json(['message' => 'Cours non trouvé'], 404);
        }
        $request->validate([
            'nom_cours'      => 'sometimes|string',
            'code_cours'     => 'sometimes|string',
            'volume_horaire' => 'nullable|integer',
            'credits'        => 'nullable|integer',
            'enseignant_id'  => 'sometimes|exists:enseignant,id',
            'niveau_id'      => 'sometimes|exists:niveau,id',
            'semestre_id'    => 'sometimes|exists:semestre,id',
            'filiere_id'     => 'sometimes|exists:filiere,id',
            'specialite_id'  => 'nullable|exists:specialite,id',
        ]);
        $cours->update($request->all());
        return response()->json([
            'message' => 'Cours modifié avec succès',
            'cours'   => $cours->load(['enseignant','niveau','semestre','filiere','specialite']),
        ]);
    }

    public function destroy($id)
    {
        $cours = Cours::find($id);
        if (!$cours) {
            return response()->json(['message' => 'Cours non trouvé'], 404);
        }
        $cours->delete();
        return response()->json(['message' => 'Cours supprimé avec succès']);
    }

    public function parFiliere($filiere_id)
    {
        $cours = Cours::with(['enseignant','niveau','semestre','specialite'])
            ->where('filiere_id', $filiere_id)->get();
        return response()->json($cours);
    }

    public function parEnseignant($enseignant_id)
    {
        $cours = Cours::with(['niveau','semestre','filiere','specialite'])
            ->where('enseignant_id', $enseignant_id)->get();
        return response()->json($cours);
    }
}