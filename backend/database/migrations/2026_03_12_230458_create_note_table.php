<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('note', function (Blueprint $table) {
            $table->id();
            $table->decimal('note_cc', 5, 2)->nullable();   // contrôle continu
            $table->decimal('note_exam', 5, 2)->nullable(); // examen final
            $table->decimal('moyenne', 5, 2)->nullable();   // calculée auto
            $table->string('mention')->nullable();
            $table->foreignId('etudiant_id')->constrained('etudiant')->onDelete('cascade');
            $table->foreignId('cours_id')->constrained('cours')->onDelete('cascade');
            $table->foreignId('semestre_id')->constrained('semestre')->onDelete('cascade');
            $table->unique(['etudiant_id', 'cours_id', 'semestre_id']); // pas de doublon
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('note');
    }
};