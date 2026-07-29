<?php

namespace Tests\Feature;

use App\Models\Shop;
use App\Models\User;
use App\Models\ShopEmployee;
use App\Models\Person;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Laravel\Sanctum\Sanctum;

class ReportSubmissionTest extends TestCase
{
    use RefreshDatabase;

    public function test_police_can_submit_report_with_automatic_shop_id()
    {
        // 1. Setup: Create a shop and a police user
        $shop = Shop::create([
            'name' => 'مجوهرات الاختبار',
            'license_number' => 'TEST-123',
            'address' => 'حماة - السوق',
            'owner_name' => 'مالك الاختبار',
            'phone' => '0912345678',
            'trust_score' => 100
        ]);

        $user = User::factory()->create(['name' => 'الشرطي خالد']);
        
        // Link user to shop
        ShopEmployee::create([
            'user_id' => $user->id,
            'shop_id' => $shop->id,
            'name' => 'الشرطي خالد',
            'role' => 'police',
            'is_active' => true
        ]);

        // 1. Setup: Create a high-risk person
        $person = \App\Models\Person::create([
            'full_name' => 'مشتبه به معروف',
            'national_id' => '11111111111111',
            'is_blacklisted' => true,
            'total_reports' => 10,
        ]);

        // Add visits to different shops
        for ($i = 1; $i <= 4; $i++) {
            $otherShop = \App\Models\Shop::create([
                'name' => "Shop $i",
                'owner_name' => "Owner $i",
                'license_number' => "LIC-$i",
                'phone' => "090000000$i",
            ]);
            $person->visits()->create([
                'shop_id' => $otherShop->id,
                'visited_at' => now()->subDays($i),
            ]);
        }

        // 2. Execution: Submit a report for this person
        $reportData = [
            'person_data' => [
                'full_name' => 'مشتبه به معروف',
                'national_id' => '11111111111111',
                'phone' => '0987654321',
            ],
            'details' => 'محاولة بيع ذهب من شخص مشبوه.',
            'suspicion_reasons' => ['no_invoice', 'blacklist_match'],
            'has_invoice' => false,
            'gold_items' => [
                ['type' => 'bracelet', 'weight' => 20, 'karat' => '21'],
            ]
        ];

        Sanctum::actingAs($user);

        $response = $this->postJson('/api/reports', $reportData);

        // 3. Verification
        $response->assertStatus(201);
        $this->assertDatabaseHas('reports', [
            'shop_id' => $shop->id,
            'risk_level' => 'high'
        ]);

        $this->assertDatabaseHas('persons', [
            'full_name' => 'مشتبه به معروف',
            'national_id' => '11111111111111'
        ]);

        $this->assertDatabaseHas('gold_items', [
            'type' => 'bracelet',
            'karat' => '21'
        ]);
    }

    public function test_unauthorized_user_cannot_submit_report()
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/reports', [
            'person_data' => ['full_name' => 'Test', 'national_id' => '123'],
            'suspicion_reasons' => ['no_invoice'],
            'has_invoice' => false,
            'details' => 'بلاغ غير مصرح به'
        ]);

        $response->assertStatus(403);
    }
}
