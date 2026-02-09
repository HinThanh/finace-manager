<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Reminder extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'title',
        'amount',
        'category_id',
        'wallet_id',
        'type',
        'recurrence',
        'next_reminder_date',
        'is_active',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'next_reminder_date' => 'date',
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

    public function wallet()
    {
        return $this->belongsTo(Wallet::class);
    }

    public function updateNextDate()
    {
        $nextDate = match ($this->recurrence) {
            'daily' => $this->next_reminder_date->addDay(),
            'weekly' => $this->next_reminder_date->addWeek(),
            'monthly' => $this->next_reminder_date->addMonth(),
            'yearly' => $this->next_reminder_date->addYear(),
            default => null,
        };

        if ($nextDate) {
            $this->next_reminder_date = $nextDate;
            $this->save();
        } else {
            $this->is_active = false;
            $this->save();
        }
    }

    public function scopeDue($query)
    {
        return $query->where('is_active', true)
            ->whereDate('next_reminder_date', '<=', now()->toDateString());
    }
}
