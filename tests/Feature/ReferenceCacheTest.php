<?php

namespace Tests\Feature;

use App\Http\Controllers\ItineraryController;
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
use Illuminate\Support\Facades\Cache;
use Tests\TestCase;

class ReferenceCacheTest extends TestCase
{
    use RefreshDatabase;

    private function primeReferenceCache(): void
    {
        Cache::put(ItineraryController::REFERENCE_CACHE_KEY, ['stale'], 900);
        $this->assertTrue(Cache::has(ItineraryController::REFERENCE_CACHE_KEY));
    }

    public function test_city_save_and_delete_clear_reference_cache(): void
    {
        $city = City::create(['name' => 'Bali']);

        $this->primeReferenceCache();
        $city->update(['name' => 'Bali Selatan']);
        $this->assertFalse(Cache::has(ItineraryController::REFERENCE_CACHE_KEY));

        $this->primeReferenceCache();
        $city->delete();
        $this->assertFalse(Cache::has(ItineraryController::REFERENCE_CACHE_KEY));
    }

    public function test_zone_save_and_delete_clear_reference_cache(): void
    {
        $city = City::create(['name' => 'Bali']);

        $this->primeReferenceCache();
        $zone = Zone::create(['name' => 'Zona Selatan', 'city_id' => $city->id]);
        $this->assertFalse(Cache::has(ItineraryController::REFERENCE_CACHE_KEY));

        $this->primeReferenceCache();
        $zone->delete();
        $this->assertFalse(Cache::has(ItineraryController::REFERENCE_CACHE_KEY));
    }

    public function test_category_save_and_delete_clear_reference_cache(): void
    {
        $this->primeReferenceCache();
        $category = Category::create(['name' => 'Wisata Alam']);
        $this->assertFalse(Cache::has(ItineraryController::REFERENCE_CACHE_KEY));

        $this->primeReferenceCache();
        $category->update(['name' => 'Wisata Budaya']);
        $this->assertFalse(Cache::has(ItineraryController::REFERENCE_CACHE_KEY));

        $this->primeReferenceCache();
        $category->delete();
        $this->assertFalse(Cache::has(ItineraryController::REFERENCE_CACHE_KEY));
    }

    public function test_destination_save_and_delete_clear_reference_cache(): void
    {
        $city = City::create(['name' => 'Bali']);
        $zone = Zone::create(['name' => 'Zona Selatan', 'city_id' => $city->id]);
        $category = Category::create(['name' => 'Wisata Alam']);

        $this->primeReferenceCache();
        $destination = Destination::create([
            'zone_id' => $zone->id,
            'category_id' => $category->id,
            'name' => 'Pantai Kuta',
        ]);
        $this->assertFalse(Cache::has(ItineraryController::REFERENCE_CACHE_KEY));

        $this->primeReferenceCache();
        $destination->update(['name' => 'Pantai Kuta Baru']);
        $this->assertFalse(Cache::has(ItineraryController::REFERENCE_CACHE_KEY));

        $this->primeReferenceCache();
        $destination->delete();
        $this->assertFalse(Cache::has(ItineraryController::REFERENCE_CACHE_KEY));
    }

    public function test_ticket_variant_save_and_delete_clear_reference_cache(): void
    {
        $city = City::create(['name' => 'Bali']);
        $zone = Zone::create(['name' => 'Zona Selatan', 'city_id' => $city->id]);
        $category = Category::create(['name' => 'Wisata Alam']);
        $destination = Destination::create([
            'zone_id' => $zone->id,
            'category_id' => $category->id,
            'name' => 'Pantai Kuta',
        ]);

        $this->primeReferenceCache();
        $variant = TicketVariant::create([
            'name' => 'Weekday - Lokal',
            'price' => 30000,
            'destination_id' => $destination->id,
        ]);
        $this->assertFalse(Cache::has(ItineraryController::REFERENCE_CACHE_KEY));

        $this->primeReferenceCache();
        $variant->update(['price' => 35000]);
        $this->assertFalse(Cache::has(ItineraryController::REFERENCE_CACHE_KEY));

        $this->primeReferenceCache();
        $variant->delete();
        $this->assertFalse(Cache::has(ItineraryController::REFERENCE_CACHE_KEY));
    }

    public function test_itinerary_stays_open_when_its_destination_is_deleted(): void
    {
        $user = User::factory()->create();
        $city = City::create(['name' => 'Bali']);
        $zone = Zone::create(['name' => 'Zona Selatan', 'city_id' => $city->id]);
        $category = Category::create(['name' => 'Wisata Alam']);
        $destination = Destination::create([
            'zone_id' => $zone->id,
            'category_id' => $category->id,
            'name' => 'Pantai Kuta',
        ]);
        $variant = TicketVariant::create([
            'name' => 'Weekday - Lokal',
            'price' => 30000,
            'destination_id' => $destination->id,
        ]);

        $itinerary = Itinerary::create([
            'user_id' => $user->id,
            'city_id' => $city->id,
            'title' => 'Liburan Bali',
            'start_date' => '2026-12-10',
            'end_date' => '2026-12-12',
            'total_pax_count' => 2,
            'transportation_preference' => 'CAR',
        ]);
        $item = ItineraryItem::create([
            'itinerary_id' => $itinerary->id,
            'destination_id' => $destination->id,
            'day_number' => 1,
            'sequence_order' => 1,
        ]);
        ItineraryItemDetail::create([
            'itinerary_item_id' => $item->id,
            'ticket_variant_id' => $variant->id,
            'quantity' => 1,
            'sub_total' => 30000,
        ]);

        $destination->delete();

        // Items and their ticket details are removed by the cascade, the itinerary is not.
        $this->assertDatabaseCount('itinerary_items', 0);
        $this->assertDatabaseCount('itinerary_item_details', 0);

        $this->actingAs($user, 'sanctum')
            ->getJson("/api/itineraries/{$itinerary->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $itinerary->id)
            ->assertJsonCount(0, 'data.itinerary_items');
    }
}
