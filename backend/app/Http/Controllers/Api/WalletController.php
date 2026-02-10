<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Wallet;
use App\Models\Transfer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use OpenApi\Attributes as OA;

class WalletController extends Controller
{
    #[OA\Get(
        path: "/api/wallets",
        summary: "List all user wallets",
        security: [["bearerAuth" => []]],
        tags: ["Wallets"],
        responses: [
            new OA\Response(
                response: 200,
                description: "List of wallets",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "data", type: "array", items: new OA\Items(type: "object"))
                    ]
                )
            )
        ]
    )]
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

    #[OA\Post(
        path: "/api/wallets",
        summary: "Create a new wallet",
        security: [["bearerAuth" => []]],
        tags: ["Wallets"],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: "name", type: "string", example: "Savings"),
                    new OA\Property(property: "type", type: "string", enum: ["cash", "bank", "e_wallet", "credit_card", "other"], example: "bank"),
                    new OA\Property(property: "balance", type: "number", example: 1000000),
                    new OA\Property(property: "icon", type: "string", example: "🏦"),
                    new OA\Property(property: "color", type: "string", example: "#4f46e5")
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 201,
                description: "Wallet created",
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
            'message' => __('wallets.created'),
            'data' => $wallet
        ], 201);
    }

    #[OA\Get(
        path: "/api/wallets/{id}",
        summary: "Get wallet details",
        security: [["bearerAuth" => []]],
        tags: ["Wallets"],
        parameters: [
            new OA\Parameter(name: "id", in: "path", required: true, schema: new OA\Schema(type: "integer"))
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: "Wallet details",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "data", type: "object")
                    ]
                )
            )
        ]
    )]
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

    #[OA\Put(
        path: "/api/wallets/{id}",
        summary: "Update wallet",
        security: [["bearerAuth" => []]],
        tags: ["Wallets"],
        parameters: [
            new OA\Parameter(name: "id", in: "path", required: true, schema: new OA\Schema(type: "integer"))
        ],
        requestBody: new OA\RequestBody(
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: "name", type: "string", example: "New Name"),
                    new OA\Property(property: "type", type: "string", enum: ["cash", "bank", "e_wallet", "credit_card", "other"]),
                    new OA\Property(property: "icon", type: "string"),
                    new OA\Property(property: "color", type: "string")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: "Wallet updated")
        ]
    )]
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
            'message' => __('wallets.updated'),
            'data' => $wallet
        ]);
    }

    #[OA\Delete(
        path: "/api/wallets/{id}",
        summary: "Delete wallet",
        security: [["bearerAuth" => []]],
        tags: ["Wallets"],
        parameters: [
            new OA\Parameter(name: "id", in: "path", required: true, schema: new OA\Schema(type: "integer"))
        ],
        responses: [
            new OA\Response(response: 200, description: "Wallet deleted"),
            new OA\Response(response: 403, description: "Cannot delete default wallet")
        ]
    )]
    public function destroy(Wallet $wallet)
    {
        $this->authorize('delete', $wallet);

        if ($wallet->is_default) {
            return response()->json([
                'success' => false,
                'message' => __('wallets.cannot_delete_default')
            ], 403);
        }

        if ($wallet->transactions()->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => __('wallets.cannot_delete_with_transactions')
            ], 400);
        }

        $wallet->delete();

        return response()->json([
            'success' => true,
            'message' => __('wallets.deleted')
        ]);
    }

    #[OA\Post(
        path: "/api/wallets/transfer",
        summary: "Transfer money between wallets",
        security: [["bearerAuth" => []]],
        tags: ["Wallets"],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: "from_wallet_id", type: "integer", example: 1),
                    new OA\Property(property: "to_wallet_id", type: "integer", example: 2),
                    new OA\Property(property: "amount", type: "number", example: 50000),
                    new OA\Property(property: "description", type: "string", example: "Transfer to savings"),
                    new OA\Property(property: "transfer_date", type: "string", format: "date")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: "Transfer successful")
        ]
    )]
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
                'message' => __('wallets.insufficient_balance')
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
            'message' => __('wallets.transfer_success'),
            'data' => [
                'from_wallet' => $fromWallet->fresh(),
                'to_wallet' => $toWallet->fresh(),
            ]
        ]);
    }

    #[OA\Get(
        path: "/api/wallets/total-balance",
        summary: "Get total balance across all wallets",
        security: [["bearerAuth" => []]],
        tags: ["Wallets"],
        responses: [
            new OA\Response(
                response: 200,
                description: "Total balance",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "data", type: "object", properties: [
                            new OA\Property(property: "total_balance", type: "number")
                        ])
                    ]
                )
            )
        ]
    )]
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
