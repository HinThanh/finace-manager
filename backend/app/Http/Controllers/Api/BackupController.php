<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BackupController extends Controller
{
    /**
     * Export all user data as JSON backup
     */
    public function exportData(Request $request)
    {
        $user = $request->user();

        $data = [
            'exported_at' => now()->toISOString(),
            'user' => [
                'name' => $user->name,
                'email' => $user->email,
            ],
            'categories' => $user->categories()->get()->toArray(),
            'wallets' => $user->wallets()->get()->toArray(),
            'transactions' => $user->transactions()->with(['category', 'wallet'])->get()->map(function ($tx) {
                return [
                    'type' => $tx->type,
                    'amount' => $tx->amount,
                    'description' => $tx->description,
                    'transaction_date' => $tx->transaction_date,
                    'category_name' => $tx->category->name ?? null,
                    'wallet_name' => $tx->wallet->name ?? null,
                ];
            })->toArray(),
            'budgets' => $user->budgets()->with('category')->get()->map(function ($budget) {
                return [
                    'amount' => $budget->amount,
                    'cycle' => $budget->cycle,
                    'start_date' => $budget->start_date,
                    'end_date' => $budget->end_date,
                    'is_active' => $budget->is_active,
                    'notification_threshold' => $budget->notification_threshold,
                    'category_name' => $budget->category->name ?? null,
                ];
            })->toArray(),
            'reminders' => $user->reminders()->get()->toArray(),
        ];

        $fileName = 'backup_' . now()->format('Y-m-d_His') . '.json';

        return response()->json($data)
            ->header('Content-Disposition', "attachment; filename=\"{$fileName}\"")
            ->header('Content-Type', 'application/json');
    }

    /**
     * Import user data from JSON backup
     */
    public function importData(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:json,txt|max:10240',
        ]);

        $content = file_get_contents($request->file('file')->getRealPath());
        $data = json_decode($content, true);

        if (!$data || !isset($data['categories'])) {
            return response()->json([
                'success' => false,
                'message' => __('messages.backup.invalid_file'),
            ], 422);
        }

        $user = $request->user();

        DB::beginTransaction();
        try {
            // Delete existing data
            $user->transactions()->delete();
            $user->budgets()->delete();
            $user->reminders()->delete();
            $user->wallets()->delete();
            $user->categories()->delete();

            // Restore categories
            $categoryMap = [];
            foreach ($data['categories'] as $cat) {
                $newCat = $user->categories()->create([
                    'name' => $cat['name'],
                    'type' => $cat['type'] ?? 'expense',
                    'icon' => $cat['icon'] ?? '📁',
                    'color' => $cat['color'] ?? '#6366f1',
                ]);
                $categoryMap[$cat['name']] = $newCat->id;
                if (isset($cat['id'])) {
                    $categoryMap[$cat['id']] = $newCat->id;
                }
            }

            // Restore wallets
            $walletMap = [];
            foreach ($data['wallets'] as $wallet) {
                $newWallet = $user->wallets()->create([
                    'name' => $wallet['name'],
                    'type' => $wallet['type'] ?? 'cash',
                    'balance' => $wallet['balance'] ?? 0,
                    'icon' => $wallet['icon'] ?? '💰',
                    'color' => $wallet['color'] ?? '#3b82f6',
                    'is_default' => $wallet['is_default'] ?? false,
                ]);
                $walletMap[$wallet['name']] = $newWallet->id;
                if (isset($wallet['id'])) {
                    $walletMap[$wallet['id']] = $newWallet->id;
                }
            }

            // Restore transactions
            if (isset($data['transactions'])) {
                foreach ($data['transactions'] as $tx) {
                    $catId = $categoryMap[$tx['category_name'] ?? ''] ?? $categoryMap[$tx['category_id'] ?? ''] ?? null;
                    $walId = $walletMap[$tx['wallet_name'] ?? ''] ?? $walletMap[$tx['wallet_id'] ?? ''] ?? null;

                    if ($catId && $walId) {
                        $user->transactions()->create([
                            'wallet_id' => $walId,
                            'category_id' => $catId,
                            'type' => $tx['type'],
                            'amount' => $tx['amount'],
                            'description' => $tx['description'] ?? '',
                            'transaction_date' => $tx['transaction_date'],
                        ]);
                    }
                }
            }

            // Restore budgets
            if (isset($data['budgets'])) {
                foreach ($data['budgets'] as $budget) {
                    $catId = $categoryMap[$budget['category_name'] ?? ''] ?? $categoryMap[$budget['category_id'] ?? ''] ?? null;
                    if ($catId) {
                        $user->budgets()->create([
                            'category_id' => $catId,
                            'amount' => $budget['amount'],
                            'cycle' => $budget['cycle'] ?? 'monthly',
                            'start_date' => $budget['start_date'],
                            'end_date' => $budget['end_date'] ?? null,
                            'is_active' => $budget['is_active'] ?? true,
                            'notification_threshold' => $budget['notification_threshold'] ?? 80,
                        ]);
                    }
                }
            }

            // Restore reminders
            if (isset($data['reminders'])) {
                foreach ($data['reminders'] as $reminder) {
                    $user->reminders()->create([
                        'title' => $reminder['title'],
                        'amount' => $reminder['amount'] ?? 0,
                        'frequency' => $reminder['frequency'] ?? 'monthly',
                        'next_reminder_date' => $reminder['next_reminder_date'] ?? now(),
                        'is_active' => $reminder['is_active'] ?? true,
                        'note' => $reminder['note'] ?? '',
                    ]);
                }
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => __('messages.backup.restore_success'),
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => __('messages.backup.restore_error'),
            ], 500);
        }
    }
}
