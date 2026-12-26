<?php

namespace App\Http\Controllers\Api;

use App\Models\Itinerary;
use Illuminate\Http\Request;
use App\Models\ItineraryItem;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\Controller;
use App\Services\ItineraryService;
use App\Services\ItineraryGeneratorService;
use App\Helpers\DistanceHelper;
use App\Models\ItineraryItemDetail;
use Illuminate\Validation\ValidationException;

class ItineraryController extends Controller
{

    /** Longest trip and largest group the planner supports. */
    public const MAX_TRIP_DAYS = 14;
    public const MAX_PAX = 50;

    /**
     * Transport cost and vehicle for one leg, using the same tariff and
     * vehicle-count rules as the generator's budget preview.
     *
     * @return array{cost: float|null, mode: string|null}
     */
    protected function transportLeg(?float $distanceKm, int $pax, ?string $preferredVehicle): array
    {
        if ($distanceKm === null) {
            return ['cost' => null, 'mode' => null];
        }

        $calc = app(\App\Services\TransportService::class)->calculateTransportCost($distanceKm, $pax, $preferredVehicle);

        return ['cost' => $calc['cost'], 'mode' => $calc['vehicle_type']];
    }

    /**
     * Rejects a date range longer than MAX_TRIP_DAYS days.
     */
    protected function maxTripLength(Request $request): \Closure
    {
        return function (string $attribute, mixed $value, \Closure $fail) use ($request) {
            $start = $request->input('start_date');
            if (! $start || ! $value) {
                return;
            }
            try {
                $days = \Carbon\Carbon::parse($start)->diffInDays(\Carbon\Carbon::parse($value)) + 1;
            } catch (\Exception) {
                return;
            }
            if ($days > self::MAX_TRIP_DAYS) {
                $fail('Rencana maksimal ' . self::MAX_TRIP_DAYS . ' hari.');
            }
        };
    }

