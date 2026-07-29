<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class SecurityDemoSeeder extends Seeder
{
    public function run(): void
    {
        $this->command?->warn('SecurityDemoSeeder is disabled: the application must display real database records only.');
    }
}
