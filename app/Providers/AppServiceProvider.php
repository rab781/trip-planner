<?php

namespace App\Providers;

use App\Http\Controllers\ItineraryController;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);

        // Clear the cached itinerary reference data whenever an admin changes
        // the data it is built from, so the create/edit pages never show
        // destinations that were edited or deleted.
        $models = [
            \App\Models\City::class,
            \App\Models\Zone::class,
            \App\Models\Category::class,
            \App\Models\Destination::class,
            \App\Models\TicketVariant::class,
        ];

        foreach ($models as $model) {
            $model::saved(fn () => Cache::forget(ItineraryController::REFERENCE_CACHE_KEY));
            $model::deleted(fn () => Cache::forget(ItineraryController::REFERENCE_CACHE_KEY));
        }
    }
}
