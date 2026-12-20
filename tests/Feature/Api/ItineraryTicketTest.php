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

class ItineraryTicketTest extends TestCase
{
    use RefreshDatabase;

    private City $city;
    private Zone $zone;
    private Category $category;

    protected function setUp(): void
    {
        parent::setUp();

        $this->city = City::create(['name' => 'Bandung']);
        $this->zone = Zone::create(['name' => 'Zona Utara', 'city_id' => $this->city->id]);
        $this->category = Category::create(['name' => 'Wisata Alam']);
    }

    private function makeDestination(string $name, int $sequence): Destination
    {
        return Destination::create([
            'zone_id' => $this->zone->id,
            'category_id' => $this->category->id,
            'name' => $name,
            'latitude' => -6.9 - ($sequence * 0.01),
            'longitude' => 107.6 + ($sequence * 0.01),
        ]);
    }

    private function makeVariant(Destination $destination, string $name, int $price): TicketVariant
    {
        return TicketVariant::create([
            'destination_id' => $destination->id,
            'name' => $name,
            'price' => $price,
            'is_mandatory' => false,
        ]);
    }

    private function makeItinerary(User $user, int $pax = 2): Itinerary
    {
        return Itinerary::create([
            'user_id' => $user->id,
            'city_id' => $this->city->id,
            'title' => 'Liburan Bandung',
            'start_date' => '2026-12-10',
            'end_date' => '2026-12-11',
            'total_pax_count' => $pax,
            'transportation_preference' => 'MOTOR',
        ]);
    }

    private function storePayload(Destination $destination, array $ticketVariantIds): array
    {
        return [
            'city_id' => $this->city->id,
            'title' => 'Liburan Bandung',
            'start_date' => '2026-12-10',
            'end_date' => '2026-12-11',
            'total_pax_count' => 2,
            'transportation_preference' => 'MOTOR',
            'days' => [
                [
                    'day' => 1,
                    'destinations' => [
                        [
                            'id' => $destination->id,
                            'ticket_variant_ids' => $ticketVariantIds,
                        ],
                    ],
                ],
            ],
        ];
    }

    public function test_saving_itinerary_stores_ticket_selection_with_sub_total(): void
    {
        $user = User::factory()->create();
        $destination = $this->makeDestination('Kawah Putih', 1);
        $variant = $this->makeVariant($destination, 'Weekday - Lokal', 30000);

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/itineraries', $this->storePayload($destination, [$variant->id]))
            ->assertCreated();

        $this->assertDatabaseHas('itinerary_item_details', [
            'ticket_variant_id' => $variant->id,
            'quantity' => 2,
        ]);

        $detail = ItineraryItemDetail::firstOrFail();
        $this->assertEquals(60000, (float) $detail->sub_total);
    }

    public function test_budget_reflects_saved_ticket_selection(): void
    {
        $user = User::factory()->create();
        $itinerary = $this->makeItinerary($user);
        $destination = $this->makeDestination('Kawah Putih', 1);
        $variant = $this->makeVariant($destination, 'Weekday - Lokal', 30000);

        $response = $this->actingAs($user, 'sanctum')
            ->putJson("/api/itineraries/{$itinerary->id}/sync-items", [
                'items' => [
                    [
                        'destination_id' => $destination->id,
                        'day_number' => 1,
                        'sequence_order' => 1,
                        'ticket_variant_ids' => [$variant->id],
                    ],
                ],
            ])
            ->assertOk();

        $this->assertEquals(60000, $response->json('data.budget.ticket_cost'));
    }

    public function test_resaving_items_keeps_ticket_selection_when_it_is_sent_again(): void
    {
        $user = User::factory()->create();
        $itinerary = $this->makeItinerary($user);
        $destination = $this->makeDestination('Kawah Putih', 1);
        $variant = $this->makeVariant($destination, 'Weekday - Lokal', 30000);

        $payload = [
            'items' => [
                [
                    'destination_id' => $destination->id,
                    'day_number' => 1,
                    'sequence_order' => 1,
                    'ticket_variant_ids' => [$variant->id],
                ],
            ],
        ];

        $this->actingAs($user, 'sanctum')->putJson("/api/itineraries/{$itinerary->id}/sync-items", $payload)->assertOk();
        $this->actingAs($user, 'sanctum')->putJson("/api/itineraries/{$itinerary->id}/sync-items", $payload)->assertOk();

        $this->assertSame(1, ItineraryItemDetail::count());
        $this->assertSame(1, ItineraryItem::where('itinerary_id', $itinerary->id)->count());
    }

