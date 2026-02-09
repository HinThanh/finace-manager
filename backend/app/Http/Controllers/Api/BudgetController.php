<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Budget;
use Illuminate\Http\Request;

class BudgetController extends Controller
{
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
                'message' => 'Đã tồn tại ngân sách cho danh mục này'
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
            'message' => 'Tạo ngân sách thành công',
            'data' => $budget
        ], 201);
    }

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
            'message' => 'Cập nhật ngân sách thành công',
            'data' => $budget
        ]);
    }

    public function destroy(Budget $budget)
    {
        $this->authorize('delete', $budget);

        $budget->update(['is_active' => false]);

        return response()->json([
            'success' => true,
            'message' => 'Xoá ngân sách thành công'
        ]);
    }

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
