<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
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
            'message' => 'Tạo danh mục thành công',
            'data' => $category
        ], 201);
    }

    public function show(Category $category)
    {
        $this->authorize('view', $category);

        return response()->json([
            'success' => true,
            'data' => $category
        ]);
    }

    public function update(Request $request, Category $category)
    {
        $this->authorize('update', $category);

        if ($category->is_default) {
            return response()->json([
                'success' => false,
                'message' => 'Không thể sửa danh mục mặc định'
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
            'message' => 'Cập nhật danh mục thành công',
            'data' => $category
        ]);
    }

    public function destroy(Category $category)
    {
        $this->authorize('delete', $category);

        if ($category->is_default) {
            return response()->json([
                'success' => false,
                'message' => 'Không thể xoá danh mục mặc định'
            ], 403);
        }

        if ($category->transactions()->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Không thể xoá danh mục đã có giao dịch'
            ], 400);
        }

        $category->delete();

        return response()->json([
            'success' => true,
            'message' => 'Xoá danh mục thành công'
        ]);
    }
}
