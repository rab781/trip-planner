<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\City;
use App\Models\Destination;
use App\Models\Zone;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_application_returns_a_successful_response(): void
    {
        $this->get('/')->assertStatus(200);
    }

    public function test_home_page_lists_zones_that_have_destinations_only(): void
    {
        $city = City::create(['name' => 'Bandung']);
        $category = Category::create(['name' => 'Wisata Alam']);
        $withPlaces = Zone::create(['name' => 'Lembang', 'city_id' => $city->id]);
        Zone::create(['name' => 'Zona Kosong', 'city_id' => $city->id]);

        Destination::create([
            'zone_id' => $withPlaces->id,
            'category_id' => $category->id,
            'name' => 'Farmhouse Lembang',
            'avg_visit_duration_minutes' => 90,
        ]);

        $this->get('/')
            ->assertInertia(fn (Assert $page) => $page
                ->component('Welcome')
                ->has('zones', 1)
                ->where('zones.0.name', 'Lembang')
                ->where('zones.0.destinations.0.name', 'Farmhouse Lembang')
                ->where('zones.0.destinations.0.avg_visit_duration_minutes', 90));
    }
}
