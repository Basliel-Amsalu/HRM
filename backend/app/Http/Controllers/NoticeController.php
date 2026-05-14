<?php

namespace App\Http\Controllers;

use App\Events\NoticeCreated;
use App\Models\Notice;
use Illuminate\Http\Request;

class NoticeController extends Controller
{
    public function index()
    {
        return Notice::where('organization_id', auth()->user()->organization_id)
            ->with('author:id,first_name,last_name')
            ->latest()
            ->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'priority' => 'nullable|in:low,normal,high,urgent',
            'target_roles' => 'nullable|array',
        ]);

        $notice = Notice::create([
            'organization_id' => auth()->user()->organization_id,
            'author_id' => auth()->id(),
            'title' => $validated['title'],
            'content' => $validated['content'],
            'priority' => $validated['priority'] ?? 'normal',
            'target_roles' => $validated['target_roles'] ?? [],
        ]);

        $notice->load('author:id,first_name,last_name');

        broadcast(new NoticeCreated($notice))->toOthers();

        return $notice;
    }

    public function destroy($id)
    {
        Notice::where('id', $id)
            ->where('organization_id', auth()->user()->organization_id)
            ->delete();

        return response()->json(['message' => 'Notice deleted']);
    }
}
