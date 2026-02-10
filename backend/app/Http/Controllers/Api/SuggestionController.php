<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\Budget;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class SuggestionController extends Controller
{
    /**
     * Get smart spending suggestions based on user's financial data
     */
    public function getSuggestions(Request $request)
    {
        $user = $request->user();
        $locale = $request->header('Accept-Language', 'vi');
        $suggestions = [];

        // 1. Check for categories with spending increase
        $currentMonth = Carbon::now()->startOfMonth();
        $lastMonth = Carbon::now()->subMonth()->startOfMonth();

        $currentSpending = $user->transactions()
            ->where('type', 'expense')
            ->where('transaction_date', '>=', $currentMonth)
            ->select('category_id', DB::raw('SUM(amount) as total'))
            ->groupBy('category_id')
            ->pluck('total', 'category_id');

        $lastSpending = $user->transactions()
            ->where('type', 'expense')
            ->whereBetween('transaction_date', [$lastMonth, $currentMonth])
            ->select('category_id', DB::raw('SUM(amount) as total'))
            ->groupBy('category_id')
            ->pluck('total', 'category_id');

        foreach ($currentSpending as $catId => $currentTotal) {
            $lastTotal = $lastSpending[$catId] ?? 0;
            if ($lastTotal > 0 && $currentTotal > $lastTotal * 1.3) {
                $category = \App\Models\Category::find($catId);
                $percent = round((($currentTotal - $lastTotal) / $lastTotal) * 100);
                $suggestions[] = [
                    'type' => 'spending_increase',
                    'icon' => '📈',
                    'color' => '#ef4444',
                    'category' => $category->name ?? '',
                    'percent' => $percent,
                    'message' => $this->getMessage('spending_increase', $locale, [
                        'category' => $category->name ?? '',
                        'percent' => $percent
                    ]),
                ];
            }
        }

        // 2. Check for over-budget categories
        $budgets = $user->budgets()
            ->with('category')
            ->where('is_active', true)
            ->get();

        foreach ($budgets as $budget) {
            $spentPercent = $budget->spent_percent;
            if ($spentPercent >= 80) {
                $suggestions[] = [
                    'type' => 'over_budget',
                    'icon' => '⚠️',
                    'color' => $spentPercent >= 100 ? '#ef4444' : '#f59e0b',
                    'category' => $budget->category->name ?? '',
                    'percent' => round($spentPercent),
                    'message' => $this->getMessage(
                        $spentPercent >= 100 ? 'over_budget' : 'near_budget',
                        $locale,
                        [
                            'category' => $budget->category->name ?? '',
                            'percent' => round($spentPercent)
                        ]
                    ),
                ];
            }
        }

        // 3. Check saving rate trend
        $totalIncome = $user->transactions()
            ->where('type', 'income')
            ->where('transaction_date', '>=', $currentMonth)
            ->sum('amount');

        $totalExpense = $user->transactions()
            ->where('type', 'expense')
            ->where('transaction_date', '>=', $currentMonth)
            ->sum('amount');

        if ($totalIncome > 0) {
            $savingRate = round((($totalIncome - $totalExpense) / $totalIncome) * 100);
            if ($savingRate < 20) {
                $suggestions[] = [
                    'type' => 'low_savings',
                    'icon' => '💰',
                    'color' => '#f59e0b',
                    'percent' => $savingRate,
                    'message' => $this->getMessage('low_savings', $locale, ['percent' => $savingRate]),
                ];
            } elseif ($savingRate >= 30) {
                $suggestions[] = [
                    'type' => 'good_savings',
                    'icon' => '🎉',
                    'color' => '#10b981',
                    'percent' => $savingRate,
                    'message' => $this->getMessage('good_savings', $locale, ['percent' => $savingRate]),
                ];
            }
        }

        // 4. Check for inactive/no-transaction days
        $daysSinceLastTransaction = $user->transactions()
            ->latest('transaction_date')
            ->first();

        if ($daysSinceLastTransaction) {
            $daysDiff = Carbon::parse($daysSinceLastTransaction->transaction_date)->diffInDays(now());
            if ($daysDiff >= 3) {
                $suggestions[] = [
                    'type' => 'no_tracking',
                    'icon' => '📝',
                    'color' => '#6366f1',
                    'days' => $daysDiff,
                    'message' => $this->getMessage('no_tracking', $locale, ['days' => $daysDiff]),
                ];
            }
        }

        return response()->json([
            'success' => true,
            'data' => $suggestions,
        ]);
    }

    private function getMessage(string $type, string $locale, array $params): string
    {
        $messages = [
            'spending_increase' => [
                'vi' => "Chi tiêu cho {category} tăng {percent}% so với tháng trước. Hãy cân nhắc cắt giảm.",
                'en' => "Spending on {category} increased by {percent}% compared to last month. Consider reducing.",
                'ja' => "{category}の支出が先月より{percent}%増加しました。削減を検討してください。",
            ],
            'over_budget' => [
                'vi' => "Bạn đã chi vượt ngân sách {category} ({percent}%). Hãy kiểm soát chi tiêu.",
                'en' => "You've exceeded the {category} budget ({percent}%). Control your spending.",
                'ja' => "{category}の予算を超過しました（{percent}%）。支出を管理してください。",
            ],
            'near_budget' => [
                'vi' => "{category} đã sử dụng {percent}% ngân sách. Hãy tiết kiệm hơn.",
                'en' => "{category} has used {percent}% of its budget. Try to save more.",
                'ja' => "{category}は予算の{percent}%を使用しました。節約を心がけましょう。",
            ],
            'low_savings' => [
                'vi' => "Tỷ lệ tiết kiệm tháng này chỉ {percent}%. Mục tiêu tối thiểu nên là 20%.",
                'en' => "Your savings rate this month is only {percent}%. Aim for at least 20%.",
                'ja' => "今月の貯蓄率はわずか{percent}%です。最低20%を目指しましょう。",
            ],
            'good_savings' => [
                'vi' => "Tuyệt vời! Bạn đang tiết kiệm được {percent}% thu nhập. Tiếp tục phát huy!",
                'en' => "Great job! You're saving {percent}% of your income. Keep it up!",
                'ja' => "素晴らしい！収入の{percent}%を貯蓄しています。この調子で頑張りましょう！",
            ],
            'no_tracking' => [
                'vi' => "Bạn chưa ghi chép giao dịch trong {days} ngày qua. Đừng quên cập nhật nhé!",
                'en' => "You haven't logged any transactions in {days} days. Don't forget to track!",
                'ja' => "{days}日間取引を記録していません。記録をお忘れなく！",
            ],
        ];

        $template = $messages[$type][$locale] ?? $messages[$type]['vi'] ?? '';

        foreach ($params as $key => $value) {
            $template = str_replace("{{$key}}", $value, $template);
        }

        return $template;
    }
}
