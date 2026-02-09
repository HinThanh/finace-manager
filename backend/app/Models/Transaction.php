<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Transaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'wallet_id',
        'category_id',
        'type',
        'amount',
        'description',
        'transaction_date',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'transaction_date' => 'date',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function wallet()
    {
        return $this->belongsTo(Wallet::class);
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function scopeOfType($query, $type)
    {
        return $query->where('type', $type);
    }

    public function scopeInDateRange($query, $startDate, $endDate)
    {
        return $query->whereBetween('transaction_date', [$startDate, $endDate]);
    }

    public function scopeInPeriod($query, $period)
    {
        $now = now();
        return match ($period) {
            'today' => $query->whereDate('transaction_date', $now->toDateString()),
            'week' => $query->whereBetween('transaction_date', [$now->startOfWeek(), $now->endOfWeek()]),
            'month' => $query->whereMonth('transaction_date', $now->month)->whereYear('transaction_date', $now->year),
            'year' => $query->whereYear('transaction_date', $now->year),
            default => $query,
        };
    }
}
