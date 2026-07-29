<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class NotificationSeeder extends Seeder
{
    public function run(): void
    {
        $this->command?->warn('NotificationSeeder is disabled: notifications must come from real system events only.');
    }
}
