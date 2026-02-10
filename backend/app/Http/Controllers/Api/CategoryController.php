<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class CategoryController extends Controller
{
    #[OA\Get(
        path: "/api/categories",
        summary: "List all categories",
        security: [["bearerAuth" => []]],
        tags: ["Categories"],
        parameters: [
            new OA\Parameter(name: "type", in: "query", schema: new OA\Schema(type: "string", enum: ["income", "expense"]))
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: "List of categories",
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
        $query = Category::forUser($request->user()->id);

        if ($request->has('type')) {
            $query->ofType($request->type);
        }

        $categories = $query->orderBy('is_default', 'desc')
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $categories
        ]);
    }

    #[OA\Post(
        path: "/api/categories",
        summary: "Create a new category",
        security: [["bearerAuth" => []]],
        tags: ["Categories"],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: "name", type: "string", example: "Coffee"),
                    new OA\Property(property: "type", type: "string", enum: ["income", "expense"], example: "expense"),
                    new OA\Property(property: "icon", type: "string", example: "☕"),
                    new OA\Property(property: "color", type: "string", example: "#78350f")
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 201,
                description: "Category created",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "data", type: "object")
                    ]
                )
            )
        ]
    )]
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|in:income,expense',
            'icon' => 'sometimes|string|max:100',
            'color' => 'sometimes|string|max:20',
        ]);

        $category = $request->user()->categories()->create([
            'name' => $request->name,
            'type' => $request->type,
            'icon' => $request->icon ?? '📁',
            'color' => $request->color ?? '#6366f1',
            'is_default' => false,
        ]);

        return response()->json([
            'success' => true,
            'message' => __('categories.created'),
            'data' => $category
        ], 201);
    }

    #[OA\Get(
        path: "/api/categories/{id}",
        summary: "Get category details",
        security: [["bearerAuth" => []]],
        tags: ["Categories"],
        parameters: [
            new OA\Parameter(name: "id", in: "path", required: true, schema: new OA\Schema(type: "integer"))
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: "Category details",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "data", type: "object")
                    ]
                )
            )
        ]
    )]
    public function show(Category $category)
    {
        $this->authorize('view', $category);

        return response()->json([
            'success' => true,
            'data' => $category
        ]);
    }

    #[OA\Put(
        path: "/api/categories/{id}",
        summary: "Update category",
        security: [["bearerAuth" => []]],
        tags: ["Categories"],
        parameters: [
            new OA\Parameter(name: "id", in: "path", required: true, schema: new OA\Schema(type: "integer"))
        ],
        requestBody: new OA\RequestBody(
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: "name", type: "string"),
                    new OA\Property(property: "type", type: "string", enum: ["income", "expense"]),
                    new OA\Property(property: "icon", type: "string"),
                    new OA\Property(property: "color", type: "string")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: "Category updated"),
            new OA\Response(response: 403, description: "Cannot edit default category")
        ]
    )]
    public function update(Request $request, Category $category)
    {
        $this->authorize('update', $category);

        if ($category->is_default) {
            return response()->json([
                'success' => false,
                'message' => __('categories.cannot_edit_default')
            ], 403);
        }

        $request->validate([
            'name' => 'sometimes|string|max:255',
            'type' => 'sometimes|in:income,expense',
            'icon' => 'sometimes|string|max:100',
            'color' => 'sometimes|string|max:20',
        ]);

        $category->update($request->only(['name', 'type', 'icon', 'color']));

        return response()->json([
            'success' => true,
            'message' => __('categories.updated'),
            'data' => $category
        ]);
    }

    #[OA\Delete(
        path: "/api/categories/{id}",
        summary: "Delete category",
        security: [["bearerAuth" => []]],
        tags: ["Categories"],
        parameters: [
            new OA\Parameter(name: "id", in: "path", required: true, schema: new OA\Schema(type: "integer"))
        ],
        responses: [
            new OA\Response(response: 200, description: "Category deleted"),
            new OA\Response(response: 403, description: "Cannot delete default category"),
            new OA\Response(response: 400, description: "Cannot delete category with transactions")
        ]
    )]
    public function destroy(Category $category)
    {
        $this->authorize('delete', $category);

        if ($category->is_default) {
            return response()->json([
                'success' => false,
                'message' => __('categories.cannot_delete_default')
            ], 403);
        }

        if ($category->transactions()->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => __('categories.cannot_delete_with_transactions')
            ], 400);
        }

        $category->delete();

        return response()->json([
            'success' => true,
            'message' => __('categories.deleted')
        ]);
    }
}
