<!DOCTYPE html>
<html>

<head>
    <meta charset="utf-8">
    <title>{{ $title }}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 11px;
            color: #1e293b;
            padding: 30px;
        }

        .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 3px solid #3b82f6;
            padding-bottom: 15px;
        }

        .header h1 {
            font-size: 22px;
            color: #1e293b;
            margin-bottom: 5px;
        }

        .header p {
            color: #64748b;
            font-size: 11px;
        }

        .summary {
            display: flex;
            margin-bottom: 25px;
        }

        .summary-box {
            display: inline-block;
            width: 48%;
            padding: 12px 18px;
            border-radius: 8px;
            margin-right: 2%;
        }

        .summary-income {
            background: #ecfdf5;
            border: 1px solid #a7f3d0;
        }

        .summary-expense {
            background: #fef2f2;
            border: 1px solid #fecaca;
        }

        .summary-box .label {
            font-size: 10px;
            text-transform: uppercase;
            color: #64748b;
            letter-spacing: 1px;
        }

        .summary-box .value {
            font-size: 18px;
            font-weight: bold;
            margin-top: 4px;
        }

        .summary-income .value {
            color: #059669;
        }

        .summary-expense .value {
            color: #dc2626;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
        }

        th {
            background: #3b82f6;
            color: white;
            padding: 10px 8px;
            text-align: left;
            font-size: 10px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        td {
            padding: 8px;
            border-bottom: 1px solid #e2e8f0;
        }

        tr:nth-child(even) {
            background: #f8fafc;
        }

        .type-income {
            color: #059669;
            font-weight: bold;
        }

        .type-expense {
            color: #dc2626;
            font-weight: bold;
        }

        .amount {
            text-align: right;
            font-weight: 600;
        }

        .footer {
            margin-top: 30px;
            text-align: center;
            font-size: 9px;
            color: #94a3b8;
            border-top: 1px solid #e2e8f0;
            padding-top: 10px;
        }
    </style>
</head>

<body>
    <div class="header">
        <h1>{{ $title }}</h1>
        <p>{{ $userName }} &mdash; {{ $labels['generated'] }}: {{ $generatedAt }}</p>
    </div>

    <div class="summary">
        <div class="summary-box summary-income">
            <div class="label">{{ $labels['total_income'] }}</div>
            <div class="value">{{ number_format($totalIncome, 0, ',', '.') }}</div>
        </div>
        <div class="summary-box summary-expense">
            <div class="label">{{ $labels['total_expense'] }}</div>
            <div class="value">{{ number_format($totalExpense, 0, ',', '.') }}</div>
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th>#</th>
                <th>{{ $labels['date'] }}</th>
                <th>{{ $labels['type'] }}</th>
                <th>{{ $labels['category'] }}</th>
                <th>{{ $labels['wallet'] }}</th>
                <th style="text-align: right">{{ $labels['amount'] }}</th>
                <th>{{ $labels['note'] }}</th>
            </tr>
        </thead>
        <tbody>
            @foreach($transactions as $index => $tx)
                <tr>
                    <td>{{ $index + 1 }}</td>
                    <td>{{ $tx->transaction_date }}</td>
                    <td class="type-{{ $tx->type }}">
                        {{ $tx->type === 'income' ? $labels['income'] : $labels['expense'] }}
                    </td>
                    <td>{{ $tx->category->name ?? '-' }}</td>
                    <td>{{ $tx->wallet->name ?? '-' }}</td>
                    <td class="amount">{{ number_format($tx->amount, 0, ',', '.') }}</td>
                    <td>{{ $tx->description ?? '' }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <div class="footer">
        Smart Budget &copy; {{ date('Y') }}
    </div>
</body>

</html>