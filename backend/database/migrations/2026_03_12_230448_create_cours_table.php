<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cours', function (Blueprint $table) {
            $table->id();
            $table->string('nom_cours');
            $table->integer('volume_horaire')->nullable(); // nombre d'heures
            $table->integer('credits')->nullable();
            $table->foreignId('enseignant_id')->constrained('enseignant')->onDelete('cascade');
            $table->foreignId('niveau_id')->constrained('niveau')->onDelete('cascade');
            $table->foreignId('semestre_id')->constrained('semestre')->onDelete('cascade');
            $table->foreignId('filiere_id')->constrained('filiere')->onDelete('cascade');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cours');
    }
};