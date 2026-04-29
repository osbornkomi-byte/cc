<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Semestre extends Model
{
    protected $table = 'semestre';

    protected $fillable = [
        'nom_semestre',
        'date_debut',
        'date_fin',
        'annee_universitaire',
    ];

    public function cours()
    {
        return $this->hasMany(Cours::class);
    }

    public function note()
    {
        return $this->hasMany(Note::class);
    }

    public function emploi_du_temp()
    {
        return $this->hasMany(EmploiDuTemps::class);
    }
}