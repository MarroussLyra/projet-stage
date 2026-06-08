<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Message;
use App\Models\Project;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    public function index(Project $project)
    {
        $messages = $project->messages()
            ->with('sender')
            ->orderBy('created_at', 'asc')
            ->get();

        return response()->json($messages);
    }

    public function store(Request $request, Project $project)
    {
        $request->validate([
            'content' => 'required|string',
        ]);

        $message = $project->messages()->create([
            'content'   => $request->content,
            'sender_id' => auth()->id(),
        ]);

        return response()->json($message->load('sender'), 201);
    }
}