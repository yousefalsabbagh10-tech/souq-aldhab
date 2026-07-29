<?php

namespace App\Services;

class PhoneNormalizerService
{
    /**
     * Normalize a phone number to a standard format.
     * 
     * @param string $phone
     * @return string
     */
    public function normalize(string $phone): string
    {
        // Remove non-numeric characters
        $phone = preg_replace('/[^0-9]/', '', $phone);

        // If it starts with 963, keep it as is (Syrian international)
        if (str_starts_with($phone, '963')) {
            return '+' . $phone;
        }

        // If it starts with 09, convert to international
        if (str_starts_with($phone, '09')) {
            return '+963' . substr($phone, 1);
        }

        // If it starts with 9, assume it's the start of 09
        if (str_starts_with($phone, '9') && strlen($phone) === 9) {
            return '+963' . $phone;
        }

        return $phone;
    }

    /**
     * Check if two phone numbers match after normalization.
     * 
     * @param string $phone1
     * @param string $phone2
     * @return bool
     */
    public function isMatch(string $phone1, string $phone2): bool
    {
        return $this->normalize($phone1) === $this->normalize($phone2);
    }
}
