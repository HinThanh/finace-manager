<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\Wallet;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TransactionController extends Controller
{
    public function index(Request $request)
    {
        $query = $request->user()->transactions()->with(['category', 'wallet']);

        // Filter by type
        if ($request->has('type')) {
            $query->ofType($request->type);
        }

        // Filter by category
        if ($request->has('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        // Filter by wallet
        if ($request->has('wallet_id')) {
            $query->where('wallet_id', $request->wallet_id);
        }

        // Filter by date range
        if ($request->has('start_date') && $request->has('end_date')) {
            $query->inDateRange($request->start_date, $request->end_date);
        }

        // Filter by period
        if ($request->has('period')) {
            $query->inPeriod($request->period);
        }

        // Search by description
        if ($request->has('search')) {
            $query->where('description', 'like', '%' . $request->search . '%');
        }

        $transactions = $query->orderBy('transaction_date', 'desc')
            ->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 20);

        return response()->json([
            'success' => true,
            'data' => $transactions
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'wallet_id' => 'required|exists:wallets,id',
            'category_id' => 'required|exists:categories,id',
            'type' => 'required|in:income,expense',
            'amount' => 'required|numeric|min:1',
            'description' => 'nullable|string|max:500',
            'transaction_date' => 'required|date',
        ]);

        $wallet = Wallet::findOrFail($request->wallet_id);
        $this->authorize('update', $wallet);

        $transaction = DB::transaction(function () use ($request, $wallet) {
            $transaction = $request->user()->transactions()->create([
                'wallet_id' => $request->wallet_id,
                'category_id' => $request->category_id,
                'type' => $request->type,
                'amount' => $request->amount,
                'description' => $request->description,
                'transaction_date' => $request->transaction_date,
            ]);

            // Update wallet balance
            if ($request->type === 'income') {
                $wallet->increment('balance', $request->amount);
            } else {
                $wallet->decrement('balance', $request->amount);
            }

            return $transaction;
        });

        $transaction->load(['category', 'wallet']);

        return response()->json([
            'success' => true,
            'message' => 'Tạo giao dịch thành công',
            'data' => $transaction
        ], 201);
    }

    public function show(Transaction $transaction)
    {
        $this->authorize('view', $transaction);

        $transaction->load(['category', 'wallet']);

        return response()->json([
            'success' => true,
            'data' => $transaction
        ]);
    }

    public function update(Request $request, Transaction $transaction)
    {
        $this->authorize('update', $transaction);

        $request->validate([
            'wallet_id' => 'sometimes|exists:wallets,id',
            'category_id' => 'sometimes|exists:categories,id',
            'type' => 'sometimes|in:income,expense',
            'amount' => 'sometimes|numeric|min:1',
            'description' => 'nullable|string|max:500',
            'transaction_date' => 'sometimes|date',
        ]);

        $oldWallet = $transaction->wallet;
        $oldType = $transaction->type;
        $oldAmount = $transaction->amount;

        DB::transaction(function () use ($request, $transaction, $oldWallet, $oldType, $oldAmount) {
            // Revert old transaction
            if ($oldType === 'income') {
                $oldWallet->decrement('balance', $oldAmount);
            } else {
                $oldWallet->increment('balance', $oldAmount);
            }

            // Update transaction
            $transaction->update($request->only([
                'wallet_id',
                'category_id',
                'type',
                'amount',
                'description',
                'transaction_date'
            ]));

            // Apply new transaction
            $newWallet = $transaction->wallet()->first();
            $newType = $transaction->type;
            $newAmount = $transaction->amount;

            if ($newType === 'income') {
                $newWallet->increment('balance', $newAmount);
            } else {
                $newWallet->decrement('balance', $newAmount);
            }
        });

        $transaction->load(['category', 'wallet']);

        return response()->json([
            'success' => true,
            'message' => 'Cập nhật giao dịch thành công',
            'data' => $transaction
        ]);
    }

    public function destroy(Transaction $transaction)
    {
        $this->authorize('delete', $transaction);

        DB::transaction(function () use ($transaction) {
            $wallet = $transaction->wallet;

            // Revert transaction
            if ($transaction->type === 'income') {
                $wallet->decrement('balance', $transaction->amount);
            } else {
                $wallet->increment('balance', $transaction->amount);
            }

            $transaction->delete();
        });

        return response()->json([
            'success' => true,
            'message' => 'Xoá giao dịch thành công'
        ]);
    }

    public function getRecent(Request $request)
    {
        $transactions = $request->user()->transactions()
            ->with(['category', 'wallet'])
            ->orderBy('transaction_date', 'desc')
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $transactions
        ]);
    }
}
