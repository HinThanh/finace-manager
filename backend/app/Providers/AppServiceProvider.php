<?php

namespace App\Providers;

use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use App\Models\Category;
use App\Models\Wallet;
use App\Models\Transaction;
use App\Models\Budget;
use App\Models\Reminder;
use App\Policies\CategoryPolicy;
use App\Policies\WalletPolicy;
use App\Policies\TransactionPolicy;
use App\Policies\BudgetPolicy;
use App\Policies\ReminderPolicy;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // Register policies
        Gate::policy(Category::class, CategoryPolicy::class);
        Gate::policy(Wallet::class, WalletPolicy::class);
        Gate::policy(Transaction::class, TransactionPolicy::class);
        Gate::policy(Budget::class, BudgetPolicy::class);
        Gate::policy(Reminder::class, ReminderPolicy::class);
    }
}
