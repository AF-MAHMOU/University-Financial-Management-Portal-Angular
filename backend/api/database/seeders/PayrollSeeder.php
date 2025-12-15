<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\PayrollRecord;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class PayrollSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Check if accounting users already exist
        $accountingUsersExist = User::where('role', 'accounting')->count() > 0;
        
        if (!$accountingUsersExist) {
            // Create accounting staff users
            $accounting1 = User::create([
                'username' => 'ahmed.fathy',
                'name' => 'Ahmed Fathy',
                'email' => 'ahmed.fathy@university.edu',
                'password' => Hash::make('password123'),
                'role' => 'accounting',
                'status' => 'approved',
            ]);

            $accounting2 = User::create([
                'username' => 'sara.ali',
                'name' => 'Sara Ali',
                'email' => 'sara.ali@university.edu',
                'password' => Hash::make('password123'),
                'role' => 'accounting',
                'status' => 'approved',
            ]);

            $accounting3 = User::create([
                'username' => 'mostafa.hassan',
                'name' => 'Mostafa Hassan',
                'email' => 'mostafa.hassan@university.edu',
                'password' => Hash::make('password123'),
                'role' => 'accounting',
                'status' => 'approved',
            ]);

            // Create payroll records for current month
            $currentMonth = date('Y-m');
            
            PayrollRecord::create([
                'user_id' => $accounting1->id,
                'month' => $currentMonth,
                'salary' => 15000,
                'allowance' => 3000,
                'deduction' => 500,
            ]);

            PayrollRecord::create([
                'user_id' => $accounting2->id,
                'month' => $currentMonth,
                'salary' => 18000,
                'allowance' => 2500,
                'deduction' => 700,
            ]);

            PayrollRecord::create([
                'user_id' => $accounting3->id,
                'month' => $currentMonth,
                'salary' => 12000,
                'allowance' => 1500,
                'deduction' => 300,
            ]);

            $this->command->info('Payroll data seeded successfully!');
            $this->command->info('Created 3 accounting staff users with payroll records for ' . $currentMonth);
            $this->command->info('All accounting users have password: password123');
        } else {
            $this->command->warn('Accounting users already exist. Skipping...');
        }
    }
}
