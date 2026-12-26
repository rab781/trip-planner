<?php

namespace Tests\Unit;

use App\Services\TransportService;
use PHPUnit\Framework\TestCase;

/**
 * Fallback rates (no database): MOTOR 5.000 + 2.500/km, CAR 10.000 + 4.000/km.
 * A motorbike carries 2 people, a car carries 4.
 */
class TransportServiceTest extends TestCase
{
    public function test_motor_preference_is_respected_for_a_couple(): void
    {
        $result = (new TransportService())->calculateTransportCost(10, 2, 'MOTOR');

        $this->assertSame('MOTOR', $result['vehicle_type']);
        $this->assertSame(1, $result['vehicle_count']);
        $this->assertEquals(30000, $result['cost']);
    }

    public function test_car_preference_is_respected_for_a_solo_traveller(): void
    {
        $result = (new TransportService())->calculateTransportCost(10, 1, 'CAR');

        $this->assertSame('CAR', $result['vehicle_type']);
        $this->assertEquals(50000, $result['cost']);
    }

    public function test_a_group_larger_than_one_vehicle_pays_for_several(): void
    {
        $service = new TransportService();

        $motor = $service->calculateTransportCost(10, 5, 'MOTOR'); // 3 motorbikes
        $car = $service->calculateTransportCost(10, 5, 'CAR');     // 2 cars

        $this->assertSame(3, $motor['vehicle_count']);
        $this->assertEquals(90000, $motor['cost']);
        $this->assertSame(2, $car['vehicle_count']);
        $this->assertEquals(100000, $car['cost']);
    }

    public function test_cost_does_not_change_while_the_group_fits_one_car(): void
    {
        $service = new TransportService();

        $this->assertEquals(
            $service->calculateTransportCost(10, 2, 'CAR')['cost'],
            $service->calculateTransportCost(10, 4, 'CAR')['cost'],
        );
    }

    public function test_vehicle_is_inferred_from_group_size_without_a_preference(): void
    {
        $service = new TransportService();

        $this->assertSame('MOTOR', $service->calculateTransportCost(10, 1)['vehicle_type']);
        $this->assertSame('CAR', $service->calculateTransportCost(10, 3)['vehicle_type']);
    }

    public function test_an_unknown_preference_falls_back_to_group_size(): void
    {
        $this->assertSame('CAR', (new TransportService())->calculateTransportCost(10, 3, 'BUS')['vehicle_type']);
    }
}
