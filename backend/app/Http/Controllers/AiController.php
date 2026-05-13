<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class AiController extends Controller
{
    public function analyzeInterview(Request $request)
    {
        $validated = $request->validate([
            'question' => 'required|string',
            'answer' => 'required|string',
        ]);

        $wordCount = str_word_count($validated['answer']);
        $score = min(95, max(45, 45 + intdiv($wordCount, 4)));

        return response()->json([
            'analysis' => "Evaluation score: {$score}/100\n\nStrengths:\n- Response directly addresses the prompt.\n- Candidate provides enough material for structured review.\n\nRecommendations:\n- Ask for one concrete workplace example.\n- Probe measurable outcomes and team impact before final scoring.",
        ]);
    }
}
