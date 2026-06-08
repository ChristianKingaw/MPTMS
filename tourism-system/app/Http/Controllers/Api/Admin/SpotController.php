<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\TouristSpot;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class SpotController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(TouristSpot::latest()->paginate(20));
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:200',
            'description' => 'nullable|string',
            'location' => 'nullable|string|max:300',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'category' => 'nullable|string|max:100',
            'images' => 'nullable|array',
            'opening_hours' => 'nullable|string|max:200',
            'entry_fee' => 'nullable|numeric',
            'is_active' => 'boolean',
        ]);

        $validated['slug'] = Str::slug($validated['name']);
        $spot = TouristSpot::create($validated);

        return response()->json(['spot' => $spot], 201);
    }

    public function show(TouristSpot $spot): JsonResponse
    {
        return response()->json($spot->load('tourPackages'));
    }

    public function update(Request $request, TouristSpot $spot): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:200',
            'description' => 'nullable|string',
            'location' => 'nullable|string|max:300',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'category' => 'nullable|string|max:100',
            'images' => 'nullable|array',
            'opening_hours' => 'nullable|string|max:200',
            'entry_fee' => 'nullable|numeric',
            'is_active' => 'boolean',
        ]);

        if (isset($validated['name'])) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        $spot->update($validated);

        return response()->json(['spot' => $spot]);
    }

    public function destroy(TouristSpot $spot): JsonResponse
    {
        $spot->delete();
        return response()->json(['message' => 'Spot deleted']);
    }
}