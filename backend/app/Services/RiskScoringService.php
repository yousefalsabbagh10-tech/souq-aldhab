<?php

namespace App\Services;

/**
 * Risk Scoring Service
 * Calculates person and shop risk scores (0-100) using rule-based engine.
 * NO AI — pure algorithmic rules.
 */
class RiskScoringService
{
    // Score weights
    const WEIGHT_REPORTS_COUNT    = 20;
    const WEIGHT_MULTI_SHOP       = 15;
    const WEIGHT_NO_INVOICE       = 15;
    const WEIGHT_REPEAT_VISIT     = 10;
    const WEIGHT_NIGHT_ACTIVITY   = 10;
    const WEIGHT_BLACKLISTED      = 25;
    const WEIGHT_SIMILAR_GOLD     = 15;
    const WEIGHT_CONTRADICTING    = 10;

    /**
     * Calculate risk score for a person (0-100)
     */
    public function calculatePersonScore(array $data): array
    {
        $score = 0;
        $factors = [];

        // Previous reports count
        $reportCount = $data['reports_count'] ?? 0;
        if ($reportCount >= 5) {
            $score += self::WEIGHT_REPORTS_COUNT;
            $factors['reports_count'] = ['value' => $reportCount, 'points' => self::WEIGHT_REPORTS_COUNT];
        } elseif ($reportCount >= 2) {
            $partial = (int) round(self::WEIGHT_REPORTS_COUNT * 0.5);
            $score += $partial;
            $factors['reports_count'] = ['value' => $reportCount, 'points' => $partial];
        }

        // Visited multiple shops
        $shopsVisited = $data['shops_visited'] ?? 0;
        if ($shopsVisited >= 3) {
            $score += self::WEIGHT_MULTI_SHOP;
            $factors['multi_shop'] = ['value' => $shopsVisited, 'points' => self::WEIGHT_MULTI_SHOP];
        } elseif ($shopsVisited >= 2) {
            $partial = (int) round(self::WEIGHT_MULTI_SHOP * 0.5);
            $score += $partial;
            $factors['multi_shop'] = ['value' => $shopsVisited, 'points' => $partial];
        }

        // No invoice history
        if (! ($data['has_invoice_history'] ?? true)) {
            $score += self::WEIGHT_NO_INVOICE;
            $factors['no_invoice'] = ['points' => self::WEIGHT_NO_INVOICE];
        }

        // Repeat visits in short period (< 7 days)
        if ($data['repeat_visit_week'] ?? false) {
            $score += self::WEIGHT_REPEAT_VISIT;
            $factors['repeat_visit'] = ['points' => self::WEIGHT_REPEAT_VISIT];
        }

        // Night activity (after 22:00 or before 06:00)
        if ($data['has_night_activity'] ?? false) {
            $score += self::WEIGHT_NIGHT_ACTIVITY;
            $factors['night_activity'] = ['points' => self::WEIGHT_NIGHT_ACTIVITY];
        }

        // Blacklisted
        if ($data['is_blacklisted'] ?? false) {
            $score += self::WEIGHT_BLACKLISTED;
            $factors['blacklisted'] = ['points' => self::WEIGHT_BLACKLISTED];
        }

        // Similar gold items found
        if ($data['similar_gold_found'] ?? false) {
            $score += self::WEIGHT_SIMILAR_GOLD;
            $factors['similar_gold'] = ['points' => self::WEIGHT_SIMILAR_GOLD];
        }

        // Contradicting information
        if ($data['has_contradicting_info'] ?? false) {
            $score += self::WEIGHT_CONTRADICTING;
            $factors['contradicting'] = ['points' => self::WEIGHT_CONTRADICTING];
        }

        $score = min(100, $score);

        return [
            'score'   => $score,
            'level'   => $this->getLevel($score),
            'factors' => $factors,
        ];
    }

    /**
     * Calculate shop trust score (0-100, higher = more trusted)
     */
    public function calculateShopTrustScore(array $data): float
    {
        $total     = $data['total_reports'] ?? 0;
        $confirmed = $data['confirmed_reports'] ?? 0;
        $false     = $data['false_reports'] ?? 0;

        if ($total === 0) {
            return 50.0; // neutral
        }

        $confirmedRate  = $confirmed / $total;
        $falseRate      = $false / $total;
        $reportingSpeed = $data['avg_report_speed_hours'] ?? 24;

        $score = 50.0;
        $score += $confirmedRate * 30;   // confirmed reports boost
        $score -= $falseRate * 30;       // false reports penalty
        $score += ($reportingSpeed < 1 ? 10 : ($reportingSpeed < 6 ? 5 : 0)); // speed bonus

        return round(max(0, min(100, $score)), 2);
    }

    /**
     * Apply Security Rule Engine — IF/THEN rules
     */
    public function applyRules(array $context): array
    {
        $alerts = [];

        // Rule 1: No invoice + gold > 100g + new seller + previous reports
        if (
            ! ($context['has_invoice'] ?? true) &&
            ($context['gold_weight'] ?? 0) > 100 &&
            ($context['is_new_seller'] ?? false) &&
            ($context['previous_reports'] ?? 0) > 0
        ) {
            $alerts[] = [
                'type'     => 'high_risk_person',
                'severity' => 'critical',
                'title'    => 'خطر مرتفع: بائع جديد بدون فاتورة وذهب ثقيل',
            ];
        }

        // Rule 2: Same phone — different names
        if ($context['phone_used_by_different_persons'] ?? false) {
            $alerts[] = [
                'type'     => 'duplicate_phone',
                'severity' => 'warning',
                'title'    => 'رقم هاتف مستخدم بأسماء مختلفة',
            ];
        }

        // Rule 3: Visited > 3 shops in 7 days
        if (($context['shops_visited_last_week'] ?? 0) >= 3) {
            $alerts[] = [
                'type'     => 'repeated_seller',
                'severity' => 'warning',
                'title'    => 'شخص زار عدة محلات خلال أسبوع',
            ];
        }

        // Rule 4: Night activity
        $hour = (int) ($context['report_hour'] ?? now()->format('H'));
        if ($hour >= 22 || $hour < 6) {
            $alerts[] = [
                'type'     => 'night_activity',
                'severity' => 'warning',
                'title'    => 'نشاط في ساعات مريبة',
            ];
        }

        return $alerts;
    }

    private function getLevel(int $score): string
    {
        if ($score >= 71) return 'high';
        if ($score >= 31) return 'medium';
        return 'low';
    }
}
