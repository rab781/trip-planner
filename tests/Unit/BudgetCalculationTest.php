<?php

namespace Tests\Unit;

use App\Models\Category;
use App\Models\City;
use App\Models\Destination;
use App\Models\Itinerary;
use App\Models\ItineraryItem;
use App\Models\ItineraryItemDetail;
use App\Models\ItineraryLodging;
use App\Models\TicketVariant;
use App\Models\User;
use App\Models\Zone;
use App\Services\ItineraryService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BudgetCalculationTest extends TestCase
{
    use RefreshDatabase;

    private function makeItinerary(int $paxCount, string $startDate, string $endDate): Itinerary
    {
        $user = User::factory()->create();
        $city = City::factory()->create();

        return Itinerary::create([
            'user_id' => $user->id,
            'city_id' => $city->id,
            'title' => 'Trip',
            'start_date' => $startDate,
            'end_date' => $endDate,
            'total_pax_count' => $paxCount,
            'transportation_preference' => 'CAR',
        ]);
    }

    private function addItem(Itinerary $itinerary, float $transportCost = 0): ItineraryItem
    {
        $city = $itinerary->city;
        $zone = Zone::create(['name' => 'Zona', 'city_id' => $city->id]);
        $category = Category::create(['name' => 'Wisata Alam']);
        $destination = Destination::create([
            'zone_id' => $zone->id,
            'category_id' => $category->id,
            'name' => 'Pantai Kuta',
        ]);

        return ItineraryItem::create([
            'itinerary_id' => $itinerary->id,
            'destination_id' => $destination->id,
            'day_number' => 1,
            'sequence_order' => 1,
            'est_transport_cost' => $transportCost,
        ]);
    }

    public function test_ticket_cost_is_the_sum_of_item_detail_sub_totals(): void
    {
        $itinerary = $this->makeItinerary(2, '2026-12-10', '2026-12-10');
        $item = $this->addItem($itinerary);

        $variant = TicketVariant::create([
            'name' => 'Weekday - Lokal',
            'price' => 15000,
            'destination_id' => $item->destination_id,
        ]);

        ItineraryItemDetail::create([
            'itinerary_item_id' => $item->id,
            'ticket_variant_id' => $variant->id,
            'quantity' => 2,
            'sub_total' => 30000,
        ]);

        $budget = app(ItineraryService::class)->calculateBudgetBreakdown($itinerary->fresh());

        // 1 day, 2 pax: food = 50000 * 2 * 1 = 100000, no transport, no lodging.
        $this->assertEquals(30000, $budget['ticket_cost']);
        $this->assertEquals(0, $budget['lodging_cost']);
        $this->assertEquals(100000, $budget['estimated_food_cost']);
        $this->assertEquals(130000, $budget['total_budget']);
    }

    public function test_total_budget_adds_transport_tickets_lodging_and_food(): void
    {
        $itinerary = $this->makeItinerary(2, '2026-12-10', '2026-12-11');
        $item = $this->addItem($itinerary, 15000);

        $variant = TicketVariant::create([
            'name' => 'Weekday - Lokal',
            'price' => 15000,
            'destination_id' => $item->destination_id,
        ]);
        ItineraryItemDetail::create([
            'itinerary_item_id' => $item->id,
            'ticket_variant_id' => $variant->id,
            'quantity' => 2,
            'sub_total' => 30000,
        ]);

        ItineraryLodging::create([
            'itinerary_id' => $itinerary->id,
            'name' => 'Villa',
            'check_in_date' => '2026-12-10',
            'check_out_date' => '2026-12-11',
            'cost_per_night' => 200000,
            'total_cost' => 200000,
        ]);

        $budget = app(ItineraryService::class)->calculateBudgetBreakdown($itinerary->fresh());

        // 2 days, 2 pax: food = 50000 * 2 * 2 = 200000.
        $this->assertEquals(15000, $budget['transport_cost']);
        $this->assertEquals(30000, $budget['ticket_cost']);
        $this->assertEquals(200000, $budget['lodging_cost']);
        $this->assertEquals(200000, $budget['estimated_food_cost']);
        $this->assertEquals(445000, $budget['total_budget']);
        $this->assertEquals(230000, $budget['breakdown']['fixed_costs']);
        $this->assertEquals(215000, $budget['breakdown']['variable_costs']);
    }

    public function test_food_cost_is_per_person_per_day(): void
    {
        $itinerary = $this->makeItinerary(3, '2026-12-10', '2026-12-13');

        $budget = app(ItineraryService::class)->calculateBudgetBreakdown($itinerary->fresh());

        // 4 days, 3 pax at Rp 50,000 per person per day.
        $this->assertEquals(4, $itinerary->fresh()->total_days);
        $this->assertEquals(600000, $budget['estimated_food_cost']);
        $this->assertEquals(600000, $budget['total_budget']);
    }
}
