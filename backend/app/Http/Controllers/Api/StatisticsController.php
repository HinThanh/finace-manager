<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use OpenApi\Attributes as OA;

class StatisticsController extends Controller
{
    #[OA\Get(
        path: "/api/statistics/summary",
        summary: "Get financial summary for a period",
        security: [["bearerAuth" => []]],
        tags: ["Statistics"],
        parameters: [
            new OA\Parameter(name: "period", in: "query", schema: new OA\Schema(type: "string", enum: ["today", "week", "month", "year"], default: "month"))
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: "Financial summary",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "data", type: "object")
                    ]
                )
            )
        ]
    )]
    public function getSummary(Request $request)
    {
        $user = $request->user();
        $period = $request->period ?? 'month';

        $query = $user->transactions();

        // Apply period filter
        $now = Carbon::now();
        switch ($period) {
            case 'today':
                $query->whereDate('transaction_date', $now->toDateString());
                break;
            case 'week':
                $query->whereBetween('transaction_date', [
                    $now->copy()->startOfWeek(),
                    $now->copy()->endOfWeek()
                ]);
                break;
            case 'month':
                $query->whereMonth('transaction_date', $now->month)
                    ->whereYear('transaction_date', $now->year);
                break;
            case 'year':
                $query->whereYear('transaction_date', $now->year);
                break;
        }

        $totalIncome = (clone $query)->where('type', 'income')->sum('amount');
        $totalExpense = (clone $query)->where('type', 'expense')->sum('amount');
        $balance = $totalIncome - $totalExpense;

        $totalBalance = $user->wallets()->sum('balance');
        $transactionCount = (clone $query)->count();

        return response()->json([
            'success' => true,
            'data' => [
                'period' => $period,
                'total_income' => $totalIncome,
                'total_expense' => $totalExpense,
                'net_balance' => $balance,
                'total_wallet_balance' => $totalBalance,
                'transaction_count' => $transactionCount,
            ]
        ]);
    }

    #[OA\Get(
        path: "/api/statistics/by-category",
        summary: "Get expense/income breakdown by category",
        security: [["bearerAuth" => []]],
        tags: ["Statistics"],
        parameters: [
            new OA\Parameter(name: "type", in: "query", schema: new OA\Schema(type: "string", enum: ["income", "expense"], default: "expense")),
            new OA\Parameter(name: "period", in: "query", schema: new OA\Schema(type: "string", enum: ["week", "month", "year"], default: "month"))
        ],
        responses: [
            new OA\Response(response: 200, description: "Category breakdown")
        ]
    )]
    public function getByCategory(Request $request)
    {
        $user = $request->user();
        $type = $request->type ?? 'expense';
        $period = $request->period ?? 'month';

        $query = $user->transactions()
            ->where('type', $type)
            ->with('category');

        // Apply period filter
        $now = Carbon::now();
        switch ($period) {
            case 'week':
                $query->whereBetween('transaction_date', [
                    $now->copy()->startOfWeek(),
                    $now->copy()->endOfWeek()
                ]);
                break;
            case 'month':
                $query->whereMonth('transaction_date', $now->month)
                    ->whereYear('transaction_date', $now->year);
                break;
            case 'year':
                $query->whereYear('transaction_date', $now->year);
                break;
        }

        $data = $query->select('category_id', DB::raw('SUM(amount) as total'))
            ->groupBy('category_id')
            ->get()
            ->map(function ($item) {
                return [
                    'category' => $item->category,
                    'total' => $item->total,
                ];
            });

        $totalAmount = $data->sum('total');

        $dataWithPercent = $data->map(function ($item) use ($totalAmount) {
            $item['percent'] = $totalAmount > 0
                ? round(($item['total'] / $totalAmount) * 100, 2)
                : 0;
            return $item;
        })->sortByDesc('total')->values();

        return response()->json([
            'success' => true,
            'data' => [
                'type' => $type,
                'period' => $period,
                'total' => $totalAmount,
                'categories' => $dataWithPercent,
            ]
        ]);
    }

    #[OA\Get(
        path: "/api/statistics/by-period",
        summary: "Get income/expense trend over time",
        security: [["bearerAuth" => []]],
        tags: ["Statistics"],
        parameters: [
            new OA\Parameter(name: "group_by", in: "query", schema: new OA\Schema(type: "string", enum: ["day", "week", "month"], default: "day")),
            new OA\Parameter(name: "type", in: "query", schema: new OA\Schema(type: "string", enum: ["income", "expense"])),
            new OA\Parameter(name: "limit", in: "query", schema: new OA\Schema(type: "integer", default: 30))
        ],
        responses: [
            new OA\Response(response: 200, description: "Trend data")
        ]
    )]
    public function getByPeriod(Request $request)
    {
        $user = $request->user();
        $groupBy = $request->group_by ?? 'day'; // day, week, month
        $type = $request->type; // income, expense, or null for both
        $limit = $request->limit ?? 30;

        $now = Carbon::now();

        switch ($groupBy) {
            case 'day':
                $startDate = $now->copy()->subDays($limit);
                $dateFormat = '%Y-%m-%d';
                break;
            case 'week':
                $startDate = $now->copy()->subWeeks($limit);
                $dateFormat = '%Y-%u';
                break;
            case 'month':
                $startDate = $now->copy()->subMonths($limit);
                $dateFormat = '%Y-%m';
                break;
            default:
                $startDate = $now->copy()->subDays(30);
                $dateFormat = '%Y-%m-%d';
        }

        $query = $user->transactions()
            ->where('transaction_date', '>=', $startDate);

        if ($type) {
            $query->where('type', $type);
        }

        $data = $query->select(
            DB::raw("DATE_FORMAT(transaction_date, '{$dateFormat}') as period"),
            'type',
            DB::raw('SUM(amount) as total')
        )
            ->groupBy('period', 'type')
            ->orderBy('period')
            ->get()
            ->groupBy('period')
            ->map(function ($items, $period) {
                $income = $items->where('type', 'income')->sum('total');
                $expense = $items->where('type', 'expense')->sum('total');
                return [
                    'period' => $period,
                    'income' => $income,
                    'expense' => $expense,
                    'net' => $income - $expense,
                ];
            })
            ->values();

        return response()->json([
            'success' => true,
            'data' => [
                'group_by' => $groupBy,
                'periods' => $data,
            ]
        ]);
    }

    #[OA\Get(
        path: "/api/statistics/top-expenses",
        summary: "Get top expense categories",
        security: [["bearerAuth" => []]],
        tags: ["Statistics"],
        parameters: [
            new OA\Parameter(name: "limit", in: "query", schema: new OA\Schema(type: "integer", default: 5)),
            new OA\Parameter(name: "period", in: "query", schema: new OA\Schema(type: "string", enum: ["week", "month", "year"], default: "month"))
        ],
        responses: [
            new OA\Response(response: 200, description: "Top expense categories")
        ]
    )]
    public function getTopExpenseCategories(Request $request)
    {
        $user = $request->user();
        $limit = $request->limit ?? 5;
        $period = $request->period ?? 'month';

        $now = Carbon::now();
        $query = $user->transactions()->where('type', 'expense');

        switch ($period) {
            case 'week':
                $query->whereBetween('transaction_date', [
                    $now->copy()->startOfWeek(),
                    $now->copy()->endOfWeek()
                ]);
                break;
            case 'month':
                $query->whereMonth('transaction_date', $now->month)
                    ->whereYear('transaction_date', $now->year);
                break;
            case 'year':
                $query->whereYear('transaction_date', $now->year);
                break;
        }

        $topCategories = $query
            ->select('category_id', DB::raw('SUM(amount) as total'))
            ->groupBy('category_id')
            ->orderByDesc('total')
            ->limit($limit)
            ->with('category')
            ->get()
            ->map(function ($item) {
                return [
                    'category' => $item->category,
                    'total' => $item->total,
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $topCategories
        ]);
    }
}
