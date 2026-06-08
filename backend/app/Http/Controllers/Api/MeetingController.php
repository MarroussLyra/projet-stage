<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Meeting;
use App\Models\Project;
use Illuminate\Http\Request;

class MeetingController extends Controller
{
    public function index(Project $project)
    {
        return response()->json($project->meetings()->orderBy('scheduled_at')->get());
    }

    public function store(Request $request, Project $project)
    {
        $data = $request->validate([
            'title'            => 'required|string',
            'scheduled_at'     => 'required|date',
            'duration_minutes' => 'integer',
            'location'         => 'nullable|string',
            'agenda'           => 'nullable|string',
        ]);

        $data['created_by'] = auth()->id();
        $meeting = $project->meetings()->create($data);

        return response()->json($meeting, 201);
    }

    public function show(Meeting $meeting)
    {
        return response()->json($meeting);
    }

    public function update(Request $request, Meeting $meeting)
    {
        $data = $request->validate([
            'title'        => 'sometimes|string',
            'scheduled_at' => 'sometimes|date',
            'status'       => 'in:scheduled,in_progress,completed,cancelled',
            'summary'      => 'nullable|string',
            'notes'        => 'nullable|string',
        ]);

        $meeting->update($data);
        return response()->json($meeting);
    }

    public function destroy(Meeting $meeting)
    {
        $meeting->delete();
        return response()->json(['message' => 'Réunion supprimée']);
    }
}