<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    public function index()
    {
        try {
            $user = auth()->user();

            if (!$user) {
                return response()->json(['message' => 'Non autorise'], 401);
            }

            if ($user->role === 'admin') {
                $projects = Project::with(['client', 'manager'])->get();
            } else {
                $projects = Project::where('client_id', $user->id)
                                   ->with(['manager'])
                                   ->get();
            }

            return response()->json($projects);

        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name'        => 'required|string',
            'description' => 'nullable|string',
            'client_id'   => 'required|exists:users,id',
            'start_date'  => 'nullable|date',
            'deadline'    => 'nullable|date',
            'priority'    => 'in:low,medium,high',
        ]);

        $data['manager_id'] = auth()->id();
        $project = Project::create($data);

        return response()->json($project, 201);
    }

    public function show(Project $project)
    {
        return response()->json($project->load(['client', 'manager', 'tasks']));
    }

    public function update(Request $request, Project $project)
    {
        $data = $request->validate([
            'name'        => 'sometimes|string',
            'description' => 'nullable|string',
            'status'      => 'in:brief,planning,in_progress,review,delivered,archived',
            'progress'    => 'integer|min:0|max:100',
            'deadline'    => 'nullable|date',
            'priority'    => 'in:low,medium,high',
        ]);

        $project->update($data);
        return response()->json($project);
    }

    public function destroy(Project $project)
    {
        $project->delete();
        return response()->json(['message' => 'Projet supprime']);
    }
}