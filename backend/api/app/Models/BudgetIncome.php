<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BudgetIncome extends Model
{
    use HasFactory;

    protected $fillable = [
        'description',
        'amount',
        'date',
        'created_by',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'date' => 'date',
    ];

    /**
     * Get the user who created this income record.
     */
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}

