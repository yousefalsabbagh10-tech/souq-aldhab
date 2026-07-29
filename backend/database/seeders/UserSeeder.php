<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $this->command?->warn('UserSeeder is disabled: create operational users explicitly instead of seeding demo users.');
    }
}
