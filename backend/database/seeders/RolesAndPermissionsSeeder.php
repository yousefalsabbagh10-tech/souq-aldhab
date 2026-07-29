<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RolesAndPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // ── Permissions ─────────────────────────────────────────────
        $permissions = [
            // Reports
            'reports.view', 'reports.create', 'reports.update', 'reports.delete',
            'reports.change_status',

            // Persons
            'persons.view', 'persons.create', 'persons.update', 'persons.delete',

            // Shops
            'shops.view', 'shops.create', 'shops.update', 'shops.delete',

            // Gold Items
            'gold.view', 'gold.create',

            // Investigations
            'investigations.view', 'investigations.create', 'investigations.update',

            // Alerts
            'alerts.view', 'alerts.resolve',

            // Watchlists & Blacklists
            'watchlists.manage', 'blacklists.manage',

            // System
            'system.manage', 'users.manage', 'audit.view',
        ];

        foreach ($permissions as $perm) {
            Permission::firstOrCreate(['name' => $perm, 'guard_name' => 'web']);
        }

        // ── Roles ────────────────────────────────────────────────────

        // 1. Supervisor — full access
        $supervisor = Role::firstOrCreate(['name' => 'supervisor', 'guard_name' => 'web']);
        $supervisor->syncPermissions(Permission::all());

        // 2. Police Officer — operational access
        $police = Role::firstOrCreate(['name' => 'police', 'guard_name' => 'web']);
        $police->syncPermissions([
            'reports.view', 'reports.create', 'reports.update', 'reports.change_status',
            'persons.view', 'persons.create', 'persons.update',
            'shops.view',
            'gold.view', 'gold.create',
            'investigations.view', 'investigations.create', 'investigations.update',
            'alerts.view', 'alerts.resolve',
            'audit.view',
        ]);

        // 3. Shop Owner — limited to submit reports
        $shopOwner = Role::firstOrCreate(['name' => 'shop_owner', 'guard_name' => 'web']);
        $shopOwner->syncPermissions([
            'reports.create', 'reports.view',
            'persons.create',
            'gold.create',
        ]);

        // ── Default Users ────────────────────────────────────────────

        // Admin
        $admin = User::updateOrCreate(
            ['email' => 'admin@souq-aldhab.sy'],
            [
                'name'     => 'المشرف الأمني',
                'password' => Hash::make('Admin@2026!'),
            ]
        );
        $admin->assignRole('supervisor');

        // Police user
        $officer = User::updateOrCreate(
            ['email' => 'officer@souq-aldhab.sy'],
            [
                'name'     => 'عنصر الشرطة',
                'password' => Hash::make('Police@2026!'),
            ]
        );
        $officer->assignRole('police');

        // Operational shop owner account
        $shopUser = User::updateOrCreate(
            ['email' => 'shop@souq-aldhab.sy'],
            [
                'name'     => 'صاحب محل الذهب',
                'password' => Hash::make('Shop@2026!'),
            ]
        );
        $shopUser->assignRole('shop_owner');

        $this->command->info('✅ Roles, permissions, and default users created.');
    }
}
