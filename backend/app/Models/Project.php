<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Project extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name', 'description', 'status', 'priority',
        'start_date', 'deadline', 'progress',
        'client_id', 'manager_id',
    ];

    public function client()   { return $this->belongsTo(User::class, 'client_id'); }
    public function manager()  { return $this->belongsTo(User::class, 'manager_id'); }
    public function tasks()    { return $this->hasMany(Task::class); }
    public function brief()    { return $this->hasOne(ProjectBrief::class); }
    public function deliverables() { return $this->hasMany(Deliverable::class); }
    public function meetings() { return $this->hasMany(Meeting::class); }
    public function messages() { return $this->hasMany(Message::class); }
}