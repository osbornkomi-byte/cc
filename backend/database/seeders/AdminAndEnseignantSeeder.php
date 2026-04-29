<?php
namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\Admin;
use App\Models\Enseignant;

class AdminAndEnseignantSeeder extends Seeder
{
    public function run(): void
    {
        // ==========================================
        // CREATION ADMIN
        // ==========================================
        Admin::create([
            'nom_admin' => 'admin',
            'password'  => Hash::make('admin123'),
        ]);

        // ==========================================
        // CREATION ENSEIGNANTS
        // ==========================================
        Enseignant::create([
            'nom'       => 'AHAMADOU',
            'prenom'    => 'Jean',
            'email'     => 'jeanahamadou@gmail.com',
            'password'  => Hash::make('ahamadou123'),
           
        ]);

        Enseignant::create([
            'nom'       => 'GBEDEVI',
            'prenom'    => 'Sophie',
            'email'     => 'sophiegbedevi@gmail.com',
            'password'  => Hash::make('gbedevi123'),
           
        ]);

        Enseignant::create([
            'nom'       => 'TALL',
            'prenom'    => 'Paul',
            'email'     => 'paultall@gmail.com',
            'password'  => Hash::make('tall123'),
        
        ]);
    }
}