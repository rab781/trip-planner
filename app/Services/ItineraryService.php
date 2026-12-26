<?php

namespace App\Services;

use App\Helpers\DistanceHelper;
use App\Models\Destination;
use App\Models\Itinerary;
use App\Models\ItineraryItem;
use App\Models\ItineraryItemDetail;
use App\Models\TicketVariant;
use Illuminate\Support\Collection;

class ItineraryService
{
    protected TransportService $transportService;

    public function __construct(TransportService $transportService)
    {
        $this->transportService = $transportService;
    }

    /**
     * Group destinations by zone and sort by nearest distance
     *
     * @param array $destinationIds Array of destination IDs
     * @return Collection Grouped and sorted destinations
     */
    public function groupAndSortDestinations(array $destinationIds): Collection
    {
        // Load destinations with zone relationship
        $destinations = Destination::with('zone')
            ->whereIn('id', $destinationIds)
            ->get();

        // Group by zone_id
        $grouped = $destinations->groupBy('zone_id');

        // Sort destinations within each zone by proximity
        $grouped = $grouped->map(function ($zoneDestinations) {
            return $this->sortByNearestNeighbor($zoneDestinations);
        });

        return $grouped;
    }

    /**
     * Sort destinations using Nearest Neighbor algorithm
     * to minimize total travel distance
     *
     * @param Collection $destinations
     * @return Collection Sorted destinations
     */
    protected function sortByNearestNeighbor(Collection $destinations): Collection
    {
        if ($destinations->count() <= 1) {
            return $destinations;
        }

        $sorted = collect();
        $remaining = $destinations->values();

        // Start with the first destination
        $current = $remaining->shift();
        $sorted->push($current);

        // Find nearest neighbor for each step
        while ($remaining->isNotEmpty()) {
            // Fall back to the first remaining item when no distance can be measured
            // (destinations without coordinates keep their original order).
            $nearest = $remaining->keys()->first();
            $minDistance = PHP_FLOAT_MAX;

            foreach ($remaining as $index => $destination) {
                $distance = DistanceHelper::calculateDistance(
                    $current->latitude,
                    $current->longitude,
                    $destination->latitude,
                    $destination->longitude
                );

                if ($distance !== null && $distance < $minDistance) {
                    $minDistance = $distance;
                    $nearest = $index;
                }
            }

            $current = $remaining->pull($nearest);
            $sorted->push($current);
        }

        return $sorted;
    }

    /**
     * Create itinerary items with calculated distances and transport costs
     *
     * @param Itinerary $itinerary
     * @param array $destinationIds
     * @param int $dayNumber
     * @param array|null $startLocation ['lat' => float, 'lng' => float] - Starting point (hotel/home)
     * @return Collection Created itinerary items
     */
    public function createItineraryItems(
        Itinerary $itinerary,
        array $destinationIds,
        int $dayNumber = 1,
        ?array $startLocation = null
    ): Collection {
        // Group and sort destinations
        $groupedDestinations = $this->groupAndSortDestinations($destinationIds);

        // Flatten to single sorted list (all zones)
        $sortedDestinations = $groupedDestinations->flatten(1);

        $itemsToInsert = [];
        $sequence = 1;
        $previousLocation = $startLocation;

        foreach ($sortedDestinations as $destination) {
            $distanceFromPrev = null;
            $transportCost = null;
            $transportMode = null;

            // Calculate distance and cost from previous location
            if ($previousLocation) {
                $distanceFromPrev = DistanceHelper::calculateDistance(
                    $previousLocation['lat'],
                    $previousLocation['lng'],
                    $destination->latitude,
                    $destination->longitude
                );

                // No distance (missing coordinates) means no transport cost to estimate
                if ($distanceFromPrev !== null) {
                    $transportCalc = $this->transportService->calculateTransportCost(
                        $distanceFromPrev,
                        $itinerary->total_pax_count,
                        $itinerary->transportation_preference
                    );

                    $transportCost = $transportCalc['cost'];
                    $transportMode = $transportCalc['vehicle_type'];
                }
            }

            // ⚡ Bolt: Bulk insert instead of N+1 create queries
            $itemsToInsert[] = [
                'itinerary_id' => $itinerary->id,
                'destination_id' => $destination->id,
                'day_number' => $dayNumber,
                'sequence_order' => $sequence,
                'dist_from_prev_km' => $distanceFromPrev,
                'est_transport_cost' => $transportCost,
                'transportation_mode' => $transportMode,
                'created_at' => now(),
                'updated_at' => now(),
            ];

            // Update for next iteration
            $previousLocation = [
                'lat' => $destination->latitude,
                'lng' => $destination->longitude,
            ];
            $sequence++;
        }

        if (!empty($itemsToInsert)) {
            ItineraryItem::insert($itemsToInsert);
        }

        return ItineraryItem::where('itinerary_id', $itinerary->id)
            ->where('day_number', $dayNumber)
            ->orderBy('sequence_order')
            ->get();
    }

