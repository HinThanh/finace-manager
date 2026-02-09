<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Budget extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'category_id',
        'amount',
        'period',
        'start_date',
        'end_date',
        'notify_at_percent',
        'is_active',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'start_date' => 'date',
        'end_date' => 'date',
        'is_active' => 'boolean',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function getSpentAmountAttribute()
    {
        $endDate = $this->end_date ?? now();

        return Transaction::where('user_id', $this->user_id)
            ->where('category_id', $this->category_id)
            ->where('type', 'expense')
            ->whereBetween('transaction_date', [$this->start_date, $endDate])
            ->sum('amount');
    }

    public function getRemainingAmountAttribute()
    {
        return max(0, $this->amount - $this->spent_amount);
    }

    public function getSpentPercentAttribute()
    {
        if ($this->amount == 0)
            return 0;
        return round(($this->spent_amount / $this->amount) * 100, 2);
    }

    public function isOverBudget(): bool
    {
        return $this->spent_amount > $this->amount;
    }

    public function shouldNotify(): bool
    {
        return $this->spent_percent >= $this->notify_at_percent;
    }
}
