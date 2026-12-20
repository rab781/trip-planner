<?php

namespace Tests\Feature\Api;

use App\Models\City;
use App\Models\Itinerary;
use App\Models\ItineraryLodging;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LodgingTest extends TestCase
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
            'end_date' => '2026-12-14',
            'total_pax_count' => 2,
            'transportation_preference' => 'MOTOR',
        ]);
    }

    private function lodgingPayload(array $overrides = []): array
    {
        return array_merge([
            'name' => 'Hotel Dago',
            'check_in_date' => '2026-12-10',
            'check_out_date' => '2026-12-13',
            'cost_per_night' => 500000,
        ], $overrides);
    }

    public function test_owner_can_create_lodging_and_total_cost_is_nights_times_rate(): void
    {
        $user = User::factory()->create();
        $itinerary = $this->makeItinerary($user);

        $this->actingAs($user, 'sanctum')
            ->postJson("/api/itineraries/{$itinerary->id}/lodgings", $this->lodgingPayload())
            ->assertCreated()
            ->assertJsonPath('data.name', 'Hotel Dago');

        $lodging = ItineraryLodging::firstOrFail();
        $this->assertSame($itinerary->id, $lodging->itinerary_id);
        $this->assertEquals(1500000, (float) $lodging->total_cost);
    }

    public function test_created_lodging_is_counted_in_budget_lodging_cost(): void
    {
        $user = User::factory()->create();
        $itinerary = $this->makeItinerary($user);

        $response = $this->actingAs($user, 'sanctum')
            ->postJson("/api/itineraries/{$itinerary->id}/lodgings", $this->lodgingPayload())
            ->assertCreated();

        $this->assertEquals(1500000, $response->json('budget.lodging_cost'));
    }

    public function test_owner_can_update_lodging_and_total_cost_is_recalculated(): void
    {
        $user = User::factory()->create();
        $itinerary = $this->makeItinerary($user);
        $lodging = ItineraryLodging::create([
            'itinerary_id' => $itinerary->id,
            'name' => 'Hotel Dago',
            'check_in_date' => '2026-12-10',
            'check_out_date' => '2026-12-13',
            'cost_per_night' => 500000,
            'total_cost' => 1500000,
        ]);

        $this->actingAs($user, 'sanctum')
            ->putJson("/api/itineraries/{$itinerary->id}/lodgings/{$lodging->id}", $this->lodgingPayload([
                'check_out_date' => '2026-12-14',
                'cost_per_night' => 400000,
            ]))
            ->assertOk();

        $this->assertEquals(1600000, (float) $lodging->fresh()->total_cost);
    }

    public function test_owner_can_delete_lodging(): void
    {
        $user = User::factory()->create();
        $itinerary = $this->makeItinerary($user);
        $lodging = ItineraryLodging::create([
            'itinerary_id' => $itinerary->id,
            'name' => 'Hotel Dago',
            'check_in_date' => '2026-12-10',
            'check_out_date' => '2026-12-13',
            'cost_per_night' => 500000,
            'total_cost' => 1500000,
        ]);

        $this->actingAs($user, 'sanctum')
            ->deleteJson("/api/itineraries/{$itinerary->id}/lodgings/{$lodging->id}")
            ->assertOk()
            ->assertJsonPath("budget.lodging_cost", 0);

        $this->assertDatabaseMissing('itinerary_lodgings', ['id' => $lodging->id]);
    }

    public function test_other_user_cannot_create_update_or_delete_lodging(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();
        $itinerary = $this->makeItinerary($owner);
        $lodging = ItineraryLodging::create([
            'itinerary_id' => $itinerary->id,
            'name' => 'Hotel Dago',
            'check_in_date' => '2026-12-10',
            'check_out_date' => '2026-12-13',
            'cost_per_night' => 500000,
            'total_cost' => 1500000,
        ]);

        $this->actingAs($intruder, 'sanctum')
            ->postJson("/api/itineraries/{$itinerary->id}/lodgings", $this->lodgingPayload())
            ->assertNotFound();

        $this->actingAs($intruder, 'sanctum')
            ->putJson("/api/itineraries/{$itinerary->id}/lodgings/{$lodging->id}", $this->lodgingPayload(['name' => 'Diubah']))
            ->assertNotFound();

        $this->actingAs($intruder, 'sanctum')
            ->deleteJson("/api/itineraries/{$itinerary->id}/lodgings/{$lodging->id}")
            ->assertNotFound();

        $this->assertDatabaseHas('itinerary_lodgings', ['id' => $lodging->id, 'name' => 'Hotel Dago']);
        $this->assertSame(1, ItineraryLodging::count());
    }

    public function test_lodging_of_another_itinerary_is_not_reachable_through_this_itinerary(): void
    {
        $user = User::factory()->create();
        $itinerary = $this->makeItinerary($user);
        $otherItinerary = $this->makeItinerary($user);
        $lodging = ItineraryLodging::create([
            'itinerary_id' => $otherItinerary->id,
            'name' => 'Hotel Dago',
            'check_in_date' => '2026-12-10',
            'check_out_date' => '2026-12-13',
            'cost_per_night' => 500000,
            'total_cost' => 1500000,
        ]);

        $this->actingAs($user, 'sanctum')
            ->deleteJson("/api/itineraries/{$itinerary->id}/lodgings/{$lodging->id}")
            ->assertNotFound();

        $this->assertDatabaseHas('itinerary_lodgings', ['id' => $lodging->id]);
    }

    public function test_store_rejects_missing_name_and_checkout_not_after_checkin(): void
    {
        $user = User::factory()->create();
        $itinerary = $this->makeItinerary($user);

        $this->actingAs($user, 'sanctum')
            ->postJson("/api/itineraries/{$itinerary->id}/lodgings", $this->lodgingPayload([
                'name' => '',
                'check_out_date' => '2026-12-10',
            ]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'check_out_date']);

        $this->assertSame(0, ItineraryLodging::count());
    }

    public function test_store_rejects_negative_cost_per_night(): void
    {
        $user = User::factory()->create();
        $itinerary = $this->makeItinerary($user);

        $this->actingAs($user, 'sanctum')
            ->postJson("/api/itineraries/{$itinerary->id}/lodgings", $this->lodgingPayload(['cost_per_night' => -1]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['cost_per_night']);
    }

    public function test_update_rejects_checkout_before_checkin(): void
    {
        $user = User::factory()->create();
        $itinerary = $this->makeItinerary($user);
        $lodging = ItineraryLodging::create([
            'itinerary_id' => $itinerary->id,
            'name' => 'Hotel Dago',
            'check_in_date' => '2026-12-10',
            'check_out_date' => '2026-12-13',
            'cost_per_night' => 500000,
            'total_cost' => 1500000,
        ]);

        $this->actingAs($user, 'sanctum')
            ->putJson("/api/itineraries/{$itinerary->id}/lodgings/{$lodging->id}", $this->lodgingPayload([
                'check_in_date' => '2026-12-12',
                'check_out_date' => '2026-12-11',
            ]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['check_out_date']);

        $this->assertEquals(1500000, (float) $lodging->fresh()->total_cost);
    }

    public function test_guest_cannot_access_lodgings(): void
    {
        $user = User::factory()->create();
        $itinerary = $this->makeItinerary($user);

        $this->postJson("/api/itineraries/{$itinerary->id}/lodgings", $this->lodgingPayload())
            ->assertUnauthorized();
    }

    public function test_lodging_outside_the_trip_dates_is_rejected(): void
    {
        $user = User::factory()->create();
        $itinerary = $this->makeItinerary($user); // 10 - 14 December

        $this->actingAs($user, 'sanctum')
            ->postJson("/api/itineraries/{$itinerary->id}/lodgings", $this->lodgingPayload([
                'check_in_date' => '2026-12-09',
                'check_out_date' => '2026-12-16',
            ]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['check_in_date', 'check_out_date']);

        $this->assertSame(0, ItineraryLodging::count());
    }

    public function test_check_out_on_the_day_after_the_trip_is_allowed(): void
    {
        $user = User::factory()->create();
        $itinerary = $this->makeItinerary($user);

        $this->actingAs($user, 'sanctum')
            ->postJson("/api/itineraries/{$itinerary->id}/lodgings", $this->lodgingPayload([
                'check_in_date' => '2026-12-14',
                'check_out_date' => '2026-12-15',
            ]))
            ->assertCreated();
    }
}
