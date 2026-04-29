<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Salle extends Model
{
    protected $table = 'salle';

    protected $fillable = [
        'nom_salle',
        'capacite',
    ];

    public function emploi_du_temps()
    {
        return $this->hasMany(Emploi_du_temps::class);
    }
}