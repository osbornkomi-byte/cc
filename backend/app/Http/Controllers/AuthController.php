<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use App\Models\Admin;
use App\Models\Enseignant;
use App\Models\Etudiant;

class AuthController extends Controller
{
    // ==========================================
    // INSCRIPTION ETUDIANT
    // ==========================================
    public function inscriptionEtudiant(Request $request)
    {
        $request->validate([
            'nom'           => 'required|string',
            'prenom'        => 'required|string',
            'email'         => 'required|email|unique:etudiant,email',
            'password'      => 'required|min:8',
            'date_naissance'=> 'required|date',
            'lieu_naissance'=> 'nullable|string',
            'filiere_id'    => 'required|exists:filiere,id',
            'niveau_id'     => 'required|exists:niveau,id',
            'specialite_id' => 'required|exists:specialite,id',
        ]);

        $etudiant = Etudiant::create([
            'nom'           => $request->nom,
            'prenom'        => $request->prenom,
            'email'         => $request->email,
            'password'      => Hash::make($request->password),
            'date_naissance'=> $request->date_naissance,
            'lieu_naissance'=> $request->lieu_naissance,
            'filiere_id'    => $request->filiere_id,
            'niveau_id'     => $request->niveau_id,
            'specialite_id' => $request->specialite_id,
        ]);

        $token = $etudiant->createToken('etudiant-token')->plainTextToken;

        return response()->json([
            'message'  => 'Inscription réussie',
            'etudiant' => $etudiant,
            'token'    => $token,
        ], 201);
    }

    // ==========================================
    // CONNEXION ETUDIANT
    // ==========================================
    public function connexionEtudiant(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required',
        ]);

        $etudiant = Etudiant::where('email', $request->email)->first();

        if (!$etudiant || !Hash::check($request->password, $etudiant->password)) {
            return response()->json([
                'message' => 'Email ou mot de passe incorrect',
            ], 401);
        }

        $token = $etudiant->createToken('etudiant-token')->plainTextToken;

        return response()->json([
            'message'  => 'Connexion réussie',
            'etudiant' => $etudiant,
            'token'    => $token,
        ]);
    }

    // ==========================================
    // CONNEXION ENSEIGNANT
    // ==========================================
    public function connexionEnseignant(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required',
        ]);

        $enseignant = Enseignant::where('email', $request->email)->first();

        if (!$enseignant || !Hash::check($request->password, $enseignant->password)) {
            return response()->json([
                'message' => 'Email ou mot de passe incorrect',
            ], 401);
        }

        $token = $enseignant->createToken('enseignant-token')->plainTextToken;

        return response()->json([
            'message'     => 'Connexion réussie',
            'enseignant'  => $enseignant,
            'token'       => $token,
        ]);
    }

    // ==========================================
    // CONNEXION ADMIN
    // ==========================================
    public function connexionAdmin(Request $request)
    {
        $request->validate([
            'nom_admin' => 'required|string',
            'password'  => 'required',
        ]);

        $admin = Admin::where('nom_admin', $request->nom_admin)->first();

        if (!$admin || !Hash::check($request->password, $admin->password)) {
            return response()->json([
                'message' => 'Nom ou mot de passe incorrect',
            ], 401);
        }

        $token = $admin->createToken('admin-token')->plainTextToken;

        return response()->json([
            'message' => 'Connexion réussie',
            'admin'   => $admin,
            'token'   => $token,
        ]);
    }

    // ==========================================
    // DECONNEXION
    // ==========================================
    public function deconnexion(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Déconnexion réussie',
        ]);
    }
}