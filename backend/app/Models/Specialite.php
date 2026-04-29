<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Specialite extends Model
{
    protected $table = 'specialite';

    protected $fillable = [
        'nom_specialite',
        'filiere_id',
    ];

    public function filiere()
    {
        return $this->belongsTo(Filiere::class);
    }

    public function etudiant()
    {
        return $this->hasMany(Etudiant::class);
    }
}