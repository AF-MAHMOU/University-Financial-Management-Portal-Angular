<?php

namespace Database\Seeders;

use App\Models\Department;
use Illuminate\Database\Seeder;

class DepartmentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Check if departments already exist
        $departmentsExist = Department::count() > 0;
        
        if (!$departmentsExist) {
            Department::create([
                'name' => 'HR',
                'description' => 'Human Resources Department',
                'budget' => 50000,
            ]);

            Department::create([
                'name' => 'IT',
                'description' => 'Information Technology Department',
                'budget' => 100000,
            ]);

            Department::create([
                'name' => 'Finance',
                'description' => 'Finance and Accounting Department',
                'budget' => 75000,
            ]);

            Department::create([
                'name' => 'Admin',
                'description' => 'Administration Department',
                'budget' => 40000,
            ]);

            $this->command->info('Departments seeded successfully!');
            $this->command->info('Created 4 departments: HR, IT, Finance, Admin');
        } else {
            $this->command->warn('Departments already exist. Skipping...');
        }
    }
}

