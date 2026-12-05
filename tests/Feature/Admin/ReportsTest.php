<?php

namespace Tests\Feature\Admin;

use App\Models\Category;
use App\Models\City;
use App\Models\Destination;
use App\Models\Itinerary;
use App\Models\ItineraryItem;
use App\Models\User;
use App\Models\Zone;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ReportsTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_open_reports_page_with_destination_usage(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $traveler = User::factory()->create(['role' => 'user']);

        $city = City::factory()->create();
        $zone = Zone::factory()->create(['city_id' => $city->id]);
        $category = Category::create(['name' => 'Wisata Alam']);

        $destination = Destination::create([
            'zone_id' => $zone->id,
            'category_id' => $category->id,
            'name' => 'Pantai Kuta',
        ]);

        $itinerary = Itinerary::create([
            'user_id' => $traveler->id,
            'city_id' => $city->id,
            'title' => 'Liburan Bali',
            'start_date' => '2026-12-10',
            'end_date' => '2026-12-12',
            'total_pax_count' => 2,
            'transportation_preference' => 'car',
        ]);

        ItineraryItem::create([
            'itinerary_id' => $itinerary->id,
            'destination_id' => $destination->id,
            'day_number' => 1,
            'sequence_order' => 1,
        ]);

        $response = $this->actingAs($admin)->get(route('admin.reports'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Reports')
            ->where('data.popular_destinations.0.destination_id', $destination->id)
            ->where('data.popular_destinations.0.total', 1)
            ->where('data.itineraries_per_destination.0.itinerary_items_count', 1)
            ->where('data.active_users_last_month', 1)
        );
    }
}
