<?php

namespace App\Services;

use App\Models\TransportRate;

class TransportService
{
    /**
     * Passengers one vehicle carries, including the driver.
     * A motorbike carries a rider and one passenger; a car carries four.
     */
    public const CAPACITY = ['MOTOR' => 2, 'CAR' => 4];

    /**
     * Cache for transport rates to prevent N+1 queries during loops
     * @var array
     */
    protected array $ratesCache = [];

    /**
     * Calculate transport cost based on distance and passenger count
     *
     * @param float $distanceKm Distance in kilometers
     * @param int $paxCount Number of passengers
     * @param string|null $preferredVehicle 'MOTOR' or 'CAR' as chosen by the traveller.
     *        When null the vehicle is inferred from the group size (1 person: motor, otherwise car).
     * @return array ['vehicle_type' => string, 'vehicle_count' => int, 'cost' => float]
     */
    public function calculateTransportCost(float $distanceKm, int $paxCount = 1, ?string $preferredVehicle = null): array
    {
        $paxCount = max(1, $paxCount);

        $vehicleType = in_array($preferredVehicle, ['MOTOR', 'CAR'], true)
            ? $preferredVehicle
            : ($paxCount <= 1 ? 'MOTOR' : 'CAR');

        // A group larger than one vehicle's capacity needs several vehicles.
        $vehicleCount = (int) ceil($paxCount / self::CAPACITY[$vehicleType]);

        // ⚡ Bolt: Check local cache first to prevent N+1 DB queries in loops (e.g., budget calculations)
        if (isset($this->ratesCache[$vehicleType])) {
            $baseFare = $this->ratesCache[$vehicleType]['base'];
            $ratePerKm = $this->ratesCache[$vehicleType]['per_km'];
        } else {
            // Try to get rate from database
            try {
                $rate = TransportRate::where('transport_type', $vehicleType)->first();

                if ($rate) {
                    $baseFare = $rate->base_fare;
                    $ratePerKm = $rate->rate_per_km;
                } else {
                    // Fallback to default rates if not found in DB
                    $baseFare = $vehicleType === 'MOTOR' ? 5000 : 10000;
                    $ratePerKm = $vehicleType === 'MOTOR' ? 2500 : 4000;
                }
            } catch (\Exception $e) {
                // Fallback to default rates if DB error (e.g., in testing)
                $baseFare = $vehicleType === 'MOTOR' ? 5000 : 10000;
                $ratePerKm = $vehicleType === 'MOTOR' ? 2500 : 4000;
            }

            // Cache for subsequent calls
            $this->ratesCache[$vehicleType] = [
                'base' => $baseFare,
                'per_km' => $ratePerKm,
            ];
        }

        // Calculate total cost
        $totalCost = ($baseFare + ($distanceKm * $ratePerKm)) * $vehicleCount;

        return [
            'vehicle_type' => $vehicleType,
            'vehicle_count' => $vehicleCount,
            'cost' => round($totalCost, 0),
            'distance_km' => $distanceKm,
            'base_fare' => $baseFare,
            'rate_per_km' => $ratePerKm,
        ];
    }

    /**
     * Get all available transport rates
     *
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public function getTransportRates()
    {
        return TransportRate::all();
    }
}
