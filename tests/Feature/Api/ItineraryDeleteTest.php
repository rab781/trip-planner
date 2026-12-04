<?php

namespace Tests\Feature\Api;

use App\Models\Category;
use App\Models\City;
use App\Models\Destination;
use App\Models\Itinerary;
use App\Models\ItineraryItem;
use App\Models\ItineraryItemDetail;
use App\Models\TicketVariant;
use App\Models\User;
use App\Models\Zone;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ItineraryDeleteTest extends TestCase
{
    use RefreshDatabase;

    private function makeItineraryWithItems(User $user): Itinerary
    {
        $city = City::create(['name' => 'Bandung']);
        $zone = Zone::create(['name' => 'Zona Utara', 'city_id' => $city->id]);
        $category = Category::create(['name' => 'Wisata Alam']);

        $itinerary = Itinerary::create([
            'user_id' => $user->id,
            'city_id' => $city->id,
            'title' => 'Liburan Bandung',
            'start_date' => '2026-12-10',
            'end_date' => '2026-12-11',
            'total_pax_count' => 2,
            'transportation_preference' => 'MOBIL',
        ]);

        foreach (['Kawah Putih', 'Tangkuban Perahu'] as $sequence => $name) {
            $destination = Destination::create([
                'zone_id' => $zone->id,
                'category_id' => $category->id,
                'name' => $name,
                'latitude' => -6.9 - ($sequence * 0.01),
                'longitude' => 107.6 + ($sequence * 0.01),
            ]);

            $item = ItineraryItem::create([
                'itinerary_id' => $itinerary->id,
                'destination_id' => $destination->id,
                'day_number' => 1,
                'sequence_order' => $sequence + 1,
            ]);

            $variant = TicketVariant::create([
                'name' => 'Weekday - Lokal',
                'price' => 30000,
                'destination_id' => $destination->id,
            ]);

            ItineraryItemDetail::create([
                'itinerary_item_id' => $item->id,
                'ticket_variant_id' => $variant->id,
                'quantity' => 1,
                'sub_total' => 30000,
            ]);
        }

        return $itinerary;
    }

    public function test_owner_can_delete_itinerary(): void
    {
        $user = User::factory()->create();
        $itinerary = $this->makeItineraryWithItems($user);

        $this->actingAs($user, 'sanctum')
            ->deleteJson("/api/itineraries/{$itinerary->id}")
            ->assertOk()
            ->assertJsonPath('status', 200);

        $this->assertDatabaseMissing('itineraries', ['id' => $itinerary->id]);
    }

    public function test_deleting_itinerary_cascades_to_items_and_details(): void
    {
        $user = User::factory()->create();
        $itinerary = $this->makeItineraryWithItems($user);

        $this->assertSame(2, ItineraryItem::where('itinerary_id', $itinerary->id)->count());
        $this->assertSame(2, ItineraryItemDetail::count());

        $this->actingAs($user, 'sanctum')
            ->deleteJson("/api/itineraries/{$itinerary->id}")
            ->assertOk();

        $this->assertSame(0, ItineraryItem::where('itinerary_id', $itinerary->id)->count());
        $this->assertSame(0, ItineraryItemDetail::count());
        // Destinations are shared reference data and must survive
        $this->assertSame(2, Destination::count());
    }

    public function test_other_user_cannot_delete_itinerary(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();
        $itinerary = $this->makeItineraryWithItems($owner);

        $this->actingAs($intruder, 'sanctum')
            ->deleteJson("/api/itineraries/{$itinerary->id}")
            ->assertNotFound();

        $this->assertDatabaseHas('itineraries', ['id' => $itinerary->id]);
        $this->assertSame(2, ItineraryItem::where('itinerary_id', $itinerary->id)->count());
    }

    public function test_missing_itinerary_returns_404(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'sanctum')
            ->deleteJson('/api/itineraries/999999')
            ->assertNotFound();
    }
}
