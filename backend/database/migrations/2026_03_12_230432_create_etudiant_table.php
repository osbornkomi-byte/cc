<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('etudiant', function (Blueprint $table) {
            $table->id();
            $table->string('nom');
            $table->string('prenom');
            $table->string('email')->unique();
            $table->string('password');
            $table->date('date_naissance');
            $table->string('lieu_naissance')->nullable();
            $table->foreignId('filiere_id')->constrained('filiere')->onDelete('cascade');
            $table->foreignId('niveau_id')->constrained('niveau')->onDelete('cascade');
            $table->foreignId('specialite_id')->constrained('specialite')->onDelete('cascade');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('etudiant');
    }
};