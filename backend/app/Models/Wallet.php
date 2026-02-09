<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Wallet extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'name',
        'type',
        'balance',
        'icon',
        'color',
        'is_default',
    ];

    protected $casts = [
        'balance' => 'decimal:2',
        'is_default' => 'boolean',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function transactions()
    {
        return $this->hasMany(Transaction::class);
    }

    public function transfersFrom()
    {
        return $this->hasMany(Transfer::class, 'from_wallet_id');
    }

    public function transfersTo()
    {
        return $this->hasMany(Transfer::class, 'to_wallet_id');
    }

    public function updateBalance()
    {
        $income = $this->transactions()->where('type', 'income')->sum('amount');
        $expense = $this->transactions()->where('type', 'expense')->sum('amount');
        $transferIn = $this->transfersTo()->sum('amount');
        $transferOut = $this->transfersFrom()->sum('amount');

        $this->balance = $income - $expense + $transferIn - $transferOut;
        $this->save();
    }
}
