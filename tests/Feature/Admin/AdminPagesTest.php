<?php

namespace Tests\Feature\Admin;

use App\Models\Category;
use App\Models\City;
use App\Models\Destination;
use App\Models\User;
use App\Models\Zone;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminPagesTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Creates one row for each admin resource so the show/edit pages have an id to render.
     *
     * @return array{destination: Destination, category: Category, zone: Zone, user: User}
     */
    private function seedAdminRecords(): array
    {
        $city = City::factory()->create();
        $zone = Zone::factory()->create(['city_id' => $city->id]);
        $category = Category::create(['name' => 'Wisata Alam']);
        $destination = Destination::create([
            'zone_id' => $zone->id,
            'category_id' => $category->id,
            'name' => 'Pantai Kuta',
        ]);
        $user = User::factory()->create(['role' => 'user']);

        return compact('destination', 'category', 'zone', 'user');
    }

    /**
     * @return array<string, string>
     */
    private function adminPages(array $records): array
    {
        return [
            'dashboard' => '/admin/dashboard',
            'reports' => '/admin/reports',
            'users index' => '/admin/users',
            'users show' => '/admin/users/'.$records['user']->id,
            'destinations index' => '/admin/destinations',
            'destinations create' => '/admin/destinations/create',
            'destinations show' => '/admin/destinations/'.$records['destination']->id,
            'destinations edit' => '/admin/destinations/'.$records['destination']->id.'/edit',
            'categories index' => '/admin/categories',
            'categories create' => '/admin/categories/create',
            'categories show' => '/admin/categories/'.$records['category']->id,
            'categories edit' => '/admin/categories/'.$records['category']->id.'/edit',
            'zones index' => '/admin/zones',
            'zones create' => '/admin/zones/create',
            'zones show' => '/admin/zones/'.$records['zone']->id,
            'zones edit' => '/admin/zones/'.$records['zone']->id.'/edit',
        ];
    }

    public function test_admin_gets_200_on_every_admin_page(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $records = $this->seedAdminRecords();

        foreach ($this->adminPages($records) as $label => $url) {
            $this->actingAs($admin)
                ->get($url)
                ->assertOk()
                ->assertDontSee('Whoops', false);
        }
    }

    public function test_non_admin_user_is_redirected_to_dashboard_on_every_admin_page(): void
    {
        $user = User::factory()->create(['role' => 'user']);
        $records = $this->seedAdminRecords();

        foreach ($this->adminPages($records) as $label => $url) {
            $this->actingAs($user)
                ->get($url)
                ->assertRedirect(route('dashboard'));
        }
    }

    public function test_guest_is_redirected_to_login_on_every_admin_page(): void
    {
        $records = $this->seedAdminRecords();

        foreach ($this->adminPages($records) as $label => $url) {
            $this->get($url)->assertRedirect(route('login'));
        }
    }
}
