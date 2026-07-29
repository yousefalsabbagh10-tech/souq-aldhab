<?php

namespace App\Services;

use App\Models\GoldItem;
use Illuminate\Support\Collection;

class GoldSimilarityService
{
    /**
     * Hamming distance threshold for similarity.
     * Lower values mean more similar. (0-64)
     */
    protected const THRESHOLD = 10;

    /**
     * Find similar gold items in the database.
     * 
     * @param string $phash
     * @param string $dhash
     * @param string $ahash
     * @param string|null $type
     * @param string|null $karat
     * @return Collection
     */
    public function findSimilar(string $phash, string $dhash, string $ahash, ?string $type = null, ?string $karat = null): Collection
    {
        // Optimization: Filter by type and karat first in SQL to reduce dataset.
        $query = GoldItem::query();
        
        if ($type) {
            $query->where('type', $type);
        }
        
        if ($karat && $karat !== 'unknown') {
            $query->where('karat', $karat);
        }

        // Only load items that have at least one hash (indexed columns)
        $query->whereNotNull('phash');

        return $query->get()->filter(function ($item) use ($phash, $dhash, $ahash) {
            $pDist = $this->hammingDistance($phash, $item->phash);
            $dDist = $this->hammingDistance($dhash, $item->dhash);
            $aDist = $this->hammingDistance($ahash, $item->ahash);

            // If at least two hashes are very close, it's a potential match
            $matches = 0;
            if ($pDist <= self::THRESHOLD) $matches++;
            if ($dDist <= self::THRESHOLD) $matches++;
            if ($aDist <= self::THRESHOLD) $matches++;

            return $matches >= 2;
        });
    }

    /**
     * Calculate Hamming distance between two hex strings.
     */
    protected function hammingDistance(string $hex1, string $hex2): int
    {
        if (strlen($hex1) !== strlen($hex2)) return 64;

        $bin1 = $this->hexToBin($hex1);
        $bin2 = $this->hexToBin($hex2);

        $distance = 0;
        for ($i = 0; $i < strlen($bin1); $i++) {
            if ($bin1[$i] !== $bin2[$i]) {
                $distance++;
            }
        }

        return $distance;
    }

    protected function hexToBin(string $hex): string
    {
        $bin = "";
        for ($i = 0; $i < strlen($hex); $i++) {
            $bin .= str_pad(base_convert($hex[$i], 16, 2), 4, '0', STR_PAD_LEFT);
        }
        return $bin;
    }
}
