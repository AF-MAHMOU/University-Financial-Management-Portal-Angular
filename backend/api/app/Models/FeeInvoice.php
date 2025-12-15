<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FeeInvoice extends Model
{
    use HasFactory;

    protected $fillable = [
        'code',
        'description',
        'amount',
        'status',
        'date',
        'is_general',
        'student_id',
        'paid_date',
        'payment_method_id',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'date' => 'date',
            'paid_date' => 'date',
            'is_general' => 'boolean',
        ];
    }

    /**
     * Get the student that owns the invoice (for student-specific invoices).
     */
    public function student()
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    /**
     * Get the payment method used for this invoice.
     */
    public function paymentMethod()
    {
        return $this->belongsTo(PaymentMethod::class);
    }

    /**
     * Get the students who have paid this general invoice.
     */
    public function paidStudents()
    {
        return $this->belongsToMany(User::class, 'general_invoice_student', 'general_invoice_id', 'student_id')
            ->withPivot('paid_at')
            ->withTimestamps();
    }
}