    public function test_other_user_cannot_save_ticket_selection_to_itinerary(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();
        $itinerary = $this->makeItinerary($owner);
        $destination = $this->makeDestination('Kawah Putih', 1);
        $variant = $this->makeVariant($destination, 'Weekday - Lokal', 30000);

        $this->actingAs($intruder, 'sanctum')
            ->putJson("/api/itineraries/{$itinerary->id}/sync-items", [
                'items' => [
                    [
                        'destination_id' => $destination->id,
                        'day_number' => 1,
                        'sequence_order' => 1,
                        'ticket_variant_ids' => [$variant->id],
                    ],
                ],
            ])
            ->assertNotFound();

        $this->assertSame(0, ItineraryItemDetail::count());
    }

    public function test_ticket_variant_of_another_destination_is_rejected(): void
    {
        $user = User::factory()->create();
        $itinerary = $this->makeItinerary($user);
        $destination = $this->makeDestination('Kawah Putih', 1);
        $otherDestination = $this->makeDestination('Tangkuban Perahu', 2);
        $foreignVariant = $this->makeVariant($otherDestination, 'Weekday - Lokal', 30000);

        $this->actingAs($user, 'sanctum')
            ->putJson("/api/itineraries/{$itinerary->id}/sync-items", [
                'items' => [
                    [
                        'destination_id' => $destination->id,
                        'day_number' => 1,
                        'sequence_order' => 1,
                        'ticket_variant_ids' => [$foreignVariant->id],
                    ],
                ],
            ])
            ->assertStatus(422);

        $this->assertSame(0, ItineraryItemDetail::count());
    }

    public function test_each_ticket_can_have_its_own_quantity(): void
    {
        $user = User::factory()->create();
        $itinerary = $this->makeItinerary($user, 4);
        $destination = $this->makeDestination('Trans Studio', 1);
        $adult = $this->makeVariant($destination, 'Dewasa', 200000);
        $child = $this->makeVariant($destination, 'Anak', 150000);

        $response = $this->actingAs($user, 'sanctum')
            ->putJson("/api/itineraries/{$itinerary->id}/sync-items", [
                'items' => [
                    [
                        'destination_id' => $destination->id,
                        'day_number' => 1,
                        'sequence_order' => 1,
                        'ticket_variant_ids' => [$adult->id, $child->id],
                        'ticket_quantities' => [$adult->id => 3, $child->id => 1],
                    ],
                ],
            ])
            ->assertOk();

        $this->assertDatabaseHas('itinerary_item_details', ['ticket_variant_id' => $adult->id, 'quantity' => 3]);
        $this->assertDatabaseHas('itinerary_item_details', ['ticket_variant_id' => $child->id, 'quantity' => 1]);
        $this->assertEquals(750000, $response->json('data.budget.ticket_cost'));
    }

    public function test_new_itinerary_stores_ticket_quantity(): void
    {
        $user = User::factory()->create();
        $destination = $this->makeDestination('Kawah Putih', 1);
        $parking = $this->makeVariant($destination, 'Parkir Mobil', 10000);

        $payload = $this->storePayload($destination, [$parking->id]);
        $payload['days'][0]['destinations'][0]['ticket_quantities'] = [$parking->id => 1];

        $this->actingAs($user, 'sanctum')->postJson('/api/itineraries', $payload)->assertCreated();

        $this->assertDatabaseHas('itinerary_item_details', ['ticket_variant_id' => $parking->id, 'quantity' => 1]);
        $this->assertEquals(10000, (float) ItineraryItemDetail::firstOrFail()->sub_total);
    }

    public function test_zero_ticket_quantity_is_rejected(): void
    {
        $user = User::factory()->create();
        $destination = $this->makeDestination('Kawah Putih', 1);
        $variant = $this->makeVariant($destination, 'Weekday - Lokal', 30000);

        $payload = $this->storePayload($destination, [$variant->id]);
        $payload['days'][0]['destinations'][0]['ticket_quantities'] = [$variant->id => 0];

        $this->actingAs($user, 'sanctum')->postJson('/api/itineraries', $payload)->assertStatus(422);

        $this->assertSame(0, ItineraryItemDetail::count());
    }
}
