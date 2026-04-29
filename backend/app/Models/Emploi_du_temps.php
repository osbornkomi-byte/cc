<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Emploi_du_temps extends Model
{
    protected $table = 'emploi_du_temps';

    protected $fillable = [
        'jour',
        'heure_debut',
        'heure_fin',
        'cours_id',
        'salle_id',
        'semestre_id',
    ];

    public function cours()
    {
        return $this->belongsTo(Cours::class);
    }

    public function salle()
    {
        return $this->belongsTo(Salle::class);
    }

    public function semestre()
    {
        return $this->belongsTo(Semestre::class);
    }
}