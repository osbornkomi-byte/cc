<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Specialite;

class SpecialiteController extends Controller
{
    public function index()
    {
        $specialites = Specialite::with('filiere')->get();
        return response()->json($specialites);
    }

    public function store(Request $request)
    {
        $request->validate([
            'nom_specialite' => 'required|string',
            'filiere_id'     => 'required|exists:filiere,id',
        ]);

        $specialite = Specialite::create($request->all());

        return response()->json([
            'message'    => 'Spécialité créée avec succès',
            'specialite' => $specialite->load('filiere'),
        ], 201);
    }

    public function show($id)
    {
        $specialite = Specialite::with('filiere')->find($id);
        if (!$specialite) {
            return response()->json(['message' => 'Spécialité non trouvée'], 404);
        }
        return response()->json($specialite);
    }

    public function update(Request $request, $id)
    {
        $specialite = Specialite::find($id);
        if (!$specialite) {
            return response()->json(['message' => 'Spécialité non trouvée'], 404);
        }
        $request->validate([
            'nom_specialite' => 'sometimes|string',
            'filiere_id'     => 'sometimes|exists:filiere,id',
        ]);
        $specialite->update($request->all());
        return response()->json([
            'message'    => 'Spécialité modifiée avec succès',
            'specialite' => $specialite->load('filiere'),
        ]);
    }

    public function destroy($id)
    {
        $specialite = Specialite::find($id);
        if (!$specialite) {
            return response()->json(['message' => 'Spécialité non trouvée'], 404);
        }
        $specialite->delete();
        return response()->json(['message' => 'Spécialité supprimée avec succès']);
    }

    public function parFiliere($filiere_id)
    {
        $specialites = Specialite::where('filiere_id', $filiere_id)->get();
        return response()->json($specialites);
    }
}