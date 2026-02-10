<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Reminder;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class ReminderController extends Controller
{
    #[OA\Get(
        path: "/api/reminders",
        summary: "List all reminders",
        security: [["bearerAuth" => []]],
        tags: ["Reminders"],
        responses: [
            new OA\Response(
                response: 200,
                description: "List of reminders",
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
        $reminders = $request->user()->reminders()
            ->with(['category', 'wallet'])
            ->orderBy('next_reminder_date')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $reminders
        ]);
    }

    #[OA\Post(
        path: "/api/reminders",
        summary: "Create a new reminder",
        security: [["bearerAuth" => []]],
        tags: ["Reminders"],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: "title", type: "string", example: "Internet Bill"),
                    new OA\Property(property: "amount", type: "number", example: 300000),
                    new OA\Property(property: "category_id", type: "integer", example: 1),
                    new OA\Property(property: "wallet_id", type: "integer", example: 1),
                    new OA\Property(property: "type", type: "string", enum: ["income", "expense"], example: "expense"),
                    new OA\Property(property: "recurrence", type: "string", enum: ["once", "daily", "weekly", "monthly", "yearly"], example: "monthly"),
                    new OA\Property(property: "next_reminder_date", type: "string", format: "date", example: "2024-04-01")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: "Reminder created")
        ]
    )]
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
            'message' => __('reminders.created'),
            'data' => $reminder
        ], 201);
    }

    #[OA\Get(
        path: "/api/reminders/{id}",
        summary: "Get reminder details",
        security: [["bearerAuth" => []]],
        tags: ["Reminders"],
        parameters: [
            new OA\Parameter(name: "id", in: "path", required: true, schema: new OA\Schema(type: "integer"))
        ],
        responses: [
            new OA\Response(response: 200, description: "Reminder details")
        ]
    )]
    public function show(Reminder $reminder)
    {
        $this->authorize('view', $reminder);

        $reminder->load(['category', 'wallet']);

        return response()->json([
            'success' => true,
            'data' => $reminder
        ]);
    }

    #[OA\Put(
        path: "/api/reminders/{id}",
        summary: "Update reminder",
        security: [["bearerAuth" => []]],
        tags: ["Reminders"],
        parameters: [
            new OA\Parameter(name: "id", in: "path", required: true, schema: new OA\Schema(type: "integer"))
        ],
        requestBody: new OA\RequestBody(
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: "title", type: "string"),
                    new OA\Property(property: "amount", type: "number"),
                    new OA\Property(property: "category_id", type: "integer"),
                    new OA\Property(property: "wallet_id", type: "integer"),
                    new OA\Property(property: "type", type: "string", enum: ["income", "expense"]),
                    new OA\Property(property: "recurrence", type: "string", enum: ["once", "daily", "weekly", "monthly", "yearly"]),
                    new OA\Property(property: "next_reminder_date", type: "string", format: "date"),
                    new OA\Property(property: "is_active", type: "boolean")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: "Reminder updated")
        ]
    )]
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
            'message' => __('reminders.updated'),
            'data' => $reminder
        ]);
    }

    #[OA\Delete(
        path: "/api/reminders/{id}",
        summary: "Delete reminder",
        security: [["bearerAuth" => []]],
        tags: ["Reminders"],
        parameters: [
            new OA\Parameter(name: "id", in: "path", required: true, schema: new OA\Schema(type: "integer"))
        ],
        responses: [
            new OA\Response(response: 200, description: "Reminder deleted")
        ]
    )]
    public function destroy(Reminder $reminder)
    {
        $this->authorize('delete', $reminder);

        $reminder->delete();

        return response()->json([
            'success' => true,
            'message' => __('reminders.deleted')
        ]);
    }

    #[OA\Get(
        path: "/api/reminders/due",
        summary: "Get current due reminders",
        security: [["bearerAuth" => []]],
        tags: ["Reminders"],
        responses: [
            new OA\Response(
                response: 200,
                description: "List of due reminders",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "data", type: "array", items: new OA\Items(type: "object"))
                    ]
                )
            )
        ]
    )]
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

    #[OA\Post(
        path: "/api/reminders/{id}/complete",
        summary: "Mark reminder as complete and update next date",
        security: [["bearerAuth" => []]],
        tags: ["Reminders"],
        parameters: [
            new OA\Parameter(name: "id", in: "path", required: true, schema: new OA\Schema(type: "integer"))
        ],
        responses: [
            new OA\Response(response: 200, description: "Reminder completion updated")
        ]
    )]
    public function markComplete(Reminder $reminder)
    {
        $this->authorize('update', $reminder);

        $reminder->updateNextDate();

        return response()->json([
            'success' => true,
            'message' => __('reminders.marked_complete'),
            'data' => $reminder->fresh()
        ]);
    }
}
