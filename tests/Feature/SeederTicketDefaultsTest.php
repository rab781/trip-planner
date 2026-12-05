<?php

namespace Tests\Feature;

use App\Models\Destination;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SeederTicketDefaultsTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Mandatory variants are preselected when a trip is built, so an alternative
     * price (weekend, foreign tourist) must not also be mandatory.
     */
    public function test_alternative_ticket_prices_are_not_both_mandatory(): void
    {
        $this->seed(DatabaseSeeder::class);

        $expectedMandatory = [
            'Kawah Putih' => ['Weekday - Lokal'],
            'Kawah Tangkuban Perahu' => ['Weekday - Lokal'],
            'Dago Dream Park' => ['Weekday'],
            'Trans Studio Bandung' => ['Weekday - Dewasa'],
        ];

        foreach ($expectedMandatory as $name => $expected) {
            $destination = Destination::where('name', $name)->firstOrFail();

            $mandatory = $destination->ticketVariants()
                ->where('is_mandatory', true)
                ->pluck('name')
                ->sort()
                ->values()
                ->all();

            $this->assertSame(
                collect($expected)->sort()->values()->all(),
                $mandatory,
                "Mandatory tickets for {$name} should be exactly: ".implode(', ', $expected)
            );
        }
    }
}
