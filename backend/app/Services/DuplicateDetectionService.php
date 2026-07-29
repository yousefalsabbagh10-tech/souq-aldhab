<?php

namespace App\Services;

/**
 * Duplicate Detection Service
 * Detects similar persons using Levenshtein distance and Arabic normalization.
 * NO AI — pure algorithmic text similarity.
 */
class DuplicateDetectionService
{
    const SIMILARITY_THRESHOLD = 80; // percentage

    /**
     * Find similar persons by name using Levenshtein distance
     */
    public function findSimilarPersonsByName(string $name, array $existingPersons): array
    {
        $normalizedInput = $this->normalizeName($name);
        $matches = [];

        foreach ($existingPersons as $person) {
            $normalizedExisting = $this->normalizeName($person['full_name']);
            $similarity = $this->calculateSimilarity($normalizedInput, $normalizedExisting);

            if ($similarity >= self::SIMILARITY_THRESHOLD) {
                $matches[] = [
                    'person'     => $person,
                    'similarity' => $similarity,
                    'match_type' => 'name_fuzzy',
                ];
            }
        }

        // Sort by similarity descending
        usort($matches, fn($a, $b) => $b['similarity'] <=> $a['similarity']);

        return $matches;
    }

    /**
     * Normalize Arabic name for comparison
     * Removes diacritics, normalizes alef forms, etc.
     */
    public function normalizeName(string $name): string
    {
        // Lowercase
        $name = mb_strtolower($name, 'UTF-8');

        // Normalize Arabic alef variations → ا
        $name = str_replace(['أ', 'إ', 'آ', 'ٱ'], 'ا', $name);

        // Remove tashkeel (diacritics)
        $name = preg_replace('/[\x{064B}-\x{065F}]/u', '', $name);

        // Remove tatweel
        $name = str_replace('ـ', '', $name);

        // Normalize ta marbuta
        $name = str_replace('ة', 'ه', $name);

        // Normalize ya
        $name = str_replace('ى', 'ي', $name);

        // Remove extra spaces
        $name = trim(preg_replace('/\s+/', ' ', $name));

        return $name;
    }

    /**
     * Calculate similarity percentage between two strings using Levenshtein
     */
    public function calculateSimilarity(string $a, string $b): float
    {
        if ($a === $b) return 100.0;
        if (empty($a) || empty($b)) return 0.0;

        $maxLen = max(mb_strlen($a, 'UTF-8'), mb_strlen($b, 'UTF-8'));
        if ($maxLen === 0) return 100.0;

        $distance = $this->levenshteinUtf8($a, $b);
        return round((1 - ($distance / $maxLen)) * 100, 2);
    }

    /**
     * UTF-8 safe Levenshtein distance
     */
    private function levenshteinUtf8(string $s, string $t): int
    {
        $s = preg_split('//u', $s, -1, PREG_SPLIT_NO_EMPTY);
        $t = preg_split('//u', $t, -1, PREG_SPLIT_NO_EMPTY);

        $sLen = count($s);
        $tLen = count($t);

        $dp = [];
        for ($i = 0; $i <= $sLen; $i++) $dp[$i][0] = $i;
        for ($j = 0; $j <= $tLen; $j++) $dp[0][$j] = $j;

        for ($i = 1; $i <= $sLen; $i++) {
            for ($j = 1; $j <= $tLen; $j++) {
                $cost = ($s[$i - 1] === $t[$j - 1]) ? 0 : 1;
                $dp[$i][$j] = min(
                    $dp[$i - 1][$j] + 1,
                    $dp[$i][$j - 1] + 1,
                    $dp[$i - 1][$j - 1] + $cost
                );
            }
        }

        return $dp[$sLen][$tLen];
    }

    /**
     * Normalize Syrian phone number to +963XXXXXXXXX format
     */
    public function normalizePhone(string $phone): string
    {
        $phone = preg_replace('/[^0-9+]/', '', $phone);

        // Remove leading zeros
        if (str_starts_with($phone, '00963')) {
            $phone = '+963' . substr($phone, 5);
        } elseif (str_starts_with($phone, '963')) {
            $phone = '+' . $phone;
        } elseif (str_starts_with($phone, '09') || str_starts_with($phone, '06')) {
            $phone = '+963' . substr($phone, 1);
        } elseif (str_starts_with($phone, '9') && strlen($phone) === 9) {
            $phone = '+963' . $phone;
        }

        return $phone;
    }

    /**
     * Check if a phone number is already used by another person
     */
    public function isPhoneDuplicated(string $normalizedPhone, ?int $excludePersonId = null): bool
    {
        $query = \App\Models\PersonPhone::where('phone_normalized', $normalizedPhone);

        if ($excludePersonId) {
            $query->where('person_id', '!=', $excludePersonId);
        }

        return $query->exists();
    }
}
