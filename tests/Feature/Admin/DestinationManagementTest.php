<?php

namespace Tests\Feature\Admin;

use App\Models\Category;
use App\Models\Destination;
use App\Models\User;
use App\Models\Zone;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DestinationManagementTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private Zone $zone;

    private Category $category;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create(['role' => 'admin']);
        $this->zone = Zone::factory()->create();
        $this->category = Category::create(['name' => 'Wisata Alam']);
    }

    /** 1x1 PNG built from bytes, so the tests do not need the GD extension. */
    private function image(string $name): UploadedFile
    {
        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==');

        return UploadedFile::fake()->createWithContent($name, $png);
    }

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'name' => 'Kawah Putih',
            'description' => 'Danau kawah',
            'zone_id' => $this->zone->id,
            'category_id' => $this->category->id,
            'latitude' => -7.166,
            'longitude' => 107.402,
            'address' => 'Jl. Raya Ciwidey',
            'avg_duration_minutes' => 90,
            'opening_time' => '07:00',
            'closing_time' => '17:30',
        ], $overrides);
    }

    public function test_store_saves_duration_hours_address_and_thumbnail(): void
    {
        Storage::fake('public');

        $this->actingAs($this->admin)
            ->post('/admin/destinations', $this->payload([
                'thumbnail' => $this->image('kawah.jpg'),
            ]))
            ->assertRedirect(route('admin.destinations.index'));

        $destination = Destination::firstWhere('name', 'Kawah Putih');
        $this->assertSame(90, $destination->avg_visit_duration_minutes);
        $this->assertSame('07:00', substr($destination->opening_time, 0, 5));
        $this->assertSame('17:30', substr($destination->closing_time, 0, 5));
        $this->assertSame('Jl. Raya Ciwidey', $destination->address);
        $this->assertNotNull($destination->image_url);
        Storage::disk('public')->assertExists($destination->image_url);
    }

    public function test_update_changes_fields_and_replaces_thumbnail(): void
    {
        Storage::fake('public');
        $old = $this->image('old.jpg')->store('destinations', 'public');
        $destination = Destination::create([
            'zone_id' => $this->zone->id,
            'category_id' => $this->category->id,
            'name' => 'Lama',
            'image_url' => $old,
        ]);

        $this->actingAs($this->admin)
            ->put("/admin/destinations/{$destination->id}", $this->payload([
                'thumbnail' => $this->image('new.jpg'),
            ]))
            ->assertRedirect(route('admin.destinations.index'));

        $destination->refresh();
        $this->assertSame('Kawah Putih', $destination->name);
        $this->assertSame(90, $destination->avg_visit_duration_minutes);
        $this->assertSame('17:30', substr($destination->closing_time, 0, 5));
        $this->assertNotSame($old, $destination->image_url);
        Storage::disk('public')->assertMissing($old);
        Storage::disk('public')->assertExists($destination->image_url);
    }

    public function test_update_without_new_file_keeps_existing_thumbnail(): void
    {
        Storage::fake('public');
        $path = $this->image('keep.jpg')->store('destinations', 'public');
        $destination = Destination::create([
            'zone_id' => $this->zone->id,
            'category_id' => $this->category->id,
            'name' => 'Lama',
            'image_url' => $path,
        ]);

        $this->actingAs($this->admin)
            ->put("/admin/destinations/{$destination->id}", $this->payload())
            ->assertRedirect();

        $this->assertSame($path, $destination->fresh()->image_url);
        Storage::disk('public')->assertExists($path);
    }

    public function test_pages_expose_thumbnail_url_and_saved_fields(): void
    {
        Storage::fake('public');
        $path = $this->image('a.jpg')->store('destinations', 'public');
        $destination = Destination::create([
            'zone_id' => $this->zone->id,
            'category_id' => $this->category->id,
            'name' => 'Kawah',
            'address' => 'Ciwidey',
            'avg_visit_duration_minutes' => 45,
            'image_url' => $path,
        ]);
        $expectedUrl = Storage::disk('public')->url($path);

        $this->actingAs($this->admin)->get('/admin/destinations')
            ->assertInertia(fn (Assert $page) => $page
                ->where('destinations.data.0.thumbnail_url', $expectedUrl)
                ->where('destinations.data.0.address', 'Ciwidey'));

        foreach (["/admin/destinations/{$destination->id}", "/admin/destinations/{$destination->id}/edit"] as $url) {
            $this->actingAs($this->admin)->get($url)
                ->assertInertia(fn (Assert $page) => $page
                    ->where('destination.thumbnail_url', $expectedUrl)
                    ->where('destination.avg_duration_minutes', 45));
        }
    }

    public function test_absolute_image_url_is_passed_through(): void
    {
        $destination = new Destination(['image_url' => 'https://cdn.example.com/x.jpg']);

        $this->assertSame('https://cdn.example.com/x.jpg', $destination->thumbnail_url);
        $this->assertNull((new Destination)->thumbnail_url);
    }

    public function test_image_disk_is_configurable_for_s3(): void
    {
        config(['filesystems.destination_image_disk' => 's3']);
        Storage::fake('s3');

        $this->actingAs($this->admin)
            ->post('/admin/destinations', $this->payload(['thumbnail' => $this->image('s.jpg')]))
            ->assertRedirect();

        Storage::disk('s3')->assertExists(Destination::firstWhere('name', 'Kawah Putih')->image_url);
    }

    public function test_rejects_non_image_thumbnail_and_bad_time(): void
    {
        $this->actingAs($this->admin)
            ->post('/admin/destinations', $this->payload([
                'thumbnail' => UploadedFile::fake()->create('x.pdf', 10, 'application/pdf'),
                'opening_time' => '7am',
            ]))
            ->assertSessionHasErrors(['thumbnail', 'opening_time']);
    }
}
