<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Itinerary;
use App\Models\ItineraryLodging;
use App\Services\ItineraryService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

/**
 * Lodgings (penginapan) of one itinerary.
 * Only the itinerary's owner can see or change them; others get 404.
 */
class LodgingController extends Controller
{
    // GET /api/itineraries/{id}/lodgings
    public function index(Request $request, $id)
    {
        $itinerary = $this->ownedItinerary($request, $id);

        if (!$itinerary) {
            return $this->itineraryNotFound();
        }

        return response()->json([
            'data' => $itinerary->itineraryLodgings()->orderBy('check_in_date')->get(),
            'message' => 'Lodgings retrieved successfully',
            'status' => 200,
        ]);
    }

    // POST /api/itineraries/{id}/lodgings
    public function store(Request $request, $id, ItineraryService $itineraryService)
    {
        $itinerary = $this->ownedItinerary($request, $id);

        if (!$itinerary) {
            return $this->itineraryNotFound();
        }

        $validated = $this->validateLodging($request, $itinerary, null);

        $lodging = ItineraryLodging::create(array_merge($validated, [
            'itinerary_id' => $itinerary->id,
            'total_cost' => $this->totalCost($validated),
        ]));

        return response()->json([
            'data' => $lodging,
            'budget' => $this->budget($itinerary, $itineraryService),
            'message' => 'Lodging created successfully',
            'status' => 201,
        ], 201);
    }

    // PUT /api/itineraries/{id}/lodgings/{lodgingId}
    public function update(Request $request, $id, $lodgingId, ItineraryService $itineraryService)
    {
        $itinerary = $this->ownedItinerary($request, $id);

        if (!$itinerary) {
            return $this->itineraryNotFound();
        }

        $lodging = $this->findLodging($itinerary, $lodgingId);

        if (!$lodging) {
            return $this->lodgingNotFound();
        }

        $validated = $this->validateLodging($request, $itinerary, $lodging);

        $lodging->update(array_merge($validated, [
            'total_cost' => $this->totalCost(array_merge($lodging->only(['check_in_date', 'check_out_date', 'cost_per_night']), $validated)),
        ]));

        return response()->json([
            'data' => $lodging->fresh(),
            'budget' => $this->budget($itinerary, $itineraryService),
            'message' => 'Lodging updated successfully',
            'status' => 200,
        ]);
    }

    // DELETE /api/itineraries/{id}/lodgings/{lodgingId}
    public function destroy(Request $request, $id, $lodgingId, ItineraryService $itineraryService)
    {
        $itinerary = $this->ownedItinerary($request, $id);

        if (!$itinerary) {
            return $this->itineraryNotFound();
        }

        $lodging = $this->findLodging($itinerary, $lodgingId);

        if (!$lodging) {
            return $this->lodgingNotFound();
        }

        $lodging->delete();

        return response()->json([
            'data' => null,
            'budget' => $this->budget($itinerary, $itineraryService),
            'message' => 'Lodging deleted successfully',
            'status' => 200,
        ]);
    }

    private function ownedItinerary(Request $request, $id): ?Itinerary
    {
        return Itinerary::where('user_id', $request->user()->id)->find($id);
    }

    private function findLodging(Itinerary $itinerary, $lodgingId): ?ItineraryLodging
    {
        return ItineraryLodging::where('itinerary_id', $itinerary->id)->find($lodgingId);
    }

    /**
     * Validate the request. On update every field is optional, and the
     * check-in/check-out order is checked against the stored values.
     * New dates must fall within the trip; checking out the morning after
     * the last day is allowed.
     */
    private function validateLodging(Request $request, Itinerary $itinerary, ?ItineraryLodging $existing): array
    {
        $required = $existing ? 'sometimes|required' : 'required';

        $validated = $request->validate([
            'name' => "$required|string|max:255",
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'check_in_date' => "$required|date",
            'check_out_date' => "$required|date" . ($existing ? '' : '|after:check_in_date'),
            'cost_per_night' => "$required|numeric|min:0",
        ]);

        // Dates only: the night count is the difference between the two days
        $checkIn = Carbon::parse($validated['check_in_date'] ?? $existing?->check_in_date)->startOfDay();
        $checkOut = Carbon::parse($validated['check_out_date'] ?? $existing?->check_out_date)->startOfDay();

        if (!$checkOut->greaterThan($checkIn)) {
            throw ValidationException::withMessages([
                'check_out_date' => ['Tanggal check-out harus setelah tanggal check-in.'],
            ]);
        }

        // Only dates sent in this request, so other fields of an old lodging stay editable
        $errors = [];

        if (isset($validated['check_in_date']) && $checkIn->lessThan($itinerary->start_date->copy()->startOfDay())) {
            $errors['check_in_date'] = ['Check-in tidak boleh sebelum tanggal mulai perjalanan.'];
        }

        if (isset($validated['check_out_date']) && $checkOut->greaterThan($itinerary->end_date->copy()->addDay()->startOfDay())) {
            $errors['check_out_date'] = ['Check-out paling lambat sehari setelah perjalanan selesai.'];
        }

        if ($errors) {
            throw ValidationException::withMessages($errors);
        }

        return $validated;
    }

    /**
     * cost_per_night x number of nights (check-out minus check-in).
     */
    private function totalCost(array $lodging): float
    {
        $nights = Carbon::parse($lodging['check_in_date'])
            ->startOfDay()
            ->diffInDays(Carbon::parse($lodging['check_out_date'])->startOfDay());

        return round((float) $lodging['cost_per_night'] * $nights, 2);
    }

    private function budget(Itinerary $itinerary, ItineraryService $itineraryService): array
    {
        // Reload so the budget sees the lodging that was just saved or deleted
        $itinerary->load(['itineraryItems.itineraryItemDetails', 'itineraryLodgings']);

        return $itineraryService->calculateBudgetBreakdown($itinerary);
    }

    private function itineraryNotFound()
    {
        return response()->json([
            'data' => null,
            'message' => 'Itinerary not found',
            'status' => 404,
        ], 404);
    }

    private function lodgingNotFound()
    {
        return response()->json([
            'data' => null,
            'message' => 'Lodging not found',
            'status' => 404,
        ], 404);
    }
}
