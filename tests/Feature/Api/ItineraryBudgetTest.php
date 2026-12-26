<?php

namespace Tests\Feature\Api;

use App\Models\Category;
use App\Models\City;
use App\Models\Destination;
use App\Models\TicketVariant;
use App\Models\User;
use App\Models\Zone;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ItineraryBudgetTest extends TestCase
{
    use RefreshDatabase;

    private City $city;
    private Category $category;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutMiddleware(\Illuminate\Routing\Middleware\ThrottleRequests::class);

        $this->city = City::create(['name' => 'Bandung']);
        $this->category = Category::create(['name' => 'Wisata Alam']);
        $zone = Zone::create(['name' => 'Lembang', 'city_id' => $this->city->id]);

        // Kawah: entry 25.000 is mandatory, parking 5.000 is an optional add-on.
        $kawah = $this->destination($zone, 'Kawah', -7.10, 107.40);
        $this->ticket($kawah, 'Tiket Masuk', 25000, true);
        $this->ticket($kawah, 'Parkir Motor', 5000, false);

        // Farmhouse: entry 20.000 mandatory, feeding animals 10.000 optional.
        $farm = $this->destination($zone, 'Farmhouse', -7.12, 107.42);
        $this->ticket($farm, 'Tiket Masuk', 20000, true);
        $this->ticket($farm, 'Feeding Animals', 10000, false);

        // Taman: only an optional donation, so entry is free.
        $taman = $this->destination($zone, 'Taman', -7.14, 107.44);
        $this->ticket($taman, 'Donasi', 5000, false);
    }

    private function destination(Zone $zone, string $name, float $lat, float $lng): Destination
    {
        return Destination::create([
            'zone_id' => $zone->id, 'category_id' => $this->category->id, 'name' => $name,
            'latitude' => $lat, 'longitude' => $lng, 'rating' => 4.5, 'avg_visit_duration_minutes' => 60,
        ]);
    }

    private function ticket(Destination $d, string $name, int $price, bool $mandatory): void
    {
        TicketVariant::create(['destination_id' => $d->id, 'name' => $name, 'price' => $price, 'is_mandatory' => $mandatory]);
    }

    private function payload(array $over = []): array
    {
        return array_merge([
            'city_id' => $this->city->id,
            'start_date' => now()->addDays(30)->toDateString(),
            'end_date' => now()->addDays(30)->toDateString(),
            'total_pax_count' => 2,
            'transportation_preference' => 'CAR',
            'categories' => [$this->category->id],
            'priority' => 'balanced',
            'pace' => 'packed',
        ], $over);
    }

    private function generate(array $over = [])
    {
        return $this->actingAs(User::factory()->create(), 'sanctum')
            ->postJson('/api/itineraries/generate', $this->payload($over));
    }

    public function test_preview_ticket_cost_counts_mandatory_entry_only(): void
    {
        $response = $this->generate(['total_pax_count' => 2])->assertOk();

        // (25.000 + 20.000 + 0) per person x 2 people; parking, feeding and donation are not included.
        $response->assertJsonPath('data.complete_budget.per_day.0.tickets', 90000);
    }

    public function test_preview_ticket_cost_scales_with_group_size(): void
    {
        $this->generate(['total_pax_count' => 4])
            ->assertJsonPath('data.complete_budget.per_day.0.tickets', 180000);
    }

    public function test_preview_transport_cost_follows_the_chosen_vehicle(): void
    {
        $car = $this->generate(['transportation_preference' => 'CAR'])->json('data.complete_budget.per_day.0.transport');
        $motor = $this->generate(['transportation_preference' => 'MOTOR'])->json('data.complete_budget.per_day.0.transport');

        $this->assertGreaterThan(0, $motor);
        $this->assertLessThan($car, $motor, 'A motorbike (2.500/km) must cost less than a car (4.000/km) for the same trip.');
    }

    public function test_saved_itinerary_uses_the_chosen_vehicle_for_transport(): void
    {
        $user = User::factory()->create();
        $ids = Destination::orderBy('id')->take(2)->pluck('id')->all();

        $response = $this->actingAs($user, 'sanctum')->postJson('/api/itineraries', [
            'city_id' => $this->city->id,
            'title' => 'Dua sepeda motor',
            'start_date' => now()->addDays(10)->toDateString(),
            'end_date' => now()->addDays(10)->toDateString(),
            'total_pax_count' => 3,
            'transportation_preference' => 'MOTOR',
            'days' => [['day' => 1, 'destinations' => array_map(fn ($id) => ['id' => $id], $ids)]],
        ])->assertCreated();

        // The first stop has no previous stop; the last one carries the leg between the two.
        $second = collect($response->json('data.itinerary_items'))->last();
        $this->assertNotNull($second, 'expected a leg between the two stops');

        $this->assertSame('MOTOR', $second['transportation_mode']);
        // 3 people on motorbikes need 2 of them: 2 x (5.000 + km x 2.500).
        $expected = 2 * (5000 + $second['dist_from_prev_km'] * 2500);
        $this->assertEqualsWithDelta($expected, $second['est_transport_cost'], 1);
    }

    public function test_trip_longer_than_14_days_is_rejected(): void
    {
        $this->generate(['end_date' => now()->addDays(30 + 14)->toDateString()])
            ->assertStatus(422)->assertJsonValidationErrors('end_date');
    }

    public function test_trip_of_exactly_14_days_is_accepted(): void
    {
        $this->generate(['end_date' => now()->addDays(30 + 13)->toDateString()])->assertOk();
    }

    public function test_group_larger_than_50_is_rejected_and_50_is_accepted(): void
    {
        $this->generate(['total_pax_count' => 51])->assertStatus(422)->assertJsonValidationErrors('total_pax_count');
        $this->generate(['total_pax_count' => 50])->assertOk();
    }

    public function test_start_date_in_the_past_is_rejected_but_today_is_accepted(): void
    {
        $this->generate(['start_date' => now()->subDay()->toDateString(), 'end_date' => now()->toDateString()])
            ->assertStatus(422)->assertJsonValidationErrors('start_date');
        $this->generate(['start_date' => now()->toDateString(), 'end_date' => now()->toDateString()])->assertOk();
    }

    public function test_absurd_budget_per_day_is_rejected(): void
    {
        $this->generate(['budget_per_day' => 999999999999])->assertStatus(422)->assertJsonValidationErrors('budget_per_day');
    }

    public function test_saving_a_past_or_oversized_trip_is_rejected_too(): void
    {
        $user = User::factory()->create();
        $base = ['city_id' => $this->city->id, 'title' => 'x', 'total_pax_count' => 2, 'transportation_preference' => 'CAR'];

        $this->actingAs($user, 'sanctum')->postJson('/api/itineraries', $base + ['start_date' => '2020-01-01', 'end_date' => '2020-01-02'])
            ->assertStatus(422)->assertJsonValidationErrors('start_date');
        $this->actingAs($user, 'sanctum')->postJson('/api/itineraries', $base + ['start_date' => now()->addDay()->toDateString(), 'end_date' => now()->addDays(60)->toDateString()])
            ->assertStatus(422)->assertJsonValidationErrors('end_date');
    }
}
