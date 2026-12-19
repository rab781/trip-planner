<?php

namespace Tests\Feature\Api;

use App\Models\City;
use App\Models\Itinerary;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ItineraryUpdateTest extends TestCase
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
            'end_date' => '2026-12-11',
            'total_pax_count' => 2,
            'transportation_preference' => 'CAR',
        ]);
    }

    public function test_owner_can_update_basic_info(): void
    {
        $user = User::factory()->create();
        $itinerary = $this->makeItinerary($user);
        $this->actingAs($user, 'sanctum');

        $response = $this->putJson("/api/itineraries/{$itinerary->id}", [
            'title' => 'Liburan Bandung Baru',
            'description' => 'Catatan',
            'start_date' => '2026-12-12',
            'end_date' => '2026-12-14',
            'total_pax_count' => 3,
            'transportation_preference' => 'MOTOR',
        ]);

        $response->assertOk();

        $itinerary->refresh();
        $this->assertSame('Liburan Bandung Baru', $itinerary->title);
        $this->assertSame('2026-12-12', $itinerary->start_date->format('Y-m-d'));
        $this->assertSame('2026-12-14', $itinerary->end_date->format('Y-m-d'));
        $this->assertSame(3, $itinerary->total_pax_count);
        $this->assertSame('MOTOR', $itinerary->transportation_preference);
    }

    public function test_end_date_before_start_date_is_rejected_and_nothing_changes(): void
    {
        $user = User::factory()->create();
        $itinerary = $this->makeItinerary($user);
        $this->actingAs($user, 'sanctum');

        $response = $this->putJson("/api/itineraries/{$itinerary->id}", [
            'title' => 'Tidak boleh tersimpan',
            'start_date' => '2026-12-14',
            'end_date' => '2026-12-12',
        ]);

        $response->assertStatus(422);

        $itinerary->refresh();
        $this->assertSame('Liburan Bandung', $itinerary->title);
    }

    public function test_other_user_cannot_update_itinerary(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $itinerary = $this->makeItinerary($owner);
        $this->actingAs($other, 'sanctum');

        $this->putJson("/api/itineraries/{$itinerary->id}", ['title' => 'Diubah orang lain'])
            ->assertNotFound();

        $this->assertSame('Liburan Bandung', $itinerary->fresh()->title);
    }
}
