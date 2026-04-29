<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Note extends Model
{
    protected $table = 'note';

    protected $fillable = [
        'note_cc',
        'note_exam',
        'moyenne',
        'mention',
        'etudiant_id',
        'cours_id',
        'semestre_id',
    ];

    public function etudiant()
    {
        return $this->belongsTo(Etudiant::class);
    }

    public function cours()
    {
        return $this->belongsTo(Cours::class);
    }

    public function semestre()
    {
        return $this->belongsTo(Semestre::class);
    }
}