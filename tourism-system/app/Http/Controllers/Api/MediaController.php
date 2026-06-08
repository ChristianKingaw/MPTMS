<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\CloudinaryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MediaController extends Controller
{
    public function __construct(private CloudinaryService $cloudinary) {}

    public function uploadSpotImage(Request $request): JsonResponse
    {
        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,webp|max:10240',
        ]);

        $result = $this->cloudinary->uploadImage(
            $request->file('image'),
            'mptms/spots'
        );

        return response()->json([
            'message' => 'Image uploaded',
            'url' => $result['url'],
            'public_id' => $result['public_id'],
        ]);
    }

    public function uploadProfilePhoto(Request $request): JsonResponse
    {
        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,webp|max:5120',
        ]);

        $result = $this->cloudinary->uploadImage(
            $request->file('image'),
            'mptms/profiles'
        );

        $user = $request->user();
        $user->update(['avatar_url' => $result['url']]);

        return response()->json([
            'message' => 'Profile photo updated',
            'avatar_url' => $result['url'],
        ]);
    }

    public function uploadMultipleSpots(Request $request): JsonResponse
    {
        $request->validate([
            'images' => 'required|array|min:1',
            'images.*' => 'image|mimes:jpeg,png,jpg,webp|max:10240',
        ]);

        $results = [];
        foreach ($request->file('images') as $image) {
            $results[] = $this->cloudinary->uploadImage($image, 'mptms/spots');
        }

        return response()->json([
            'message' => count($results) . ' image(s) uploaded',
            'images' => array_map(fn($r) => $r['url'], $results),
        ]);
    }

    public function delete(Request $request): JsonResponse
    {
        $request->validate([
            'public_id' => 'required|string',
        ]);

        $deleted = $this->cloudinary->delete($request->input('public_id'));

        return response()->json([
            'message' => $deleted ? 'Image deleted' : 'Failed to delete image',
        ]);
    }
}