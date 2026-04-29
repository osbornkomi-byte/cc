<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Semestre;

class SemestreController extends Controller
{
    public function index()
    {
        return response()->json(Semestre::all());
    }

    public function store(Request $request)
    {
        $request->validate([
            'nom_semestre'       => 'required|string',
            'date_debut'         => 'required|date',
            'date_fin'           => 'required|date|after:date_debut',
            'annee_universitaire'=> 'required|string',
        ]);

        $semestre = Semestre::create($request->all());

        return response()->json([
            'message'  => 'Semestre créé avec succès',
            'semestre' => $semestre,
        ], 201);
    }

    public function show($id)
    {
        $semestre = Semestre::find($id);

        if (!$semestre) {
            return response()->json(['message' => 'Semestre non trouvé'], 404);
        }

        return response()->json($semestre);
    }

    public function update(Request $request, $id)
    {
        $semestre = Semestre::find($id);

        if (!$semestre) {
            return response()->json(['message' => 'Semestre non trouvé'], 404);
        }

        $request->validate([
            'nom_semestre'       => 'sometimes|string',
            'date_debut'         => 'sometimes|date',
            'date_fin'           => 'sometimes|date',
            'annee_universitaire'=> 'sometimes|string',
        ]);

        $semestre->update($request->all());

        return response()->json([
            'message'  => 'Semestre modifié avec succès',
            'semestre' => $semestre,
        ]);
    }

    public function destroy($id)
    {
        $semestre = Semestre::find($id);

        if (!$semestre) {
            return response()->json(['message' => 'Semestre non trouvé'], 404);
        }

        $semestre->delete();

        return response()->json(['message' => 'Semestre supprimé avec succès']);
    }
}