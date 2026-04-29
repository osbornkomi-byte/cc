<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('emploi_du_temps', function (Blueprint $table) {
            $table->id();
            $table->time('heure_debut');
            $table->time('heure_fin');
            $table->enum('jour',['Lundi','Mardi','Mercredi',
                'Jeudi','Vendredi','Samedi']);
            $table->foreignId('cours_id')->constrained('cours')->onDelete('cascade');
            $table->foreignId('salle_id')->constrained('salle')->onDelete('cascade');
            $table->foreignId('semestre_id')
                  ->constrained('semestre')
                  ->onDelete('cascade');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('emploi_du_temps');
    }
};
