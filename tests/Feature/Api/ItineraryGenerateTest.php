<?php

namespace Tests\Feature\Api;

use App\Models\Category;
use App\Models\City;
use App\Models\Destination;
use App\Models\Itinerary;
use App\Models\User;
use App\Models\Zone;
use App\Services\ItineraryService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ItineraryGenerateTest extends TestCase
{
    use RefreshDatabase;

    private function makeCity(): City
    {
        return City::create(['name' => 'Bali']);
    }

    private function makeDestinations(City $city, int $count, bool $withCoordinates = true): array
    {
        $zone = Zone::create(['name' => 'Zona Selatan', 'city_id' => $city->id]);
        $category = Category::firstOrCreate(['name' => 'Wisata Alam']);

        $destinations = [];
        for ($i = 1; $i <= $count; $i++) {
            $destinations[] = Destination::create([
                'zone_id' => $zone->id,
                'category_id' => $category->id,
                'name' => "Destinasi {$i}",
                'latitude' => $withCoordinates ? -8.7 + ($i * 0.01) : null,
                'longitude' => $withCoordinates ? 115.1 + ($i * 0.01) : null,
                'rating' => 4.0 + ($i % 2) * 0.5,
            ]);
        }

        return $destinations;
    }

    private function generatePayload(City $city, array $overrides = []): array
    {
        $category = Category::firstOrCreate(['name' => 'Wisata Alam']);

        return array_merge([
            'city_id' => $city->id,
            'start_date' => '2026-12-10',
            'end_date' => '2026-12-11',
            'total_pax_count' => 2,
            'transportation_preference' => 'CAR',
            'categories' => [$category->id],
            'priority' => 'balanced',
            'pace' => 'normal',
            'solo_mode' => false,
        ], $overrides);
    }

    public function test_generate_with_no_destinations_returns_an_empty_plan_without_error(): void
    {
        $user = User::factory()->create();
        $city = $this->makeCity();

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/itineraries/generate', $this->generatePayload($city))
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.total_destinations', 0);
    }

    public function test_generate_with_one_destination_returns_200(): void
    {
        $user = User::factory()->create();
        $city = $this->makeCity();
        $this->makeDestinations($city, 1);

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/itineraries/generate', $this->generatePayload($city))
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.total_destinations', 1);
    }

    public function test_every_priority_is_accepted_and_echoed_back(): void
    {
        $user = User::factory()->create();
        $city = $this->makeCity();
        $this->makeDestinations($city, 6);

        foreach (['balanced', 'budget', 'popular', 'rating'] as $priority) {
            $this->actingAs($user, 'sanctum')
                ->postJson('/api/itineraries/generate', $this->generatePayload($city, ['priority' => $priority]))
                ->assertOk()
                ->assertJsonPath('data.preferences_used.priority', $priority);
        }

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/itineraries/generate', $this->generatePayload($city, ['priority' => 'cheapest']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['priority']);
    }

    public function test_pace_controls_how_many_destinations_are_planned_per_day(): void
    {
        $user = User::factory()->create();
        $city = $this->makeCity();
        $this->makeDestinations($city, 12);

        // 2 days: relaxed = 2 per day, packed = 5 per day.
        $this->actingAs($user, 'sanctum')
            ->postJson('/api/itineraries/generate', $this->generatePayload($city, ['pace' => 'relaxed']))
            ->assertOk()
            ->assertJsonPath('data.total_destinations', 4)
            ->assertJsonPath('data.preferences_used.pace', 'relaxed');

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/itineraries/generate', $this->generatePayload($city, ['pace' => 'packed']))
            ->assertOk()
            ->assertJsonPath('data.total_destinations', 10)
            ->assertJsonPath('data.preferences_used.pace', 'packed');
    }

    public function test_solo_mode_is_applied_and_reported(): void
    {
        $user = User::factory()->create();
        $city = $this->makeCity();
        $this->makeDestinations($city, 4);

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/itineraries/generate', $this->generatePayload($city, ['solo_mode' => true]))
            ->assertOk()
            ->assertJsonPath('data.preferences_used.solo_mode', true)
            ->assertJsonPath('data.total_destinations', 4);
    }

    public function test_generate_rejects_end_date_before_start_date(): void
    {
        $user = User::factory()->create();
        $city = $this->makeCity();

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/itineraries/generate', $this->generatePayload($city, [
                'start_date' => '2026-12-11',
                'end_date' => '2026-12-10',
            ]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['end_date']);
    }

    public function test_generate_rejects_zero_passengers(): void
    {
        $user = User::factory()->create();
        $city = $this->makeCity();

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/itineraries/generate', $this->generatePayload($city, ['total_pax_count' => 0]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['total_pax_count']);
    }

    public function test_store_rejects_end_date_before_start_date_and_saves_nothing(): void
    {
        $user = User::factory()->create();
        $city = $this->makeCity();

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/itineraries', [
                'city_id' => $city->id,
                'title' => 'Liburan Bali',
                'start_date' => '2026-12-11',
                'end_date' => '2026-12-10',
                'total_pax_count' => 2,
                'transportation_preference' => 'CAR',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['end_date']);

        $this->assertDatabaseCount('itineraries', 0);
    }

    public function test_store_rejects_zero_passengers(): void
    {
        $user = User::factory()->create();
        $city = $this->makeCity();

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/itineraries', [
                'city_id' => $city->id,
                'title' => 'Liburan Bali',
                'start_date' => '2026-12-10',
                'end_date' => '2026-12-12',
                'total_pax_count' => 0,
                'transportation_preference' => 'CAR',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['total_pax_count']);

        $this->assertDatabaseCount('itineraries', 0);
    }

    public function test_distance_for_destination_without_coordinates_is_null_and_does_not_throw(): void
    {
        $user = User::factory()->create();
        $city = $this->makeCity();
        [$withCoords] = $this->makeDestinations($city, 1);
        $noCoords = Destination::create([
            'zone_id' => $withCoords->zone_id,
            'category_id' => $withCoords->category_id,
            'name' => 'Tanpa Koordinat',
            'latitude' => null,
            'longitude' => null,
        ]);

        $itinerary = Itinerary::create([
            'user_id' => $user->id,
            'city_id' => $city->id,
            'title' => 'Liburan Bali',
            'start_date' => '2026-12-10',
            'end_date' => '2026-12-10',
            'total_pax_count' => 2,
            'transportation_preference' => 'CAR',
        ]);

        $items = app(ItineraryService::class)->createItineraryItems(
            $itinerary,
            [$withCoords->id, $noCoords->id],
            1
        );

        $this->assertCount(2, $items);
        $missing = $items->firstWhere('destination_id', $noCoords->id);
        $this->assertNotNull($missing);
        $this->assertNull($missing->dist_from_prev_km);
        $this->assertNull($missing->est_transport_cost);
    }

    public function test_store_with_destination_without_coordinates_does_not_500(): void
    {
        $user = User::factory()->create();
        $city = $this->makeCity();
        [$withCoords] = $this->makeDestinations($city, 1);
        $noCoords = Destination::create([
            'zone_id' => $withCoords->zone_id,
            'category_id' => $withCoords->category_id,
            'name' => 'Tanpa Koordinat',
            'latitude' => null,
            'longitude' => null,
        ]);

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/itineraries', [
                'city_id' => $city->id,
                'title' => 'Liburan Bali',
                'start_date' => '2026-12-10',
                'end_date' => '2026-12-10',
                'total_pax_count' => 2,
                'transportation_preference' => 'CAR',
                'days' => [
                    ['day' => 1, 'destinations' => [
                        ['id' => $withCoords->id],
                        ['id' => $noCoords->id],
                    ]],
                ],
            ])
            ->assertCreated();

        $this->assertDatabaseHas('itinerary_items', [
            'destination_id' => $noCoords->id,
            'dist_from_prev_km' => null,
        ]);
    }
}
