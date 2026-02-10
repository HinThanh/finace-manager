<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Budget;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class BudgetController extends Controller
{
    #[OA\Get(
        path: "/api/budgets",
        summary: "List all active budgets with calculation data",
        security: [["bearerAuth" => []]],
        tags: ["Budgets"],
        responses: [
            new OA\Response(
                response: 200,
                description: "List of budgets with status",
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
        $budgets = $request->user()->budgets()
            ->with('category')
            ->where('is_active', true)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($budget) {
                $budget->spent_amount = $budget->spent_amount;
                $budget->remaining_amount = $budget->remaining_amount;
                $budget->spent_percent = $budget->spent_percent;
                $budget->is_over_budget = $budget->isOverBudget();
                $budget->should_notify = $budget->shouldNotify();
                return $budget;
            });

        return response()->json([
            'success' => true,
            'data' => $budgets
        ]);
    }

    #[OA\Post(
        path: "/api/budgets",
        summary: "Create a new budget for a category",
        security: [["bearerAuth" => []]],
        tags: ["Budgets"],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: "category_id", type: "integer", example: 1),
                    new OA\Property(property: "amount", type: "number", example: 5000000),
                    new OA\Property(property: "period", type: "string", enum: ["daily", "weekly", "monthly", "yearly"], example: "monthly"),
                    new OA\Property(property: "start_date", type: "string", format: "date", example: "2024-03-01"),
                    new OA\Property(property: "end_date", type: "string", format: "date", example: "2024-03-31"),
                    new OA\Property(property: "notify_at_percent", type: "integer", example: 80)
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: "Budget created"),
            new OA\Response(response: 400, description: "Budget already exists for this category")
        ]
    )]
    public function store(Request $request)
    {
        $request->validate([
            'category_id' => 'required|exists:categories,id',
            'amount' => 'required|numeric|min:1',
            'period' => 'sometimes|in:daily,weekly,monthly,yearly',
            'start_date' => 'required|date',
            'end_date' => 'nullable|date|after:start_date',
            'notify_at_percent' => 'sometimes|integer|min:1|max:100',
        ]);

        // Check if budget already exists for this category
        $exists = $request->user()->budgets()
            ->where('category_id', $request->category_id)
            ->where('is_active', true)
            ->exists();

        if ($exists) {
            return response()->json([
                'success' => false,
                'message' => __('budgets.already_exists')
            ], 400);
        }

        $budget = $request->user()->budgets()->create([
            'category_id' => $request->category_id,
            'amount' => $request->amount,
            'period' => $request->period ?? 'monthly',
            'start_date' => $request->start_date,
            'end_date' => $request->end_date,
            'notify_at_percent' => $request->notify_at_percent ?? 80,
            'is_active' => true,
        ]);

        $budget->load('category');

        return response()->json([
            'success' => true,
            'message' => __('budgets.created'),
            'data' => $budget
        ], 201);
    }

    #[OA\Get(
        path: "/api/budgets/{id}",
        summary: "Get budget details",
        security: [["bearerAuth" => []]],
        tags: ["Budgets"],
        parameters: [
            new OA\Parameter(name: "id", in: "path", required: true, schema: new OA\Schema(type: "integer"))
        ],
        responses: [
            new OA\Response(response: 200, description: "Budget details")
        ]
    )]
    public function show(Budget $budget)
    {
        $this->authorize('view', $budget);

        $budget->load('category');
        $budget->spent_amount = $budget->spent_amount;
        $budget->remaining_amount = $budget->remaining_amount;
        $budget->spent_percent = $budget->spent_percent;

        return response()->json([
            'success' => true,
            'data' => $budget
        ]);
    }

    #[OA\Put(
        path: "/api/budgets/{id}",
        summary: "Update budget",
        security: [["bearerAuth" => []]],
        tags: ["Budgets"],
        parameters: [
            new OA\Parameter(name: "id", in: "path", required: true, schema: new OA\Schema(type: "integer"))
        ],
        requestBody: new OA\RequestBody(
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: "amount", type: "number"),
                    new OA\Property(property: "period", type: "string", enum: ["daily", "weekly", "monthly", "yearly"]),
                    new OA\Property(property: "start_date", type: "string", format: "date"),
                    new OA\Property(property: "end_date", type: "string", format: "date"),
                    new OA\Property(property: "notify_at_percent", type: "integer")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: "Budget updated")
        ]
    )]
    public function update(Request $request, Budget $budget)
    {
        $this->authorize('update', $budget);

        $request->validate([
            'amount' => 'sometimes|numeric|min:1',
            'period' => 'sometimes|in:daily,weekly,monthly,yearly',
            'start_date' => 'sometimes|date',
            'end_date' => 'nullable|date|after:start_date',
            'notify_at_percent' => 'sometimes|integer|min:1|max:100',
        ]);

        $budget->update($request->only([
            'amount',
            'period',
            'start_date',
            'end_date',
            'notify_at_percent'
        ]));

        $budget->load('category');

        return response()->json([
            'success' => true,
            'message' => __('budgets.updated'),
            'data' => $budget
        ]);
    }

    #[OA\Delete(
        path: "/api/budgets/{id}",
        summary: "Deactivate budget",
        security: [["bearerAuth" => []]],
        tags: ["Budgets"],
        parameters: [
            new OA\Parameter(name: "id", in: "path", required: true, schema: new OA\Schema(type: "integer"))
        ],
        responses: [
            new OA\Response(response: 200, description: "Budget deactivated")
        ]
    )]
    public function destroy(Budget $budget)
    {
        $this->authorize('delete', $budget);

        $budget->update(['is_active' => false]);

        return response()->json([
            'success' => true,
            'message' => __('budgets.deleted')
        ]);
    }

    #[OA\Get(
        path: "/api/budgets/warnings",
        summary: "Get budgets that have reached notification threshold",
        security: [["bearerAuth" => []]],
        tags: ["Budgets"],
        responses: [
            new OA\Response(
                response: 200,
                description: "List of budget warnings",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "data", type: "array", items: new OA\Items(type: "object"))
                    ]
                )
            )
        ]
    )]
    public function getWarnings(Request $request)
    {
        $warnings = $request->user()->budgets()
            ->with('category')
            ->where('is_active', true)
            ->get()
            ->filter(function ($budget) {
                return $budget->shouldNotify();
            })
            ->map(function ($budget) {
                return [
                    'budget' => $budget,
                    'spent_amount' => $budget->spent_amount,
                    'spent_percent' => $budget->spent_percent,
                    'is_over_budget' => $budget->isOverBudget(),
                ];
            })
            ->values();

        return response()->json([
            'success' => true,
            'data' => $warnings
        ]);
    }
}
