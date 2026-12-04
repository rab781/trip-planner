<?php

namespace Tests\Feature;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class ChatControllerTest extends TestCase
{
    private const UNAVAILABLE_MESSAGE = 'Maaf, layanan chatbot sedang mengalami gangguan. Silakan coba beberapa saat lagi.';

    protected function setUp(): void
    {
        parent::setUp();

        Cache::flush();
        config(['services.chutes.api_token' => 'test-token']);
    }

    private function assertFriendlyUnavailable($response): void
    {
        $response->assertStatus(503)
            ->assertJson(['success' => false])
            ->assertJsonStructure(['success', 'message']);

        $message = $response->json('message');
        $this->assertIsString($message);
        $this->assertNotEmpty($message);

        // Must not leak internals: no exception class, file path, or stack trace.
        $body = $response->getContent();
        $this->assertStringNotContainsString('Stack trace', $body);
        $this->assertStringNotContainsString('Exception', $body);
        $this->assertStringNotContainsString('.php', $body);
        $this->assertStringNotContainsString('#0', $body);
    }

    public function test_successful_reply_is_returned_and_think_tags_are_removed(): void
    {
        Http::fake([
            'llm.chutes.ai/*' => Http::response([
                'choices' => [
                    ['message' => ['content' => '<think>rahasia</think>Tangkuban Perahu buka 08:00.']],
                ],
                'usage' => ['total_tokens' => 42],
            ], 200),
        ]);

        $response = $this->postJson('/api/chat', ['message' => 'Jam buka Tangkuban Perahu?']);

        $response->assertOk()
            ->assertJson(['success' => true, 'message' => 'Tangkuban Perahu buka 08:00.']);
    }

    public function test_missing_api_token_returns_503_without_calling_upstream(): void
    {
        config(['services.chutes.api_token' => null]);

        $response = $this->postJson('/api/chat', ['message' => 'halo']);

        $this->assertFriendlyUnavailable($response);
        $response->assertJson([
            'message' => 'Chatbot belum dikonfigurasi dengan benar. Hubungi administrator.',
        ]);
        Http::assertNothingSent();
    }

    public function test_upstream_server_error_returns_503(): void
    {
        Http::fake(['llm.chutes.ai/*' => Http::response('upstream exploded', 500)]);

        $response = $this->postJson('/api/chat', ['message' => 'halo']);

        $this->assertFriendlyUnavailable($response);
        $response->assertJson(['message' => self::UNAVAILABLE_MESSAGE]);
    }

    public function test_upstream_timeout_returns_503(): void
    {
        Http::fake(function () {
            throw new ConnectionException('cURL error 28: Operation timed out');
        });

        $response = $this->postJson('/api/chat', ['message' => 'halo']);

        $this->assertFriendlyUnavailable($response);
        $response->assertJson(['message' => self::UNAVAILABLE_MESSAGE]);
    }

    public function test_upstream_response_without_content_returns_503(): void
    {
        Http::fake(['llm.chutes.ai/*' => Http::response(['choices' => []], 200)]);

        $response = $this->postJson('/api/chat', ['message' => 'halo']);

        $this->assertFriendlyUnavailable($response);
    }

    public function test_invalid_input_still_returns_422_not_503(): void
    {
        Http::fake();

        $this->postJson('/api/chat', ['message' => ''])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['message']);

        Http::assertNothingSent();
    }

    public function test_stream_endpoint_returns_503_json_when_token_is_missing(): void
    {
        config(['services.chutes.api_token' => '']);

        $response = $this->postJson('/api/chat/stream', ['message' => 'halo']);

        $this->assertFriendlyUnavailable($response);
        $response->assertJson([
            'message' => 'Chatbot belum dikonfigurasi dengan benar. Hubungi administrator.',
        ]);
    }
}
