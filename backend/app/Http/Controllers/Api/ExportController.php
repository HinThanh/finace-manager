<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Exports\TransactionExport;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;
use Barryvdh\DomPDF\Facade\Pdf;

class ExportController extends Controller
{
    /**
     * Export transactions to Excel
     */
    public function exportExcel(Request $request)
    {
        $transactions = $this->getFilteredTransactions($request);
        $locale = $request->header('Accept-Language', 'vi');

        $fileName = 'transactions_' . now()->format('Y-m-d_His') . '.xlsx';

        return Excel::download(
            new TransactionExport($transactions, $locale),
            $fileName
        );
    }

    /**
     * Export transactions to PDF
     */
    public function exportPdf(Request $request)
    {
        $transactions = $this->getFilteredTransactions($request);
        $locale = $request->header('Accept-Language', 'vi');

        $titles = [
            'vi' => 'Báo cáo giao dịch',
            'en' => 'Transaction Report',
            'ja' => '取引レポート',
        ];

        $labels = [
            'vi' => [
                'date' => 'Ngày',
                'type' => 'Loại',
                'category' => 'Danh mục',
                'wallet' => 'Ví',
                'amount' => 'Số tiền',
                'note' => 'Ghi chú',
                'income' => 'Thu nhập',
                'expense' => 'Chi tiêu',
                'total_income' => 'Tổng thu nhập',
                'total_expense' => 'Tổng chi tiêu',
                'generated' => 'Xuất ngày',
            ],
            'en' => [
                'date' => 'Date',
                'type' => 'Type',
                'category' => 'Category',
                'wallet' => 'Wallet',
                'amount' => 'Amount',
                'note' => 'Note',
                'income' => 'Income',
                'expense' => 'Expense',
                'total_income' => 'Total Income',
                'total_expense' => 'Total Expense',
                'generated' => 'Generated on',
            ],
            'ja' => [
                'date' => '日付',
                'type' => 'タイプ',
                'category' => 'カテゴリ',
                'wallet' => 'ウォレット',
                'amount' => '金額',
                'note' => 'メモ',
                'income' => '収入',
                'expense' => '支出',
                'total_income' => '総収入',
                'total_expense' => '総支出',
                'generated' => '出力日',
            ],
        ];

        $totalIncome = $transactions->where('type', 'income')->sum('amount');
        $totalExpense = $transactions->where('type', 'expense')->sum('amount');

        $data = [
            'title' => $titles[$locale] ?? $titles['vi'],
            'labels' => $labels[$locale] ?? $labels['vi'],
            'transactions' => $transactions,
            'totalIncome' => $totalIncome,
            'totalExpense' => $totalExpense,
            'generatedAt' => now()->format('Y-m-d H:i'),
            'userName' => $request->user()->name,
        ];

        $pdf = Pdf::loadView('exports.transactions', $data);
        $pdf->setPaper('a4', 'landscape');

        $fileName = 'transactions_' . now()->format('Y-m-d_His') . '.pdf';

        return $pdf->download($fileName);
    }

    /**
     * Import transactions from Excel
     */
    public function importExcel(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:xlsx,xls,csv|max:10240',
        ]);

        try {
            Excel::import(new \App\Imports\TransactionImport(), $request->file('file'));
            return response()->json([
                'success' => true,
                'message' => __('messages.import.success'),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => __('messages.import.error'),
            ], 500);
        }
    }

    /**
     * Get filtered transactions for export
     */
    private function getFilteredTransactions(Request $request)
    {
        $query = $request->user()->transactions()->with(['category', 'wallet']);

        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        if ($request->has('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        if ($request->has('wallet_id')) {
            $query->where('wallet_id', $request->wallet_id);
        }

        if ($request->has('start_date') && $request->has('end_date')) {
            $query->whereBetween('transaction_date', [$request->start_date, $request->end_date]);
        }

        if ($request->has('search')) {
            $query->where('description', 'like', '%' . $request->search . '%');
        }

        return $query->orderBy('transaction_date', 'desc')->get();
    }
}