    /**
     * Recalculate distances and costs after reordering
     *
     * @param Itinerary $itinerary
     * @param array $newOrder Array of itinerary_item_ids in new sequence
     * @param array|null $startLocation Starting point for the day
     * @return Collection Updated itinerary items
     */
    public function recalculateAfterReorder(
        Itinerary $itinerary,
        array $newOrder,
        ?array $startLocation = null
    ): Collection {
        $items = ItineraryItem::whereIn('id', $newOrder)
            ->with('destination')
            ->get()
            ->sortBy(function ($item) use ($newOrder) {
                return array_search($item->id, $newOrder);
            })
            ->values();

        $previousLocation = $startLocation;
        $sequence = 1;
        $upsertData = [];

        foreach ($items as $item) {
            $distanceFromPrev = null;
            $transportCost = null;
            $transportMode = null;

            if ($previousLocation) {
                $distanceFromPrev = DistanceHelper::calculateDistance(
                    $previousLocation['lat'],
                    $previousLocation['lng'],
                    $item->destination->latitude,
                    $item->destination->longitude
                );

                // No distance (missing coordinates) means no transport cost to estimate
                if ($distanceFromPrev !== null) {
                    $transportCalc = $this->transportService->calculateTransportCost(
                        $distanceFromPrev,
                        $itinerary->total_pax_count,
                        $itinerary->transportation_preference
                    );

                    $transportCost = $transportCalc['cost'];
                    $transportMode = $transportCalc['vehicle_type'];
                }
            }

            // Add to upsert array instead of executing update query
            $upsertData[] = [
                'id' => $item->id,
                'itinerary_id' => $item->itinerary_id,
                'destination_id' => $item->destination_id,
                'day_number' => $item->day_number,
                'sequence_order' => $sequence,
                'dist_from_prev_km' => $distanceFromPrev,
                'transportation_mode' => $transportMode,
                'est_transport_cost' => $transportCost,
            ];

            $previousLocation = [
                'lat' => $item->destination->latitude,
                'lng' => $item->destination->longitude,
            ];
            $sequence++;
        }

        if (!empty($upsertData)) {
            // ⚡ Bolt: Use bulk upsert to prevent N+1 update queries
            ItineraryItem::upsert(
                $upsertData,
                ['id'],
                ['sequence_order', 'dist_from_prev_km', 'transportation_mode', 'est_transport_cost']
            );
        }

        return $items->fresh();
    }

    /**
     * True when any ticket variant does not belong to the destination it was
     * selected for.
     *
     * @param array $pairs List of ['destination_id' => int, 'ticket_variant_ids' => int[]]
     */
    public function hasForeignTicketVariant(array $pairs): bool
    {
        $variantIds = collect($pairs)->pluck('ticket_variant_ids')->flatten()->unique()->filter()->values();

        if ($variantIds->isEmpty()) {
            return false;
        }

        $ownerByVariant = TicketVariant::whereIn('id', $variantIds)->pluck('destination_id', 'id');

        foreach ($pairs as $pair) {
            foreach ($pair['ticket_variant_ids'] ?? [] as $variantId) {
                if (!isset($ownerByVariant[$variantId]) || (int) $ownerByVariant[$variantId] !== (int) $pair['destination_id']) {
                    return true;
                }
            }
        }

        return false;
    }

