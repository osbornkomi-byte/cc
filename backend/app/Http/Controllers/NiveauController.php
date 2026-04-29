<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Niveau;

class NiveauController extends Controller
{
    public function index()
    {
        return response()->json(Niveau::all());
    }

    public function store(Request $request)
    {
        $request->validate([
            'nom_niveau' => 'required|string|unique:niveau,nom_niveau',
        ]);

        $niveau = Niveau::create($request->all());

        return response()->json([
            'message' => 'Niveau créé avec succès',
            'niveau'  => $niveau,
        ], 201);
    }

    public function show($id)
    {
        $niveau = Niveau::find($id);
        if (!$niveau) {
            return response()->json(['message' => 'Niveau non trouvé'], 404);
        }
        return response()->json($niveau);
    }

    public function update(Request $request, $id)
    {
        $niveau = Niveau::find($id);
        if (!$niveau) {
            return response()->json(['message' => 'Niveau non trouvé'], 404);
        }
        $request->validate([
            'nom_niveau' => 'sometimes|string|unique:niveau,nom_niveau,' . $id,
        ]);
        $niveau->update($request->all());
        return response()->json([
            'message' => 'Niveau modifié avec succès',
            'niveau'  => $niveau,
        ]);
    }

    public function destroy($id)
    {
        $niveau = Niveau::find($id);
        if (!$niveau) {
            return response()->json(['message' => 'Niveau non trouvé'], 404);
        }
        $niveau->delete();
        return response()->json(['message' => 'Niveau supprimé avec succès']);
    }
}