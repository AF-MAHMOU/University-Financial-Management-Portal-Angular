<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PayrollRecord extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'month',
        'salary',
        'allowance',
        'deduction',
        'net_salary',
        'notes',
    ];

    protected $casts = [
        'salary' => 'decimal:2',
        'allowance' => 'decimal:2',
        'deduction' => 'decimal:2',
        'net_salary' => 'decimal:2',
    ];

    /**
     * Get the user that owns the payroll record.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Calculate and set net salary before saving.
     */
    protected static function boot()
    {
        parent::boot();

        static::saving(function ($record) {
            $record->net_salary = $record->salary + $record->allowance - $record->deduction;
        });
    }
}

