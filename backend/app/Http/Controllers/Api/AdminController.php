<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Transaction;
use App\Models\Category;
use App\Models\Wallet;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class AdminController extends Controller
{
    /**
     * Get platform statistics overview
     */
    public function dashboard()
    {
        $totalUsers = User::count();
        $totalTransactions = Transaction::count();
        $totalIncome = Transaction::where('type', 'income')->sum('amount');
        $totalExpense = Transaction::where('type', 'expense')->sum('amount');

        // New users this month
        $newUsersThisMonth = User::where('created_at', '>=', Carbon::now()->startOfMonth())->count();

        // Transactions this month
        $txThisMonth = Transaction::where('transaction_date', '>=', Carbon::now()->startOfMonth())->count();

        // Top categories
        $topCategories = Transaction::select('category_id', DB::raw('SUM(amount) as total'), DB::raw('COUNT(*) as count'))
            ->with('category:id,name,icon,color')
            ->where('type', 'expense')
            ->groupBy('category_id')
            ->orderByDesc('total')
            ->limit(5)
            ->get();

        // Recent users
        $recentUsers = User::latest()->limit(10)->get(['id', 'name', 'email', 'role', 'created_at']);

        return response()->json([
            'success' => true,
            'data' => [
                'total_users' => $totalUsers,
                'total_transactions' => $totalTransactions,
                'total_income' => $totalIncome,
                'total_expense' => $totalExpense,
                'new_users_this_month' => $newUsersThisMonth,
                'transactions_this_month' => $txThisMonth,
                'top_categories' => $topCategories,
                'recent_users' => $recentUsers,
            ]
        ]);
    }

    /**
     * List all users
     */
    public function users(Request $request)
    {
        $query = User::query();

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $users = $query->withCount(['transactions', 'wallets', 'categories'])
            ->latest()
            ->paginate($request->get('per_page', 20));

        return response()->json([
            'success' => true,
            'data' => $users,
        ]);
    }

    /**
     * Delete a user
     */
    public function deleteUser(User $user)
    {
        if ($user->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete admin users.',
            ], 403);
        }

        $user->transactions()->delete();
        $user->budgets()->delete();
        $user->reminders()->delete();
        $user->wallets()->delete();
        $user->categories()->delete();
        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'User deleted successfully.',
        ]);
    }
}
