<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('payroll_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->string('month'); // Format: YYYY-MM
            $table->decimal('salary', 10, 2); // Basic salary
            $table->decimal('allowance', 10, 2)->default(0); // Allowances
            $table->decimal('deduction', 10, 2)->default(0); // Deductions
            $table->decimal('net_salary', 10, 2); // Calculated: salary + allowance - deduction
            $table->text('notes')->nullable();
            $table->timestamps();
            
            // Ensure one record per user per month
            $table->unique(['user_id', 'month']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payroll_records');
    }
};

