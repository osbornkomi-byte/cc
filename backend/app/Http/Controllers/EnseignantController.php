<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use App\Models\Enseignant;

class EnseignantController extends Controller
{
    public function index()
    {
        $enseignants = Enseignant::all();
        return response()->json($enseignants);
    }

    public function store(Request $request)
    {
        $request->validate([
            'nom'         => 'required|string',
            'prenom'      => 'required|string',
            'departement' => 'nullable|string',
            'email'       => 'required|email|unique:enseignant,email',
            'password'  => 'required|min:6',

        ]);

        $enseignant = Enseignant::create([
            'nom'         => $request->nom,
            'prenom'      => $request->prenom,
            'departement' => $request->departement,
            'email'       => $request->email,
            'password'  => Hash::make($request->password),

    
        ]);

        return response()->json([
            'message'    => 'Enseignant créé avec succès',
            'enseignant' => $enseignant,
        ], 201);
    }

    public function show($id)
    {
        $enseignant = Enseignant::find($id);
        if (!$enseignant) {
            return response()->json(['message' => 'Enseignant non trouvé'], 404);
        }
        return response()->json($enseignant);
    }

    public function update(Request $request, $id)
    {
        $enseignant = Enseignant::find($id);
        if (!$enseignant) {
            return response()->json(['message' => 'Enseignant non trouvé'], 404);
        }
        $request->validate([
            'nom'         => 'sometimes|string',
            'prenom'      => 'sometimes|string',
            'departement' => 'nullable|string',
            'email'       => 'sometimes|email|unique:enseignant,email,' . $id,

        
        ]);
        $enseignant->update($request->all());
        return response()->json([
            'message'    => 'Enseignant modifié avec succès',
            'enseignant' => $enseignant,
        ]);
    }

    public function destroy($id)
    {
        $enseignant = Enseignant::find($id);
        if (!$enseignant) {
            return response()->json(['message' => 'Enseignant non trouvé'], 404);
        }
        $enseignant->delete();
        return response()->json(['message' => 'Enseignant supprimé avec succès']);
    }
}