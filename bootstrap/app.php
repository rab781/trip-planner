<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        apiPrefix: 'api',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Only trust forwarded headers (X-Forwarded-For, etc.) from loopback, i.e. a
        // reverse proxy running on this host. Any other peer's headers are ignored,
        // so clients cannot spoof their IP to bypass ChatbotRateLimit.
        // Behind a hosting platform's load balancer (Render, ...) set TRUSTED_PROXIES
        // to "*" or a comma-separated list, otherwise generated URLs use http.
        $trustedProxies = env('TRUSTED_PROXIES');
        $middleware->trustProxies(at: match (true) {
            $trustedProxies === '*' => '*',
            filled($trustedProxies) => array_map('trim', explode(',', $trustedProxies)),
            default => ['127.0.0.1', '::1'],
        });

        $middleware->web(append: [
            \App\Http\Middleware\SecurityHeaders::class,
            \App\Http\Middleware\HandleInertiaRequests::class,
            // \App\Http\Middleware\AdminMiddleware::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
        ]);

        // Prepend Sanctum's stateful middleware to API routes for SPA authentication
        $middleware->api(prepend: [
            \App\Http\Middleware\SecurityHeaders::class,
            \Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful::class,
        ]);

        // Exclude API routes from CSRF verification (Sanctum uses session auth instead)
        $middleware->validateCsrfTokens(except: [
            'api/*',
        ]);

        // Register chatbot rate limit alias
        $middleware->alias([
            'chatbot.rate' => \App\Http\Middleware\ChatbotRateLimit::class,
            'admin' => \App\Http\Middleware\AdminMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
