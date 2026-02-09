<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Wallet;
use App\Models\Transfer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class WalletController extends Controller
{
    public function index(Request $request)
    {
        $wallets = $request->user()->wallets()
            ->orderBy('is_default', 'desc')
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $wallets
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'sometimes|in:cash,bank,e_wallet,credit_card,other',
            'balance' => 'sometimes|numeric|min:0',
            'icon' => 'sometimes|string|max:100',
            'color' => 'sometimes|string|max:20',
        ]);

        $wallet = $request->user()->wallets()->create([
            'name' => $request->name,
            'type' => $request->type ?? 'cash',
            'balance' => $request->balance ?? 0,
            'icon' => $request->icon ?? '💰',
            'color' => $request->color ?? '#10b981',
            'is_default' => false,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Tạo ví thành công',
            'data' => $wallet
        ], 201);
    }

    public function show(Wallet $wallet)
    {
        $this->authorize('view', $wallet);

        $wallet->load([
            'transactions' => function ($query) {
                $query->orderBy('transaction_date', 'desc')->limit(10);
            }
        ]);

        return response()->json([
            'success' => true,
            'data' => $wallet
        ]);
    }

    public function update(Request $request, Wallet $wallet)
    {
        $this->authorize('update', $wallet);

        $request->validate([
            'name' => 'sometimes|string|max:255',
            'type' => 'sometimes|in:cash,bank,e_wallet,credit_card,other',
            'icon' => 'sometimes|string|max:100',
            'color' => 'sometimes|string|max:20',
        ]);

        $wallet->update($request->only(['name', 'type', 'icon', 'color']));

        return response()->json([
            'success' => true,
            'message' => 'Cập nhật ví thành công',
            'data' => $wallet
        ]);
    }

    public function destroy(Wallet $wallet)
    {
        $this->authorize('delete', $wallet);

        if ($wallet->is_default) {
            return response()->json([
                'success' => false,
                'message' => 'Không thể xoá ví mặc định'
            ], 403);
        }

        if ($wallet->transactions()->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Không thể xoá ví đã có giao dịch'
            ], 400);
        }

        $wallet->delete();

        return response()->json([
            'success' => true,
            'message' => 'Xoá ví thành công'
        ]);
    }

    public function transfer(Request $request)
    {
        $request->validate([
            'from_wallet_id' => 'required|exists:wallets,id',
            'to_wallet_id' => 'required|exists:wallets,id|different:from_wallet_id',
            'amount' => 'required|numeric|min:1',
            'description' => 'nullable|string|max:500',
            'transfer_date' => 'sometimes|date',
        ]);

        $fromWallet = Wallet::findOrFail($request->from_wallet_id);
        $toWallet = Wallet::findOrFail($request->to_wallet_id);

        $this->authorize('update', $fromWallet);
        $this->authorize('update', $toWallet);

        if ($fromWallet->balance < $request->amount) {
            return response()->json([
                'success' => false,
                'message' => 'Số dư ví không đủ'
            ], 400);
        }

        DB::transaction(function () use ($request, $fromWallet, $toWallet) {
            Transfer::create([
                'user_id' => $request->user()->id,
                'from_wallet_id' => $fromWallet->id,
                'to_wallet_id' => $toWallet->id,
                'amount' => $request->amount,
                'description' => $request->description,
                'transfer_date' => $request->transfer_date ?? now()->toDateString(),
            ]);

            $fromWallet->decrement('balance', $request->amount);
            $toWallet->increment('balance', $request->amount);
        });

        return response()->json([
            'success' => true,
            'message' => 'Chuyển tiền thành công',
            'data' => [
                'from_wallet' => $fromWallet->fresh(),
                'to_wallet' => $toWallet->fresh(),
            ]
        ]);
    }

    public function getTotalBalance(Request $request)
    {
        $totalBalance = $request->user()->wallets()->sum('balance');

        return response()->json([
            'success' => true,
            'data' => [
                'total_balance' => $totalBalance
            ]
        ]);
    }
}
