<?php
namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Admin
        User::create([
            'name'     => 'Admin',
            'email'    => 'admin@test.com',
            'password' => Hash::make('password'),
            'role'     => 'admin',
        ]);

        // Client
        User::create([
            'name'     => 'Client Test',
            'email'    => 'client@test.com',
            'password' => Hash::make('password'),
            'role'     => 'client',
        ]);
    }
}