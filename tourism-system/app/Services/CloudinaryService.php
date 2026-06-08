<?php

namespace App\Services;

use CloudinaryLabs\CloudinaryLaravel\Facades\Cloudinary;
use Illuminate\Http\UploadedFile;

class CloudinaryService
{
    public function uploadImage(UploadedFile $file, string $folder = 'mptms'): array
    {
        $result = Cloudinary::upload($file->getRealPath(), [
            'folder' => $folder,
            'transformation' => [
                'quality' => 'auto',
                'fetch_format' => 'auto',
            ],
        ]);

        return [
            'public_id' => $result->getPublicId(),
            'url' => $result->getSecurePath(),
            'thumbnail_url' => $this->thumbnail($result->getPublicId()),
        ];
    }

    public function uploadBase64(string $base64Image, string $folder = 'mptms'): array
    {
        $result = Cloudinary::upload($base64Image, [
            'folder' => $folder,
        ]);

        return [
            'public_id' => $result->getPublicId(),
            'url' => $result->getSecurePath(),
        ];
    }

    public function delete(string $publicId): bool
    {
        $result = Cloudinary::destroy($publicId);
        return $result === 'ok';
    }

    public function thumbnail(string $publicId, int $width = 300, int $height = 300): string
    {
        return Cloudinary::getImage($publicId)->resize($width, $height)->toUrl();
    }
}