<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
 use Laravel\Sanctum\HasApiTokens;
class Inscription extends Model
{
   use HasApiTokens;
    protected $table = 'inscriptions';

    protected $fillable = [
        'annee_academique',
        'etudiant_id',
        'niveau_id',
        'filiere_id',
    ];

    public function etudiant()
    {
        return $this->belongsTo(Etudiant::class);
    }

    public function niveau()
    {
        return $this->belongsTo(Niveau::class);
    }

    public function filiere()
    {
        return $this->belongsTo(Filiere::class);
    }
}