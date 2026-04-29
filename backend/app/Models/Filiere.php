<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Filiere extends Model
{
    protected $table = 'filiere';

    protected $fillable = [
        'nom_filiere',
    ];

    public function specialite()
    {
        return $this->hasMany(Specialite::class);
    }

    public function etudiant()
    {
        return $this->hasMany(Etudiant::class);
    }

    public function cours()
    {
        return $this->hasMany(Cours::class);
    }
}