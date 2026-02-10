<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use Illuminate\Support\Collection;

class TransactionExport implements FromCollection, WithHeadings, WithMapping, WithStyles, ShouldAutoSize
{
    protected Collection $transactions;
    protected string $locale;

    public function __construct(Collection $transactions, string $locale = 'vi')
    {
        $this->transactions = $transactions;
        $this->locale = $locale;
    }

    public function collection(): Collection
    {
        return $this->transactions;
    }

    public function headings(): array
    {
        $headings = [
            'vi' => ['#', 'Ngày', 'Loại', 'Danh mục', 'Ví', 'Số tiền', 'Ghi chú'],
            'en' => ['#', 'Date', 'Type', 'Category', 'Wallet', 'Amount', 'Note'],
            'ja' => ['#', '日付', 'タイプ', 'カテゴリ', 'ウォレット', '金額', 'メモ'],
        ];

        return $headings[$this->locale] ?? $headings['vi'];
    }

    public function map($transaction): array
    {
        $typeLabels = [
            'vi' => ['income' => 'Thu nhập', 'expense' => 'Chi tiêu'],
            'en' => ['income' => 'Income', 'expense' => 'Expense'],
            'ja' => ['income' => '収入', 'expense' => '支出'],
        ];

        $labels = $typeLabels[$this->locale] ?? $typeLabels['vi'];

        return [
            $transaction->id,
            $transaction->transaction_date,
            $labels[$transaction->type] ?? $transaction->type,
            $transaction->category->name ?? '',
            $transaction->wallet->name ?? '',
            $transaction->amount,
            $transaction->description ?? '',
        ];
    }

    public function styles(Worksheet $sheet): array
    {
        return [
            1 => [
                'fill' => [
                    'fillType' => \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID,
                    'startColor' => ['argb' => 'FF3B82F6'],
                ],
                'font' => ['bold' => true, 'size' => 12, 'color' => ['argb' => 'FFFFFFFF']],
            ],
        ];
    }
}
