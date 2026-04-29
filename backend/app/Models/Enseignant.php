<?php
namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class Enseignant extends Authenticatable
{
     use HasApiTokens;
    protected $table = 'enseignant';

    protected $fillable = [
        'nom',
        'prenom',
        'departement',
        'email',
        'password',
    ];

    protected $hidden = [
        'password',
    ];

    public function cours()
    {
        return $this->hasMany(Cours::class);
    }
}