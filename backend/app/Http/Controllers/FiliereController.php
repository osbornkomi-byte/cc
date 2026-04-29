<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Filiere;

class FiliereController extends Controller
{
    public function index()
    {
        return response()->json(Filiere::all());
    }

    public function store(Request $request)
    {
        $request->validate([
            'nom_filiere' => 'required|string|unique:filiere,nom_filiere',
        ]);

        $filiere = Filiere::create($request->all());

        return response()->json([
            'message' => 'Filière créée avec succès',
            'filiere' => $filiere,
        ], 201);
    }

    public function show($id)
    {
        $filiere = Filiere::find($id);
        if (!$filiere) {
            return response()->json(['message' => 'Filière non trouvée'], 404);
        }
        return response()->json($filiere);
    }

    public function update(Request $request, $id)
    {
        $filiere = Filiere::find($id);
        if (!$filiere) {
            return response()->json(['message' => 'Filière non trouvée'], 404);
        }
        $request->validate([
            'nom_filiere' => 'sometimes|string|unique:filiere,nom_filiere,' . $id,
        ]);
        $filiere->update($request->all());
        return response()->json([
            'message' => 'Filière modifiée avec succès',
            'filiere' => $filiere,
        ]);
    }

    public function destroy($id)
    {
        $filiere = Filiere::find($id);
        if (!$filiere) {
            return response()->json(['message' => 'Filière non trouvée'], 404);
        }
        $filiere->delete();
        return response()->json(['message' => 'Filière supprimée avec succès']);
    }
}