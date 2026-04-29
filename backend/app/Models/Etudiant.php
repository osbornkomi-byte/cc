<?php
namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;
class Etudiant extends Authenticatable
{
    use HasApiTokens;
    protected $table = 'etudiant';

    protected $fillable = [
        'nom',
        'prenom',
        'email',
        'password',
        'date_naissance',
        'lieu_naissance',
        'telephone',
        'filiere_id',
        'niveau_id',
        'specialite_id',
    ];

    protected $hidden = [
        'password',
    ];

    public function filiere()
    {
        return $this->belongsTo(Filiere::class);
    }

    public function niveau()
    {
        return $this->belongsTo(Niveau::class);
    }

    public function specialite()
    {
        return $this->belongsTo(Specialite::class);
    }

    public function notes()
    {
        return $this->hasMany(Note::class);
    }

    public function absences()
    {
        return $this->hasMany(Absence::class);
    }

    public function inscriptions()
    {
        return $this->hasMany(Inscription::class);
    }
}