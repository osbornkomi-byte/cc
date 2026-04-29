<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Salle;

class SalleController extends Controller
{
    public function index()
    {
        return response()->json(Salle::all());
    }

    public function store(Request $request)
    {
        $request->validate([
            'nom_salle' => 'required|string',
            'capacite'  => 'nullable|integer',
        ]);

        $salle = Salle::create($request->all());

        return response()->json([
            'message' => 'Salle créée avec succès',
            'salle'   => $salle,
        ], 201);
    }

    public function show($id)
    {
        $salle = Salle::find($id);

        if (!$salle) {
            return response()->json(['message' => 'Salle non trouvée'], 404);
        }

        return response()->json($salle);
    }

    public function update(Request $request, $id)
    {
        $salle = Salle::find($id);

        if (!$salle) {
            return response()->json(['message' => 'Salle non trouvée'], 404);
        }

        $request->validate([
            'nom_salle' => 'sometimes|string',
            'capacite'  => 'nullable|integer',
        ]);

        $salle->update($request->all());

        return response()->json([
            'message' => 'Salle modifiée avec succès',
            'salle'   => $salle,
        ]);
    }

    public function destroy($id)
    {
        $salle = Salle::find($id);

        if (!$salle) {
            return response()->json(['message' => 'Salle non trouvée'], 404);
        }

        $salle->delete();

        return response()->json(['message' => 'Salle supprimée avec succès']);
    }
}