<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = User::query();

        if ($role = $request->input('role')) {
            $query->where('role', $role);
        }

        return response()->json($query->latest()->paginate(20));
    }

    public function show(User $user): JsonResponse
    {
        return response()->json(['user' => $user->only([
            'id', 'full_name', 'email', 'phone', 'role', 'avatar_url', 'is_active', 'created_at',
        ])]);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate([
            'is_active' => 'sometimes|boolean',
            'role' => 'sometimes|in:tourist,guide,admin',
        ]);

        $user->update($validated);

        return response()->json(['user' => $user->fresh()->only([
            'id', 'full_name', 'email', 'phone', 'role', 'avatar_url', 'is_active', 'created_at',
        ])]);
    }
}