    // Get /api/itineraries
    public function index(Request $request)
    {
        $itineraries = Itinerary::where('user_id', $request->user()->id)
            // ⚡ Bolt: Eager load itineraryLodgings to prevent N+1 queries caused by getEstimatedBudgetAttribute during JSON serialization
            ->with(['city', 'itineraryItems.destination', 'itineraryItems.itineraryItemDetails', 'itineraryLodgings'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json(
            [
                'data' => $itineraries,
                'message' => 'Itineraries retrieved successfully',
                'status' => 200,
            ]
        );
    }

    // Post /api/itineraries
    public function store(Request $request, ItineraryService $itineraryService)
    {

        $validated = $request->validate([
            'city_id' => 'required|exists:cities,id',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'start_date' => 'required|date|after_or_equal:today',
            'end_date' => ['required', 'date', 'after_or_equal:start_date', $this->maxTripLength($request)],
            'total_pax_count' => 'required|integer|min:1|max:' . self::MAX_PAX,
            'transportation_preference' => 'required|in:MOTOR,CAR',
            'destination_ids' => 'nullable|array',
            'destination_ids.*' => 'exists:destinations,id',
            'days' => 'nullable|array', // New format: array of days with destinations
            'days.*.day' => 'required_with:days|integer|min:1',
            'days.*.destinations' => 'required_with:days|array',
            'days.*.destinations.*.id' => 'required_with:days|exists:destinations,id',
            'days.*.destinations.*.ticket_variant_ids' => 'nullable|array',
            'days.*.destinations.*.ticket_variant_ids.*' => 'integer',
            'days.*.destinations.*.ticket_quantities' => 'nullable|array',
            'days.*.destinations.*.ticket_quantities.*' => 'integer|min:1|max:999',
        ]);

        // Ticket variants must belong to the destination they are selected for
        $ticketPairs = [];
        foreach ($validated['days'] ?? [] as $dayData) {
            foreach ($dayData['destinations'] as $destData) {
                if (is_array($destData)) {
                    $ticketPairs[] = [
                        'destination_id' => $destData['id'],
                        'ticket_variant_ids' => $destData['ticket_variant_ids'] ?? [],
                    ];
                }
            }
        }
        if ($itineraryService->hasForeignTicketVariant($ticketPairs)) {
            throw ValidationException::withMessages([
                'days' => ['Varian tiket tidak sesuai dengan destinasinya.'],
            ]);
        }

        $validated['user_id'] = $request->user()->id;

        // Calculate total days
        $startDate = \Carbon\Carbon::parse($validated['start_date']);
        $endDate = \Carbon\Carbon::parse($validated['end_date']);
        $totalDays = $startDate->diffInDays($endDate) + 1;

        try {
            $itinerary = DB::transaction(function () use ($validated, $totalDays, $itineraryService) {
                // Selected ticket variants keyed by "{day}-{sequence}", saved after the items exist
                $ticketSelections = [];
                $ticketQuantities = [];

                // Create the itinerary
                $itinerary = Itinerary::create([
                    'user_id' => $validated['user_id'],
                    'city_id' => $validated['city_id'],
                    'title' => $validated['title'],
                    'description' => $validated['description'] ?? null,
                    'start_date' => $validated['start_date'],
                    'end_date' => $validated['end_date'],
                    'total_pax_count' => $validated['total_pax_count'],
                    'transportation_preference' => $validated['transportation_preference'],
                ]);

                // Pre-fetch all destinations to avoid N+1 query problem
                $allDestIds = [];
                if (!empty($validated['days'])) {
                    foreach ($validated['days'] as $dayData) {
                        foreach ($dayData['destinations'] as $destData) {
                            $allDestIds[] = is_array($destData) ? $destData['id'] : $destData;
                        }
                    }
                } elseif (!empty($validated['destination_ids'])) {
                    $allDestIds = $validated['destination_ids'];
                }

                if (empty($allDestIds)) {
                    $destinationsMap = collect();
                } else {
                    $destinationsMap = \App\Models\Destination::whereIn('id', array_unique($allDestIds))->get()->keyBy('id');
                }

                // ⚡ Bolt: Bulk insert to prevent N+1 queries from executing Model::create inside loops
                $itemsToInsert = [];
                // Handle days format (preferred - from GeneratedItinerary)
                if (!empty($validated['days'])) {
                    foreach ($validated['days'] as $dayData) {
                        $dayNumber = $dayData['day'];
                        $sequence = 1;
                        $prevDestination = null;

                        foreach ($dayData['destinations'] as $destData) {
                            $destinationId = is_array($destData) ? $destData['id'] : $destData;
                            $destination = $destinationsMap->get($destinationId);

                            if (!$destination) continue;

                            // Calculate distance from previous destination
                            $distFromPrev = 0;
                            $estTransportCost = 0;
                            $transportMode = null;

                            if ($prevDestination) {
                                $distFromPrev = DistanceHelper::calculateDistance(
                                    $prevDestination->latitude,
                                    $prevDestination->longitude,
                                    $destination->latitude,
                                    $destination->longitude
                                );
                                // One shared formula with the generator preview: tariff from the database, vehicle count by group size.
                                $leg = $this->transportLeg($distFromPrev, (int) $validated['total_pax_count'], $validated['transportation_preference']);
                                $estTransportCost = $leg['cost'];
                                $transportMode = $leg['mode'];
                            }

                            $itemsToInsert[] = [
                                'itinerary_id' => $itinerary->id,
                                'destination_id' => $destinationId,
                                'day_number' => $dayNumber,
                                'sequence_order' => $sequence,
                                'dist_from_prev_km' => $distFromPrev,
                                'est_transport_cost' => $estTransportCost,
                                'transportation_mode' => $transportMode,
                                'created_at' => now(),
                                'updated_at' => now(),
                            ];

                            if (is_array($destData) && !empty($destData['ticket_variant_ids'])) {
                                $ticketSelections[$dayNumber . '-' . $sequence] = $destData['ticket_variant_ids'];
                                $ticketQuantities[$dayNumber . '-' . $sequence] = $destData['ticket_quantities'] ?? [];
                            }

                            $prevDestination = $destination;
                            $sequence++;
                        }
                    }
                }
                // Handle flat destination_ids format (legacy)
                elseif (!empty($validated['destination_ids'])) {
                    $destinations = $validated['destination_ids'];
                    $destinationsPerDay = ceil(count($destinations) / $totalDays);

                    $dayNumber = 1;
                    $sequence = 1;
                    $itemsInCurrentDay = 0;
                    $prevDestination = null;

                    foreach ($destinations as $destId) {
                        $destination = $destinationsMap->get($destId);
                        if (!$destination) continue;

                        // Calculate distance from previous destination
                        $distFromPrev = 0;
                        $estTransportCost = 0;
                        $transportMode = null;

                        if ($prevDestination && $itemsInCurrentDay > 0) {
                            $distFromPrev = DistanceHelper::calculateDistance(
                                $prevDestination->latitude,
                                $prevDestination->longitude,
                                $destination->latitude,
                                $destination->longitude
                            );
                            // One shared formula with the generator preview: tariff from the database, vehicle count by group size.
                            $leg = $this->transportLeg($distFromPrev, (int) $validated['total_pax_count'], $validated['transportation_preference']);
                            $estTransportCost = $leg['cost'];
                            $transportMode = $leg['mode'];
                        }

                        $itemsToInsert[] = [
                            'itinerary_id' => $itinerary->id,
                            'destination_id' => $destId,
                            'day_number' => $dayNumber,
                            'sequence_order' => $sequence,
                            'dist_from_prev_km' => $distFromPrev,
                            'est_transport_cost' => $estTransportCost,
                            'transportation_mode' => $transportMode,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ];

                        $prevDestination = $destination;
                        $itemsInCurrentDay++;
                        $sequence++;

                        // Move to next day if needed
                        if ($itemsInCurrentDay >= $destinationsPerDay && $dayNumber < $totalDays) {
                            $dayNumber++;
                            $itemsInCurrentDay = 0;
                            $sequence = 1;
                            $prevDestination = null; // Reset for new day
                        }
                    }
                }

                if (!empty($itemsToInsert)) {
                    ItineraryItem::insert($itemsToInsert);
                }

                $itineraryService->storeTicketSelections($itinerary, $ticketSelections, $ticketQuantities);

                return $itinerary;
            });

            // Load the itinerary with items
            $itinerary->load(['itineraryItems.destination', 'city']);

            return response()->json([
                'success' => true,
                'data' => $itinerary,
                'message' => 'Itinerary created successfully',
                'status' => 201,
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'data' => null,
                'message' => 'Itinerary creation failed: ' . $e->getMessage(),
                'status' => 500,
            ], 500);
        }
    }


    // Get /api/itineraries/{id}
    public function show(Request $request, $id)
    {
        $itinerary = Itinerary::where('user_id', $request->user()->id)
            ->with(['city', 'itineraryItems.destination', 'itineraryLodgings', 'itineraryItems.itineraryItemDetails'])
            ->find($id);

        if ($itinerary) {
            return response()->json(
                [
                    'data' => $itinerary,
                    'message' => 'Itinerary retrieved successfully',
                    'status' => 200,
                ]
            );
        } else {
            return response()->json(
                [
                    'data' => null,
                    'message' => 'Itinerary not found',
                    'status' => 404,
                ],
                404
            );
        }
    }

    // Put /api/itineraries/{id}
    public function update(Request $request, $id)
    {
        $itinerary = Itinerary::where('user_id', $request->user()->id)->find($id);

        if (!$itinerary) {
            return response()->json(
                [
                    'data' => null,
                    'message' => 'Itinerary not found',
                    'status' => 404,
                ],
                404
            );
        }

        // Security check
        if ($itinerary->user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        $validated = $request->validate([
            'city_id' => 'sometimes|required|exists:cities,id',
            'title' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'start_date' => 'sometimes|required|date',
            'end_date' => ['sometimes', 'required', 'date', 'after_or_equal:start_date', $this->maxTripLength($request)],
            'total_pax_count' => 'sometimes|required|integer|min:1|max:' . self::MAX_PAX,
            'transportation_preference' => 'sometimes|required|in:MOTOR,CAR',
        ]);

        $itinerary->update($validated);

        return response()->json(
            [
                'data' => $itinerary,
                'message' => 'Itinerary updated successfully',
                'status' => 200,
            ]
        );
    }

    // Delete /api/itineraries/{id}
    public function destroy(Request $request, $id)
    {
        $itinerary = Itinerary::where('user_id', $request->user()->id)->find($id);

        if (!$itinerary) {
            return response()->json(
                [
                    'data' => null,
                    'message' => 'Itinerary not found',
                    'status' => 404,
                ],
                404
            );
        }

        // Security check
        if ($itinerary->user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        $itinerary->delete();

        return response()->json(
            [
                'data' => null,
                'message' => 'Itinerary deleted successfully',
                'status' => 200,
            ]
        );
    }

    /**
     * Delete a single itinerary item, then renumber and recalculate the rest of its day.
     * DELETE /api/itinerary-items/{id}
     */
    public function destroyItem(Request $request, $id, ItineraryService $itineraryService)
    {
        // Scoping through the parent itinerary keeps other users' items invisible (404).
        $item = ItineraryItem::whereHas('itinerary', function ($query) use ($request) {
            $query->where('user_id', $request->user()->id);
        })->find($id);

        if (!$item) {
            return response()->json(
                [
                    'data' => null,
                    'message' => 'Itinerary item not found',
                    'status' => 404,
                ],
                404
            );
        }

        $itinerary = $item->itinerary;
        $dayNumber = $item->day_number;

        $recalculated = DB::transaction(function () use ($item, $itinerary, $dayNumber, $itineraryService) {
            $item->itineraryItemDetails()->delete();
            $item->delete();

            // Remaining items on the same day, in their current order
            $remainingIds = ItineraryItem::where('itinerary_id', $itinerary->id)
                ->where('day_number', $dayNumber)
                ->orderBy('sequence_order')
                ->pluck('id')
                ->toArray();

            return $itineraryService->recalculateAfterReorder($itinerary, $remainingIds);
        });

        $itinerary->load(['itineraryItems.destination', 'itineraryItems.itineraryItemDetails']);
        $budgetBreakdown = $itineraryService->calculateBudgetBreakdown($itinerary);

        return response()->json(
            [
                'data' => [
                    'items' => $recalculated,
                    'budget' => $budgetBreakdown,
                ],
                'message' => 'Itinerary item deleted successfully',
                'status' => 200,
            ]
        );
    }

    /**
     * Sync itinerary items - add new items and remove deleted ones
     * PUT /api/itineraries/{id}/sync-items
     */
    public function syncItems(Request $request, $id, ItineraryService $itineraryService)
    {
        $itinerary = Itinerary::where('user_id', $request->user()->id)->find($id);

        if (!$itinerary) {
            return response()->json([
                'success' => false,
                'message' => 'Itinerary not found',
            ], 404);
        }

        $validated = $request->validate([
            'items' => 'required|array',
            'items.*' => 'array',
            'items.*.destination_id' => 'required|exists:destinations,id',
            'items.*.day_number' => 'required|integer|min:1',
            'items.*.sequence_order' => 'required|integer|min:1',
            'items.*.ticket_variant_ids' => 'nullable|array',
            'items.*.ticket_variant_ids.*' => 'integer',
            'items.*.ticket_quantities' => 'nullable|array',
            'items.*.ticket_quantities.*' => 'integer|min:1|max:999',
        ]);

        // Ticket variants must belong to the destination they are selected for
        $ticketPairs = collect($validated['items'])->map(fn($item) => [
            'destination_id' => $item['destination_id'],
            'ticket_variant_ids' => $item['ticket_variant_ids'] ?? [],
        ])->all();

        if ($itineraryService->hasForeignTicketVariant($ticketPairs)) {
            throw ValidationException::withMessages([
                'items' => ['Varian tiket tidak sesuai dengan destinasinya.'],
            ]);
        }

        try {
            DB::transaction(function () use ($itinerary, $validated, $itineraryService) {
                // Ticket selections are replaced together with the items they belong to
                ItineraryItemDetail::whereIn(
                    'itinerary_item_id',
                    $itinerary->itineraryItems()->select('id')
                )->delete();

                // Delete all existing items
                $itinerary->itineraryItems()->delete();

                $ticketSelections = [];
                $ticketQuantities = [];

                // Pre-fetch all destinations to avoid N+1 query problem
                $allDestIds = collect($validated['items'])->pluck('destination_id')->unique()->toArray();
                $destinationsMap = empty($allDestIds)
                    ? collect()
                    : \App\Models\Destination::whereIn('id', $allDestIds)->get()->keyBy('id');

                // Re-create items from request
                $itemsByDay = collect($validated['items'])->groupBy('day_number');
                
                // ⚡ Bolt: Bulk insert to prevent N+1 queries from executing Model::create inside loops
                $itemsToInsert = [];
                foreach ($itemsByDay as $dayNumber => $dayItems) {
                    $prevDestination = null;
                    $sequence = 1;

                    foreach ($dayItems->sortBy('sequence_order') as $itemData) {
                        $destination = $destinationsMap->get($itemData['destination_id']);
                        if (!$destination) continue;

                        // Calculate distance from previous destination
                        $distFromPrev = 0;
                        $estTransportCost = 0;
                        $transportMode = null;

                        if ($prevDestination) {
                            $distFromPrev = DistanceHelper::calculateDistance(
                                $prevDestination->latitude,
                                $prevDestination->longitude,
                                $destination->latitude,
                                $destination->longitude
                            );
                            // One shared formula with the generator preview: tariff from the database, vehicle count by group size.
                            $leg = $this->transportLeg($distFromPrev, (int) $itinerary->total_pax_count, $itinerary->transportation_preference);
                            $estTransportCost = $leg['cost'];
                            $transportMode = $leg['mode'];
                        }

                        $itemsToInsert[] = [
                            'itinerary_id' => $itinerary->id,
                            'destination_id' => $itemData['destination_id'],
                            'day_number' => $dayNumber,
                            'sequence_order' => $sequence,
                            'dist_from_prev_km' => $distFromPrev,
                            'est_transport_cost' => $estTransportCost,
                            'transportation_mode' => $transportMode,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ];

                        if (!empty($itemData['ticket_variant_ids'])) {
                            $ticketSelections[$dayNumber . '-' . $sequence] = $itemData['ticket_variant_ids'];
                            $ticketQuantities[$dayNumber . '-' . $sequence] = $itemData['ticket_quantities'] ?? [];
                        }

                        $prevDestination = $destination;
                        $sequence++;
                    }
                }

                if (!empty($itemsToInsert)) {
                    ItineraryItem::insert($itemsToInsert);
                }

                $itineraryService->storeTicketSelections($itinerary, $ticketSelections, $ticketQuantities);
            });

            // Reload with items
            $itinerary->load(['itineraryItems.destination']);
            $budget = $itineraryService->calculateBudgetBreakdown($itinerary);

            return response()->json([
                'success' => true,
                'data' => [
                    'itinerary' => $itinerary,
                    'budget' => $budget,
                ],
                'message' => 'Items synced successfully',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to sync items: ' . $e->getMessage(),
            ], 500);
        }
    }

    // Put /api/itineraries/{id}/reorder
    public function reorder(Request $request, $id, ItineraryService $itineraryService)
    {
        $itinerary = Itinerary::where('user_id', $request->user()->id)->find($id);

        if (!$itinerary) {
            return response()->json(
                [
                    'data' => null,
                    'message' => 'Itinerary not found',
                    'status' => 404,
                ],
                404
            );
        }

        $validated = $request->validate([
            'items' => 'required|array',
            'items.*.id' => [
                'required',
                \Illuminate\Validation\Rule::exists('itinerary_items', 'id')->where('itinerary_id', $id)
            ],
            'items.*.day_number' => 'required|integer',
            'start_location' => 'nullable|array',
            'start_location.lat' => 'required_with:start_location|numeric',
            'start_location.lng' => 'required_with:start_location|numeric',
        ]);

        // Group items by day and recalculate
        $itemsByDay = collect($validated['items'])->groupBy('day_number');
        $startLocation = $validated['start_location'] ?? null;

        $updatedItems = collect();

        DB::transaction(function () use ($itemsByDay, $itinerary, $itineraryService, $startLocation, &$updatedItems) {
            foreach ($itemsByDay as $dayNumber => $dayItems) {
                // Extract item IDs in new order
                $newOrder = $dayItems->pluck('id')->toArray();

                // Update day_number for each item first
                // ⚡ Bolt: Bulk update to prevent N+1 queries from executing Model::update inside loops
                ItineraryItem::whereIn('id', $newOrder)->update([
                    'day_number' => $dayNumber,
                ]);

                // Use ItineraryService to recalculate distances and transport costs
                $recalculated = $itineraryService->recalculateAfterReorder(
                    $itinerary,
                    $newOrder,
                    $startLocation
                );

                $updatedItems = $updatedItems->merge($recalculated);
            }
        });

        // Reload itinerary with updated items and budget
        $itinerary->load(['itineraryItems.destination', 'itineraryItems.itineraryItemDetails']);
        $budgetBreakdown = $itineraryService->calculateBudgetBreakdown($itinerary);

        return response()->json(
            [
                'data' => [
                    'items' => $updatedItems,
                    'budget' => $budgetBreakdown,
                ],
                'message' => 'Itinerary items reordered and recalculated successfully',
                'status' => 200,
            ]
        );
    }

    /**
     * Generate itinerary based on preferences (AI-powered)
     * POST /api/itineraries/generate
     */
    public function generate(Request $request, ItineraryGeneratorService $generatorService)
    {
        $validated = $request->validate([
            'city_id' => 'required|exists:cities,id',
            'start_date' => 'required|date|after_or_equal:today',
            'end_date' => ['required', 'date', 'after_or_equal:start_date', $this->maxTripLength($request)],
            'total_pax_count' => 'required|integer|min:1|max:' . self::MAX_PAX,
            'transportation_preference' => 'required|in:MOTOR,CAR',
            'categories' => 'required|array|min:1',
            'categories.*' => 'exists:categories,id',
            'priority' => 'required|in:balanced,budget,popular,rating',
            'pace' => 'required|in:relaxed,normal,packed',
            'budget_per_day' => 'nullable|integer|min:0|max:100000000',
            'solo_mode' => 'boolean',
        ]);

        // Calculate total days
        $startDate = \Carbon\Carbon::parse($validated['start_date']);
        $endDate = \Carbon\Carbon::parse($validated['end_date']);
        $totalDays = $startDate->diffInDays($endDate) + 1;

        $preferences = [
            'city_id' => $validated['city_id'],
            'total_days' => $totalDays,
            'total_pax_count' => $validated['total_pax_count'],
            'transportation_preference' => $validated['transportation_preference'],
            'categories' => $validated['categories'],
            'priority' => $validated['priority'],
            'pace' => $validated['pace'],
            'budget_per_day' => $validated['budget_per_day'] ?? null,
            'solo_mode' => $validated['solo_mode'] ?? false,
        ];

        try {
            $result = $generatorService->generate($preferences);

            return response()->json([
                'success' => true,
                'data' => $result['data'],
                'message' => 'Itinerary generated successfully',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to generate itinerary: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Regenerate a specific day
     * POST /api/itineraries/regenerate-day
     */
    public function regenerateDay(Request $request, ItineraryGeneratorService $generatorService)
    {
        $validated = $request->validate([
            'city_id' => 'required|exists:cities,id',
            'day_number' => 'required|integer|min:1',
            'total_days' => 'required|integer|min:1|max:' . self::MAX_TRIP_DAYS,
            'total_pax_count' => 'required|integer|min:1|max:' . self::MAX_PAX,
            'transportation_preference' => 'required|in:MOTOR,CAR',
            'categories' => 'required|array|min:1',
            'priority' => 'required|in:balanced,budget,popular,rating',
            'pace' => 'required|in:relaxed,normal,packed',
            'exclude_ids' => 'array',
            'exclude_ids.*' => 'integer',
            'solo_mode' => 'boolean',
        ]);

        $preferences = [
            'city_id' => $validated['city_id'],
            'total_days' => $validated['total_days'],
            'total_pax_count' => $validated['total_pax_count'],
            'transportation_preference' => $validated['transportation_preference'],
            'categories' => $validated['categories'],
            'priority' => $validated['priority'],
            'pace' => $validated['pace'],
            'solo_mode' => $validated['solo_mode'] ?? false,
        ];

        try {
            $result = $generatorService->regenerateDay(
                $preferences,
                $validated['day_number'],
                $validated['exclude_ids'] ?? []
            );

            return response()->json([
                'success' => true,
                'data' => $result['data'],
                'message' => 'Day regenerated successfully',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to regenerate day: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Suggest replacement for a destination
     * POST /api/itineraries/suggest-replacement
     */
    public function suggestReplacement(Request $request, ItineraryGeneratorService $generatorService)
    {
        $validated = $request->validate([
            'city_id' => 'required|exists:cities,id',
            'exclude_id' => 'required|exists:destinations,id',
            'category_id' => 'nullable|exists:categories,id',
            'priority' => 'required|in:balanced,budget,popular,rating',
            'solo_mode' => 'boolean',
            'limit' => 'integer|min:1|max:10',
        ]);

        try {
            $suggestions = $generatorService->suggestReplacement(
                $validated['city_id'],
                $validated['exclude_id'],
                $validated['category_id'] ?? null,
                $validated['priority'],
                $validated['solo_mode'] ?? false,
                $validated['limit'] ?? 5
            );

            return response()->json([
                'success' => true,
                'data' => $suggestions,
                'message' => 'Replacement suggestions retrieved',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to get suggestions: ' . $e->getMessage(),
            ], 500);
        }
    }
}
