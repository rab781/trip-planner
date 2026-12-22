<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Destination extends Model
{
    //
    protected $fillable = [
        'zone_id',
        'category_id',
        'name',
        'description',
        'address',
        'image_url',
        'latitude',
        'longitude',
        'rating',
        'best_visit_time',
        'opening_time',
        'closing_time',
        'avg_visit_duration_minutes',
        // Solo traveler fields
        'solo_friendly_score',
        'solo_tips',
        'activities',
        'crowd_level',
        'parking_fee',
        'food_price_range',
    ];

    protected $casts = [
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
        'rating' => 'decimal:2',
        'activities' => 'array',
        'crowd_level' => 'array',
        'food_price_range' => 'array',
    ];

    // The itinerary pages and map components read these two names.
    protected $appends = ['avg_duration_minutes', 'thumbnail', 'thumbnail_url'];

    public function getAvgDurationMinutesAttribute()
    {
        return $this->attributes['avg_visit_duration_minutes'] ?? null;
    }

    public function getThumbnailAttribute()
    {
        return $this->attributes['image_url'] ?? null;
    }

    /**
     * Disk for uploaded destination images. Local `public` by default; set
     * DESTINATION_IMAGE_DISK=s3 where the filesystem is temporary (Render).
     */
    public static function imageDisk(): string
    {
        return config('filesystems.destination_image_disk', 'public');
    }

    /** Browser-ready image URL: absolute URLs (seeded data) pass through, stored paths go via the disk. */
    public function getThumbnailUrlAttribute(): ?string
    {
        $path = $this->attributes['image_url'] ?? null;
        if (! $path) {
            return null;
        }
        if (preg_match('#^(https?:)?//#', $path)) {
            return $path;
        }

        return Storage::disk(static::imageDisk())->url($path);
    }

    public function deleteStoredImage(): void
    {
        $path = $this->attributes['image_url'] ?? null;
        if ($path && ! preg_match('#^(https?:)?//#', $path)) {
            Storage::disk(static::imageDisk())->delete($path);
        }
    }

    public function zone()
    {
        return $this->belongsTo(Zone::class);
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function ticketVariants()
    {
        return $this->hasMany(TicketVariant::class);
    }

    public function itineraryItems()
    {
        return $this->hasMany(ItineraryItem::class);
    }
}
