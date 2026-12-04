<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ItineraryIndexTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_without_itineraries_gets_an_empty_list(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user, 'sanctum')->getJson('/api/itineraries');

        $response->assertOk()
            ->assertJsonPath('status', 200)
            ->assertJsonPath('message', 'Itineraries retrieved successfully')
            ->assertJson(['data' => []]);
    }
}
