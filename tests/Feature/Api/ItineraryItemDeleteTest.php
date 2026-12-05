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

class ItineraryItemDeleteTest extends TestCase
{
    use RefreshDatabase;

    private function makeItinerary(User $user): Itinerary
    {
        $city = City::create(['name' => 'Bandung']);

        return Itinerary::create([
            'user_id' => $user->id,
            'city_id' => $city->id,
            'title' => 'Liburan Bandung',
            'start_date' => '2026-12-10',
            'end_date' => '2026-12-12',
            'total_pax_count' => 2,
            'transportation_preference' => 'MOBIL',
        ]);
    }

    private function makeItem(Itinerary $itinerary, string $name, int $day, int $sequence): ItineraryItem
    {
        $zone = Zone::create(['name' => "Zona {$name}", 'city_id' => $itinerary->city_id]);
        $category = Category::create(['name' => "Kategori {$name}"]);

        $destination = Destination::create([
            'zone_id' => $zone->id,
            'category_id' => $category->id,
            'name' => $name,
            'latitude' => -6.9 + ($sequence * 0.01),
            'longitude' => 107.6 + ($sequence * 0.01),
        ]);

        return ItineraryItem::create([
            'itinerary_id' => $itinerary->id,
            'destination_id' => $destination->id,
            'day_number' => $day,
            'sequence_order' => $sequence,
        ]);
    }

    private function addDetail(ItineraryItem $item, int $price): ItineraryItemDetail
    {
        $variant = TicketVariant::create([
            'name' => 'Weekday - Lokal',
            'price' => $price,
            'destination_id' => $item->destination_id,
        ]);

        return ItineraryItemDetail::create([
            'itinerary_item_id' => $item->id,
            'ticket_variant_id' => $variant->id,
            'quantity' => 2,
            'sub_total' => $price * 2,
        ]);
    }

    public function test_owner_can_delete_item_and_its_row_is_removed(): void
    {
        $user = User::factory()->create();
        $itinerary = $this->makeItinerary($user);
        $item = $this->makeItem($itinerary, 'Kawah Putih', 1, 1);

        $response = $this->actingAs($user, 'sanctum')
            ->deleteJson("/api/itinerary-items/{$item->id}");

        $response->assertOk()
            ->assertJsonPath('status', 200)
            ->assertJsonPath('message', 'Itinerary item deleted successfully');

        $this->assertDatabaseMissing('itinerary_items', ['id' => $item->id]);
    }

    public function test_deleting_item_removes_its_item_details(): void
    {
        $user = User::factory()->create();
        $itinerary = $this->makeItinerary($user);
        $item = $this->makeItem($itinerary, 'Kawah Putih', 1, 1);
        $detail = $this->addDetail($item, 30000);

        $this->actingAs($user, 'sanctum')
            ->deleteJson("/api/itinerary-items/{$item->id}")
            ->assertOk();

        $this->assertDatabaseMissing('itinerary_item_details', ['id' => $detail->id]);
    }

    public function test_remaining_items_on_the_day_are_resequenced(): void
    {
        $user = User::factory()->create();
        $itinerary = $this->makeItinerary($user);
        $first = $this->makeItem($itinerary, 'Tangkuban Perahu', 1, 1);
        $middle = $this->makeItem($itinerary, 'Kawah Putih', 1, 2);
        $last = $this->makeItem($itinerary, 'Dago Pakar', 1, 3);

        $this->actingAs($user, 'sanctum')
            ->deleteJson("/api/itinerary-items/{$middle->id}")
            ->assertOk();

        $this->assertSame(1, $first->fresh()->sequence_order);
        $this->assertSame(2, $last->fresh()->sequence_order);
    }

    public function test_user_cannot_delete_another_users_item(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();
        $itinerary = $this->makeItinerary($owner);
        $item = $this->makeItem($itinerary, 'Kawah Putih', 1, 1);

        $this->actingAs($intruder, 'sanctum')
            ->deleteJson("/api/itinerary-items/{$item->id}")
            ->assertNotFound();

        $this->assertDatabaseHas('itinerary_items', ['id' => $item->id]);
    }

    public function test_missing_item_returns_404(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'sanctum')
            ->deleteJson('/api/itinerary-items/999999')
            ->assertNotFound()
            ->assertJsonPath('status', 404);
    }

    public function test_guest_cannot_delete_item(): void
    {
        $user = User::factory()->create();
        $itinerary = $this->makeItinerary($user);
        $item = $this->makeItem($itinerary, 'Kawah Putih', 1, 1);

        $this->deleteJson("/api/itinerary-items/{$item->id}")
            ->assertUnauthorized();

        $this->assertDatabaseHas('itinerary_items', ['id' => $item->id]);
    }
}
