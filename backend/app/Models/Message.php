<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Message extends Model
{
    protected $fillable = [
        'project_id', 'sender_id', 'content',
        'attachment', 'attachment_name', 'is_read',
    ];

    public function sender()
    {
        return $this->belongsTo(User::class, 'sender_id');
    }

    public function project()
    {
        return $this->belongsTo(Project::class);
    }
}