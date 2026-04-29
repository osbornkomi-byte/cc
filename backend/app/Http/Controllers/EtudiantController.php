<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Etudiant;

class EtudiantController extends Controller
{
    public function index()
    {
        $etudiants = Etudiant::with(['filiere', 'niveau', 'specialite'])->get();
        return response()->json($etudiants);
    }

    public function show($id)
    {
        $etudiant = Etudiant::with(['filiere', 'niveau', 'specialite'])->find($id);
        if (!$etudiant) {
            return response()->json(['message' => 'Etudiant non trouvé'], 404);
        }
        return response()->json($etudiant);
    }

    public function update(Request $request, $id)
    {
        $etudiant = Etudiant::find($id);
        if (!$etudiant) {
            return response()->json(['message' => 'Etudiant non trouvé'], 404);
        }
        $request->validate([
            'nom'            => 'sometimes|string',
            'prenom'         => 'sometimes|string',
            'email'          => 'sometimes|email|unique:etudiant,email,' . $id,
            'telephone'      => 'nullable|string',
            'date_naissance' => 'sometimes|date',
            'lieu_naissance' => 'nullable|string',
            'filiere_id'     => 'sometimes|exists:filiere,id',
            'niveau_id'      => 'sometimes|exists:niveau,id',
            'specialite_id'  => 'sometimes|exists:specialite,id',
        ]);
        $etudiant->update($request->all());
        return response()->json([
            'message'  => 'Etudiant modifié avec succès',
            'etudiant' => $etudiant->load(['filiere', 'niveau', 'specialite']),
        ]);
    }

    public function destroy($id)
    {
        $etudiant = Etudiant::find($id);
        if (!$etudiant) {
            return response()->json(['message' => 'Etudiant non trouvé'], 404);
        }
        $etudiant->delete();
        return response()->json(['message' => 'Etudiant supprimé avec succès']);
    }

    public function parFiliere($filiere_id)
    {
        $etudiants = Etudiant::with(['niveau', 'specialite'])
            ->where('filiere_id', $filiere_id)->get();
        return response()->json($etudiants);
    }

    public function parNiveau($niveau_id)
    {
        $etudiants = Etudiant::with(['filiere', 'specialite'])
            ->where('niveau_id', $niveau_id)->get();
        return response()->json($etudiants);
    }
}