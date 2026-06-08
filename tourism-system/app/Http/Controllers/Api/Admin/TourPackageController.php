<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\TourPackage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class TourPackageController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(TourPackage::with('spots')->latest()->paginate(20));
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:300',
            'description' => 'nullable|string',
            'duration_days' => 'required|integer|min:1',
            'price_per_person' => 'required|numeric|min:0',
            'max_capacity' => 'required|integer|min:1',
            'difficulty' => 'required|in:easy,moderate,challenging',
            'cover_image' => 'nullable|string|max:500',
            'status' => 'required|in:draft,active,inactive',
            'spots' => 'array',
            'spots.*.spot_id' => 'required|exists:tourist_spots,id',
            'spots.*.visit_order' => 'required|integer|min:1',
            'spots.*.estimated_minutes' => 'nullable|integer|min:1',
        ]);

        $validated['slug'] = Str::slug($validated['title']);

        $package = TourPackage::create([
            'title' => $validated['title'],
            'slug' => $validated['slug'],
            'description' => $validated['description'] ?? null,
            'duration_days' => $validated['duration_days'],
            'price_per_person' => $validated['price_per_person'],
            'max_capacity' => $validated['max_capacity'],
            'difficulty' => $validated['difficulty'],
            'cover_image' => $validated['cover_image'] ?? null,
            'status' => $validated['status'],
        ]);

        if (!empty($validated['spots'])) {
            foreach ($validated['spots'] as $spotData) {
                $package->spots()->attach($spotData['spot_id'], [
                    'visit_order' => $spotData['visit_order'],
                    'estimated_minutes' => $spotData['estimated_minutes'] ?? null,
                ]);
            }
        }

        return response()->json(['package' => $package->load('spots')], 201);
    }

    public function show(TourPackage $tourPackage): JsonResponse
    {
        return response()->json($tourPackage->load('spots'));
    }

    public function update(Request $request, TourPackage $tourPackage): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'sometimes|string|max:300',
            'description' => 'nullable|string',
            'duration_days' => 'sometimes|integer|min:1',
            'price_per_person' => 'sometimes|numeric|min:0',
            'max_capacity' => 'sometimes|integer|min:1',
            'difficulty' => 'sometimes|in:easy,moderate,challenging',
            'cover_image' => 'nullable|string|max:500',
            'status' => 'sometimes|in:draft,active,inactive',
            'spots' => 'array',
            'spots.*.spot_id' => 'required|exists:tourist_spots,id',
            'spots.*.visit_order' => 'required|integer|min:1',
            'spots.*.estimated_minutes' => 'nullable|integer|min:1',
        ]);

        if (isset($validated['title'])) {
            $validated['slug'] = Str::slug($validated['title']);
        }

        $tourPackage->update($validated);

        if (array_key_exists('spots', $validated)) {
            $tourPackage->spots()->detach();
            foreach ($validated['spots'] as $spotData) {
                $tourPackage->spots()->attach($spotData['spot_id'], [
                    'visit_order' => $spotData['visit_order'],
                    'estimated_minutes' => $spotData['estimated_minutes'] ?? null,
                ]);
            }
        }

        return response()->json(['package' => $tourPackage->load('spots')]);
    }

    public function destroy(TourPackage $tourPackage): JsonResponse
    {
        $tourPackage->delete();
        return response()->json(['message' => 'Package deleted']);
    }
}