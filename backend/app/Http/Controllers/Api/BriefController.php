<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use Illuminate\Http\Request;

class BriefController extends Controller
{
    public function show(Project $project)
    {
        return response()->json($project->brief);
    }

    public function store(Request $request, Project $project)
    {
        $data = $request->all();
        $data['project_id'] = $project->id;

        if (isset($data['status']) && $data['status'] === 'submitted') {
            $data['submitted_at'] = now();
        }

        $brief = $project->brief()->updateOrCreate(
            ['project_id' => $project->id],
            $data
        );

        return response()->json($brief);
    }

    public function update(Request $request, Project $project)
    {
        $data = $request->all();

        if (isset($data['status']) && $data['status'] === 'submitted') {
            $data['submitted_at'] = now();
        }

        $brief = $project->brief()->updateOrCreate(
            ['project_id' => $project->id],
            $data
        );

        return response()->json($brief);
    }
}