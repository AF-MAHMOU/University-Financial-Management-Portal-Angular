<?php

namespace App\Http\Controllers;

use App\Models\Department;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class DepartmentController extends Controller
{
    /**
     * Get all departments
     */
    public function index(Request $request)
    {
        $user = $request->user();

        // Only admin and accounting can access departments
        if ($user->role !== 'admin' && $user->role !== 'accounting') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $departments = Department::withCount('users')->get();

        return response()->json([
            'success' => true,
            'departments' => $departments,
        ]);
    }

    /**
     * Create a new department (Admin only)
     */
    public function store(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized - Only admin can create departments'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255|unique:departments,name',
            'description' => 'nullable|string',
            'budget' => 'nullable|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $department = Department::create([
            'name' => $request->name,
            'description' => $request->description,
            'budget' => $request->budget ?? 0,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Department created successfully',
            'department' => $department,
        ], 201);
    }

    /**
     * Update a department (Admin only)
     */
    public function update(Request $request, $id)
    {
        $user = $request->user();

        if ($user->role !== 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized - Only admin can update departments'
            ], 403);
        }

        $department = Department::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|string|max:255|unique:departments,name,' . $id,
            'description' => 'nullable|string',
            'budget' => 'nullable|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $department->update($request->only(['name', 'description', 'budget']));

        return response()->json([
            'success' => true,
            'message' => 'Department updated successfully',
            'department' => $department->fresh(),
        ]);
    }

    /**
     * Delete a department (Admin only)
     */
    public function destroy($id)
    {
        $user = request()->user();

        if ($user->role !== 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized - Only admin can delete departments'
            ], 403);
        }

        $department = Department::findOrFail($id);

        // Check if department has users
        if ($department->users()->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete department with assigned users. Please reassign users first.'
            ], 400);
        }

        $department->delete();

        return response()->json([
            'success' => true,
            'message' => 'Department deleted successfully',
        ]);
    }

    /**
     * Assign user to department (Admin only)
     */
    public function assignUser(Request $request, $departmentId)
    {
        $user = $request->user();

        if ($user->role !== 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized - Only admin can assign users to departments'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'user_id' => 'required|exists:users,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $department = Department::findOrFail($departmentId);
        $targetUser = User::findOrFail($request->user_id);

        $targetUser->update([
            'department_id' => $department->id
        ]);

        return response()->json([
            'success' => true,
            'message' => 'User assigned to department successfully',
            'user' => $targetUser->fresh()->load('department')->makeHidden(['password', 'remember_token']),
        ]);
    }

    /**
     * Get users in a department
     */
    public function getUsers($id)
    {
        $user = request()->user();

        if ($user->role !== 'admin' && $user->role !== 'accounting') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $department = Department::with('users')->findOrFail($id);

        return response()->json([
            'success' => true,
            'department' => $department,
            'users' => $department->users->makeHidden(['password', 'remember_token']),
        ]);
    }
}

