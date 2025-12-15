<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class UserController extends Controller
{
    /**
     * Get all users (Admin only)
     */
    public function index(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $query = User::query();

        // Filter by role if provided
        if ($request->has('role')) {
            $query->where('role', $request->role);
        }

        // Filter by status if provided
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $users = $query->with('department')->get()->makeHidden(['password', 'remember_token']);

        return response()->json([
            'success' => true,
            'users' => $users,
        ]);
    }

    /**
     * Update user (Admin only - for approving accounting users, etc.)
     */
    public function update(Request $request, $id)
    {
        $currentUser = $request->user();

        if ($currentUser->role !== 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $user = User::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'status' => 'sometimes|in:approved,pending',
            'role' => 'sometimes|in:admin,student,accounting',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user->update($request->only(['status', 'role']));

        return response()->json([
            'success' => true,
            'message' => 'User updated successfully',
            'user' => $user->fresh()->makeHidden(['password', 'remember_token']),
        ]);
    }

    /**
     * Delete user (Admin only)
     */
    public function destroy($id)
    {
        $currentUser = request()->user();

        if ($currentUser->role !== 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        // Prevent deleting own account
        if ($currentUser->id == $id) {
            return response()->json([
                'success' => false,
                'message' => 'You cannot delete your own account'
            ], 400);
        }

        $user = User::findOrFail($id);
        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'User deleted successfully',
        ]);
    }
}

