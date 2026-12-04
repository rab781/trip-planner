<?php

namespace App\Helpers;

class DistanceHelper
{
    /**
     * Calculate distance between two coordinates using Haversine Formula
     *
     * @param float|null $lat1 Latitude of first point
     * @param float|null $lon1 Longitude of first point
     * @param float|null $lat2 Latitude of second point
     * @param float|null $lon2 Longitude of second point
     * @return float|null Distance in kilometers, or null when a coordinate is missing
     */
    public static function calculateDistance(
        ?float $lat1,
        ?float $lon1,
        ?float $lat2,
        ?float $lon2
    ): ?float {
        // Destinations without coordinates have no distance. Return null so the
        // caller can skip them instead of getting a fake 0 or an error.
        if ($lat1 === null || $lon1 === null || $lat2 === null || $lon2 === null) {
            return null;
        }

        // Earth radius in kilometers
        $earthRadius = 6371;

        // Convert degrees to radians
        $lat1Rad = deg2rad($lat1);
        $lat2Rad = deg2rad($lat2);
        $deltaLatRad = deg2rad($lat2 - $lat1);
        $deltaLonRad = deg2rad($lon2 - $lon1);

        // Haversine formula
        $a = sin($deltaLatRad / 2) * sin($deltaLatRad / 2) +
            cos($lat1Rad) * cos($lat2Rad) *
            sin($deltaLonRad / 2) * sin($deltaLonRad / 2);

        $c = 2 * atan2(sqrt($a), sqrt(1 - $a));

        // Calculate distance
        $distance = $earthRadius * $c;

        return round($distance, 2);
    }
}
