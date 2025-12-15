<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Check if admin already exists
        $adminExists = User::where('username', 'admin')->orWhere('email', 'admin@university.edu')->exists();
        
        if (!$adminExists) {
            User::create([
                'username' => 'admin',
                'name' => 'System Administrator',
                'email' => 'admin@university.edu',
                'password' => Hash::make('admin123'), // Change this password after first login!
                'role' => 'admin',
                'status' => 'approved',
                'preferences' => null,
                'picture' => null,
            ]);
            
            $this->command->info('Admin user created successfully!');
            $this->command->info('Username: admin');
            $this->command->info('Email: admin@university.edu');
            $this->command->warn('Password: admin123 (Please change this after first login!)');
        } else {
            $this->command->warn('Admin user already exists. Skipping...');
        }
    }
}

