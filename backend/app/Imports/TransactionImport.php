<?php

namespace App\Imports;

use App\Models\Transaction;
use App\Models\Category;
use App\Models\Wallet;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use Maatwebsite\Excel\Concerns\WithValidation;
use Illuminate\Support\Facades\Auth;

class TransactionImport implements ToModel, WithHeadingRow, WithValidation
{
    protected $userId;
    protected $categories;
    protected $wallets;

    public function __construct()
    {
        $this->userId = Auth::id();
        $this->categories = Category::where('user_id', $this->userId)->pluck('id', 'name');
        $this->wallets = Wallet::where('user_id', $this->userId)->pluck('id', 'name');
    }

    public function model(array $row)
    {
        // Try to find category by name (any locale heading)
        $categoryName = $row['danh_muc'] ?? $row['category'] ?? $row['カテゴリ'] ?? null;
        $walletName = $row['vi'] ?? $row['wallet'] ?? $row['ウォレット'] ?? null;
        $type = $row['loai'] ?? $row['type'] ?? $row['タイプ'] ?? 'expense';
        $amount = $row['so_tien'] ?? $row['amount'] ?? $row['金額'] ?? 0;
        $date = $row['ngay'] ?? $row['date'] ?? $row['日付'] ?? now()->format('Y-m-d');
        $note = $row['ghi_chu'] ?? $row['note'] ?? $row['メモ'] ?? '';

        // Normalize type
        $typeMap = [
            'thu nhập' => 'income',
            'chi tiêu' => 'expense',
            'income' => 'income',
            'expense' => 'expense',
            '収入' => 'income',
            '支出' => 'expense',
        ];
        $type = $typeMap[strtolower(trim($type))] ?? 'expense';

        // Find or use first category/wallet
        $categoryId = $this->categories[$categoryName] ?? $this->categories->first();
        $walletId = $this->wallets[$walletName] ?? $this->wallets->first();

        if (!$categoryId || !$walletId) {
            return null;
        }

        // Update wallet balance
        $wallet = Wallet::find($walletId);
        if ($wallet) {
            if ($type === 'income') {
                $wallet->increment('balance', $amount);
            } else {
                $wallet->decrement('balance', $amount);
            }
        }

        return new Transaction([
            'user_id' => $this->userId,
            'wallet_id' => $walletId,
            'category_id' => $categoryId,
            'type' => $type,
            'amount' => $amount,
            'description' => $note,
            'transaction_date' => $date,
        ]);
    }

    public function rules(): array
    {
        return [];
    }
}
