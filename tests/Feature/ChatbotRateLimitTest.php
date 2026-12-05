<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class ChatbotRateLimitTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Cache::flush();
        Http::fake();
    }

    public function test_spoofed_forwarded_ip_from_untrusted_peer_cannot_bypass_limit(): void
    {
        // Direct client that is NOT a trusted proxy: forwarded headers must be ignored.
        $server = ['REMOTE_ADDR' => '203.0.113.10'];

        for ($i = 1; $i <= 10; $i++) {
            $this->withServerVariables($server)
                ->withHeaders(['X-Forwarded-For' => "198.51.100.{$i}"])
                ->postJson('/api/chat', ['message' => 'halo']);
        }

        $this->withServerVariables($server)
            ->withHeaders(['X-Forwarded-For' => '198.51.100.250'])
            ->postJson('/api/chat', ['message' => 'halo'])
            ->assertStatus(429);
    }

    public function test_trusted_loopback_proxy_keeps_distinct_clients_separate(): void
    {
        // Request arrives via the local reverse proxy (loopback). Its forwarded
        // client IP must be honoured so one client cannot exhaust another's quota.
        $server = ['REMOTE_ADDR' => '127.0.0.1'];

        for ($i = 1; $i <= 10; $i++) {
            $this->withServerVariables($server)
                ->withHeaders(['X-Forwarded-For' => '192.0.2.1'])
                ->postJson('/api/chat', ['message' => 'halo']);
        }

        $this->withServerVariables($server)
            ->withHeaders(['X-Forwarded-For' => '192.0.2.1'])
            ->postJson('/api/chat', ['message' => 'halo'])
            ->assertStatus(429);

        $other = $this->withServerVariables($server)
            ->withHeaders(['X-Forwarded-For' => '192.0.2.2'])
            ->postJson('/api/chat', ['message' => 'halo']);

        $this->assertNotSame(429, $other->status());
    }
}
