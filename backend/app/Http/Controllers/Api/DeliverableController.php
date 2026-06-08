<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Deliverable;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class DeliverableController extends Controller
{
    public function index(Project $project)
    {
        $deliverables = $project->deliverables()
            ->with('uploadedBy')
            ->get()
            ->map(function ($d) {
                $d->file_url = $d->file_path
                    ? asset('storage/' . $d->file_path)
                    : null;
                return $d;
            });

        return response()->json($deliverables);
    }

    public function store(Request $request, Project $project)
    {
        $request->validate([
            'title' => 'required|string',
            'file'  => 'required|file|max:20480',
        ]);

        $file = $request->file('file');
        $path = $file->store('deliverables', 'public');

        $deliverable = $project->deliverables()->create([
            'title'       => $request->title,
            'description' => $request->description ?? '',
            'file_path'   => $path,
            'file_name'   => $file->getClientOriginalName(),
            'file_type'   => $file->getClientMimeType(),
            'file_size'   => $file->getSize(),
            'uploaded_by' => auth()->id(),
            'status'      => 'pending',
        ]);

        // Ajoute l'URL publique
        $deliverable->file_url = asset('storage/' . $path);

        return response()->json($deliverable, 201);
    }

    public function validate(Deliverable $deliverable)
    {
        $deliverable->update([
            'status'      => 'approved',
            'reviewed_by' => auth()->id(),
            'reviewed_at' => now(),
        ]);
        $deliverable->file_url = asset('storage/' . $deliverable->file_path);
        return response()->json($deliverable);
    }

    public function reject(Request $request, Deliverable $deliverable)
    {
        $deliverable->update([
            'status'          => 'rejected',
            'client_feedback' => $request->feedback,
            'reviewed_by'     => auth()->id(),
            'reviewed_at'     => now(),
        ]);
        $deliverable->file_url = asset('storage/' . $deliverable->file_path);
        return response()->json($deliverable);
    }

    public function destroy(Deliverable $deliverable)
    {
        Storage::disk('public')->delete($deliverable->file_path);
        $deliverable->delete();
        return response()->json(['message' => 'Livrable supprimé']);
    }
}