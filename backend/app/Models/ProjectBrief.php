<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProjectBrief extends Model
{
    protected $fillable = [
        'project_id', 'project_type', 'objectives', 'target_audience',
        'technologies', 'technical_requirements', 'integrations',
        'design_preferences', 'color_palette', 'reference_links',
        'budget', 'budget_notes', 'competitors', 'inspirations',
        'status', 'submitted_at', 'validated_at',
    ];

    protected $casts = [
        'technologies'   => 'array',
        'reference_links'=> 'array',
        'submitted_at'   => 'datetime',
        'validated_at'   => 'datetime',
    ];

    public function project()
    {
        return $this->belongsTo(Project::class);
    }
}