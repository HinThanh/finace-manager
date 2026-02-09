<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Reminder;
use Illuminate\Http\Request;

class ReminderController extends Controller
{
    public function index(Request $request)
    {
        $reminders = $request->user()->reminders()
            ->with(['category', 'wallet'])
            ->orderBy('next_reminder_date')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $reminders
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'amount' => 'nullable|numeric|min:0',
            'category_id' => 'nullable|exists:categories,id',
            'wallet_id' => 'nullable|exists:wallets,id',
            'type' => 'sometimes|in:income,expense',
            'recurrence' => 'sometimes|in:once,daily,weekly,monthly,yearly',
            'next_reminder_date' => 'required|date',
        ]);

        $reminder = $request->user()->reminders()->create([
            'title' => $request->title,
            'amount' => $request->amount,
            'category_id' => $request->category_id,
            'wallet_id' => $request->wallet_id,
            'type' => $request->type ?? 'expense',
            'recurrence' => $request->recurrence ?? 'monthly',
            'next_reminder_date' => $request->next_reminder_date,
            'is_active' => true,
        ]);

        $reminder->load(['category', 'wallet']);

        return response()->json([
            'success' => true,
            'message' => 'Tạo nhắc nhở thành công',
            'data' => $reminder
        ], 201);
    }

    public function show(Reminder $reminder)
    {
        $this->authorize('view', $reminder);

        $reminder->load(['category', 'wallet']);

        return response()->json([
            'success' => true,
            'data' => $reminder
        ]);
    }

    public function update(Request $request, Reminder $reminder)
    {
        $this->authorize('update', $reminder);

        $request->validate([
            'title' => 'sometimes|string|max:255',
            'amount' => 'nullable|numeric|min:0',
            'category_id' => 'nullable|exists:categories,id',
            'wallet_id' => 'nullable|exists:wallets,id',
            'type' => 'sometimes|in:income,expense',
            'recurrence' => 'sometimes|in:once,daily,weekly,monthly,yearly',
            'next_reminder_date' => 'sometimes|date',
            'is_active' => 'sometimes|boolean',
        ]);

        $reminder->update($request->only([
            'title',
            'amount',
            'category_id',
            'wallet_id',
            'type',
            'recurrence',
            'next_reminder_date',
            'is_active'
        ]));

        $reminder->load(['category', 'wallet']);

        return response()->json([
            'success' => true,
            'message' => 'Cập nhật nhắc nhở thành công',
            'data' => $reminder
        ]);
    }

    public function destroy(Reminder $reminder)
    {
        $this->authorize('delete', $reminder);

        $reminder->delete();

        return response()->json([
            'success' => true,
            'message' => 'Xoá nhắc nhở thành công'
        ]);
    }

    public function getDue(Request $request)
    {
        $dueReminders = $request->user()->reminders()
            ->due()
            ->with(['category', 'wallet'])
            ->get();

        return response()->json([
            'success' => true,
            'data' => $dueReminders
        ]);
    }

    public function markComplete(Reminder $reminder)
    {
        $this->authorize('update', $reminder);

        $reminder->updateNextDate();

        return response()->json([
            'success' => true,
            'message' => 'Đã đánh dấu hoàn thành',
            'data' => $reminder->fresh()
        ]);
    }
}
