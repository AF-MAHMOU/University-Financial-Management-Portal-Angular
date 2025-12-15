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
        Schema::create('general_invoice_student', function (Blueprint $table) {
            $table->id();
            $table->foreignId('general_invoice_id')->constrained('fee_invoices')->onDelete('cascade');
            $table->foreignId('student_id')->constrained('users')->onDelete('cascade');
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
            
            // Ensure a student can only be marked as paid once per general invoice
            $table->unique(['general_invoice_id', 'student_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('general_invoice_student');
    }
};

