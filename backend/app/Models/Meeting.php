<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Meeting extends Model
{
    protected $fillable = [
        'project_id',
        'created_by',
        'title',
        'agenda',
        'scheduled_at',
        'duration_minutes',
        'location',
        'status',
        'notes',
        'summary',
        'participants',
    ];

    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}