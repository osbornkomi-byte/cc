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
        Schema::create('inscription', function (Blueprint $table) {
            $table->id('inscription_id');
            $table->date('date_inscription');
              $table->foreignId('filiere_id')->constrained('filiere')->onDelete('cascade');
              $table->foreignId('niveau_id')->constrained('niveau')->onDelete('cascade');
            $table->timestamps();
             $table->foreignId('etudiant_id')
                  ->constrained('etudiant')
                  ->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('inscription');
    }
};
