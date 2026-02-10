<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\Wallet;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use OpenApi\Attributes as OA;

class TransactionController extends Controller
{
    #[OA\Get(
        path: "/api/transactions",
        summary: "List and filter transactions",
        security: [["bearerAuth" => []]],
        tags: ["Transactions"],
        parameters: [
            new OA\Parameter(name: "type", in: "query", schema: new OA\Schema(type: "string", enum: ["income", "expense"])),
            new OA\Parameter(name: "category_id", in: "query", schema: new OA\Schema(type: "integer")),
            new OA\Parameter(name: "wallet_id", in: "query", schema: new OA\Schema(type: "integer")),
            new OA\Parameter(name: "start_date", in: "query", schema: new OA\Schema(type: "string", format: "date")),
            new OA\Parameter(name: "end_date", in: "query", schema: new OA\Schema(type: "string", format: "date")),
            new OA\Parameter(name: "period", in: "query", schema: new OA\Schema(type: "string", enum: ["today", "this_week", "this_month", "this_year"])),
            new OA\Parameter(name: "search", in: "query", schema: new OA\Schema(type: "string")),
            new OA\Parameter(name: "per_page", in: "query", schema: new OA\Schema(type: "integer"))
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: "Paginated transactions",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "data", type: "object")
                    ]
                )
            )
        ]
    )]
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

    #[OA\Post(
        path: "/api/transactions",
        summary: "Create a new transaction",
        security: [["bearerAuth" => []]],
        tags: ["Transactions"],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: "wallet_id", type: "integer", example: 1),
                    new OA\Property(property: "category_id", type: "integer", example: 1),
                    new OA\Property(property: "type", type: "string", enum: ["income", "expense"], example: "expense"),
                    new OA\Property(property: "amount", type: "number", example: 150000),
                    new OA\Property(property: "description", type: "string", example: "Dinner with friends"),
                    new OA\Property(property: "transaction_date", type: "string", format: "date", example: "2024-03-20")
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 201,
                description: "Transaction created",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "data", type: "object")
                    ]
                )
            )
        ]
    )]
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
            'message' => __('transactions.created'),
            'data' => $transaction
        ], 201);
    }

    #[OA\Get(
        path: "/api/transactions/{id}",
        summary: "Get transaction details",
        security: [["bearerAuth" => []]],
        tags: ["Transactions"],
        parameters: [
            new OA\Parameter(name: "id", in: "path", required: true, schema: new OA\Schema(type: "integer"))
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: "Transaction details",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "data", type: "object")
                    ]
                )
            )
        ]
    )]
    public function show(Transaction $transaction)
    {
        $this->authorize('view', $transaction);

        $transaction->load(['category', 'wallet']);

        return response()->json([
            'success' => true,
            'data' => $transaction
        ]);
    }

    #[OA\Put(
        path: "/api/transactions/{id}",
        summary: "Update transaction",
        security: [["bearerAuth" => []]],
        tags: ["Transactions"],
        parameters: [
            new OA\Parameter(name: "id", in: "path", required: true, schema: new OA\Schema(type: "integer"))
        ],
        requestBody: new OA\RequestBody(
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: "wallet_id", type: "integer"),
                    new OA\Property(property: "category_id", type: "integer"),
                    new OA\Property(property: "type", type: "string", enum: ["income", "expense"]),
                    new OA\Property(property: "amount", type: "number"),
                    new OA\Property(property: "description", type: "string"),
                    new OA\Property(property: "transaction_date", type: "string", format: "date")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: "Transaction updated")
        ]
    )]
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
            'message' => __('transactions.updated'),
            'data' => $transaction
        ]);
    }

    #[OA\Delete(
        path: "/api/transactions/{id}",
        summary: "Delete transaction",
        security: [["bearerAuth" => []]],
        tags: ["Transactions"],
        parameters: [
            new OA\Parameter(name: "id", in: "path", required: true, schema: new OA\Schema(type: "integer"))
        ],
        responses: [
            new OA\Response(response: 200, description: "Transaction deleted")
        ]
    )]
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
            'message' => __('transactions.deleted')
        ]);
    }

    #[OA\Get(
        path: "/api/transactions/recent",
        summary: "Get 10 most recent transactions",
        security: [["bearerAuth" => []]],
        tags: ["Transactions"],
        responses: [
            new OA\Response(
                response: 200,
                description: "Recent transactions",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "data", type: "array", items: new OA\Items(type: "object"))
                    ]
                )
            )
        ]
    )]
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