    /**
     * Save ticket selections for items that were just inserted.
     * Each selection is one row in itinerary_item_details with
     * sub_total = price x quantity. A variant without an explicit quantity is
     * counted once per traveller (quantity = total pax).
     *
     * @param Itinerary $itinerary
     * @param array $selectionsByItem Keyed by "{day_number}-{sequence_order}" => ticket variant ids
     * @param array $quantitiesByItem Same keys => [ticket variant id => quantity]
     */
    public function storeTicketSelections(Itinerary $itinerary, array $selectionsByItem, array $quantitiesByItem = []): void
    {
        $selectionsByItem = array_filter($selectionsByItem, fn($ids) => !empty($ids));
        if (empty($selectionsByItem)) {
            return;
        }

        $itemsByKey = ItineraryItem::where('itinerary_id', $itinerary->id)
            ->get()
            ->keyBy(fn($item) => $item->day_number . '-' . $item->sequence_order);

        $variants = TicketVariant::whereIn('id', collect($selectionsByItem)->flatten()->unique())
            ->get()
            ->keyBy('id');

        $totalPax = (int) $itinerary->total_pax_count;
        $rows = [];

        foreach ($selectionsByItem as $key => $variantIds) {
            $item = $itemsByKey->get($key);
            if (!$item) {
                continue;
            }

            foreach (array_unique($variantIds) as $variantId) {
                $variant = $variants->get($variantId);
                if (!$variant) {
                    continue;
                }

                $quantity = (int) ($quantitiesByItem[$key][$variantId] ?? $totalPax);

                $rows[] = [
                    'itinerary_item_id' => $item->id,
                    'ticket_variant_id' => $variant->id,
                    'quantity' => $quantity,
                    'sub_total' => $variant->price * $quantity,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
        }

        if (!empty($rows)) {
            ItineraryItemDetail::insert($rows);
        }
    }

    /**
     * Calculate total estimated budget for an itinerary
     *
     * @param Itinerary $itinerary
     * @return array Budget breakdown
     */
    public function calculateBudgetBreakdown(Itinerary $itinerary): array
    {
        // ⚡ Bolt: Use loadMissing instead of load to prevent N+1 queries when controllers have already eager-loaded the data
        $itinerary->loadMissing(['itineraryItems.itineraryItemDetails', 'itineraryLodgings']);

        // Transport costs
        $transportCost = $itinerary->itineraryItems->sum('est_transport_cost') ?? 0;

        // Ticket costs (from item details)
        $ticketCost = $itinerary->itineraryItems
            ->flatMap(fn($item) => $item->itineraryItemDetails)
            ->sum('sub_total') ?? 0;

        // Lodging costs
        $lodgingCost = $itinerary->itineraryLodgings->sum('total_cost') ?? 0;

        // Estimated food cost (rough estimate: Rp 50,000 per person per day)
        $foodCostPerDay = 50000;
        $totalDays = $itinerary->total_days;
        $estimatedFoodCost = $foodCostPerDay * $itinerary->total_pax_count * $totalDays;

        $totalBudget = $transportCost + $ticketCost + $lodgingCost + $estimatedFoodCost;

        return [
            'transport_cost' => $transportCost,
            'ticket_cost' => $ticketCost,
            'lodging_cost' => $lodgingCost,
            'estimated_food_cost' => $estimatedFoodCost,
            'total_budget' => $totalBudget,
            'breakdown' => [
                'fixed_costs' => $ticketCost + $lodgingCost,
                'variable_costs' => $transportCost + $estimatedFoodCost,
            ],
        ];
    }

    /**
     * Get optimized route suggestion for multiple destinations
     *
     * @param array $destinationIds
     * @return array Suggested route with total distance
     */
    public function getOptimizedRoute(array $destinationIds): array
    {
        $grouped = $this->groupAndSortDestinations($destinationIds);
        $sortedDestinations = $grouped->flatten(1);

        $totalDistance = 0;
        $route = [];
        $previousDestination = null;

        foreach ($sortedDestinations as $destination) {
            $distance = null;

            if ($previousDestination) {
                $distance = DistanceHelper::calculateDistance(
                    $previousDestination->latitude,
                    $previousDestination->longitude,
                    $destination->latitude,
                    $destination->longitude
                );
                $totalDistance += $distance;
            }

            $route[] = [
                'destination_id' => $destination->id,
                'destination_name' => $destination->name,
                'zone_name' => $destination->zone->name,
                'distance_from_prev' => $distance,
                'coordinates' => [
                    'lat' => (float) $destination->latitude,
                    'lng' => (float) $destination->longitude,
                ],
            ];

            $previousDestination = $destination;
        }

        return [
            'route' => $route,
            'total_distance_km' => round($totalDistance, 2),
            'total_destinations' => count($route),
        ];
    }
}
