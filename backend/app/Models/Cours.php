<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Cours extends Model
{
    protected $table = 'cours';

    protected $fillable = [
        'nom_cours',
        'code_cours',
        'volume_horaire',
        'credits',
        'enseignant_id',
        'niveau_id',
        'semestre_id',
        'filiere_id',
        'specialite_id',
    ];

    public function enseignant()
    {
        return $this->belongsTo(Enseignant::class);
    }

    public function niveau()
    {
        return $this->belongsTo(Niveau::class);
    }

    public function semestre()
    {
        return $this->belongsTo(Semestre::class);
    }

    public function filiere()
    {
        return $this->belongsTo(Filiere::class);
    }

    public function specialite()
    {
        return $this->belongsTo(Specialite::class);
    }

    public function notes()
    {
        return $this->hasMany(Note::class);
    }

    public function absence()
    {
        return $this->hasMany(Absence::class);
    }

    public function emploi_du_temps()
    {
        return $this->hasMany(Emploi_du_temps::class);
    }
}