<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\PayrollRecord;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Hash;

class PayrollController extends Controller
{
    /**
     * Get all accounting staff (users with role='accounting') with their payroll records for a specific month
     */
    public function index(Request $request)
    {
        $user = $request->user();

        // Only admin and accounting can access payroll
        if ($user->role !== 'admin' && $user->role !== 'accounting') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $month = $request->input('month'); // Format: YYYY-MM
        $search = $request->input('search');

        // Get only users with role='accounting'
        $query = User::where('role', 'accounting')
            ->where('status', 'approved') // Only approved accounting staff
            ->with(['payrollRecords' => function ($q) use ($month) {
                if ($month) {
                    $q->where('month', $month);
                }
            }]);

        // Search by name or username
        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('username', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $accountingStaff = $query->get();

        // Transform data to include payroll info for the selected month
        $staff = $accountingStaff->map(function ($member) use ($month) {
            $payroll = $month 
                ? $member->payrollForMonth($month)
                : $member->payrollRecords()->latest('month')->first();

            return [
                'id' => $member->id,
                'name' => $member->name,
                'username' => $member->username,
                'email' => $member->email,
                'position' => 'Accountant', // All accounting staff have this position
                'salary' => $payroll ? (float) $payroll->salary : 0,
                'allowance' => $payroll ? (float) $payroll->allowance : 0,
                'deduction' => $payroll ? (float) $payroll->deduction : 0,
                'net_salary' => $payroll ? (float) $payroll->net_salary : 0,
                'month' => $payroll ? $payroll->month : $month,
                'notes' => $payroll ? $payroll->notes : null,
            ];
        });

        return response()->json([
            'success' => true,
            'staff' => $staff,
        ]);
    }

    /**
     * Create a new accounting staff member (creates a user with role='accounting')
     */
    public function createStaff(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized - Only admin can create accounting staff'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'username' => 'required|string|unique:users,username',
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|unique:users,email',
            'password' => 'required|string|min:6',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $accountingUser = User::create([
            'username' => strtolower($request->username),
            'name' => $request->name,
            'email' => strtolower($request->email),
            'password' => Hash::make($request->password),
            'role' => 'accounting',
            'status' => 'approved', // Auto-approve accounting staff created by admin
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Accounting staff member created successfully',
            'staff' => $accountingUser->makeHidden(['password', 'remember_token']),
        ], 201);
    }

    /**
     * Update an accounting staff member
     */
    public function updateStaff(Request $request, $id)
    {
        $user = $request->user();

        if ($user->role !== 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized - Only admin can update accounting staff'
            ], 403);
        }

        $accountingUser = User::where('id', $id)
            ->where('role', 'accounting')
            ->firstOrFail();

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:users,email,' . $id,
            'username' => 'sometimes|string|unique:users,username,' . $id,
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $accountingUser->update($request->only([
            'name',
            'email',
            'username',
        ]));

        return response()->json([
            'success' => true,
            'message' => 'Accounting staff member updated successfully',
            'staff' => $accountingUser->fresh()->makeHidden(['password', 'remember_token']),
        ]);
    }

    /**
     * Delete an accounting staff member
     */
    public function deleteStaff($id)
    {
        $user = request()->user();

        if ($user->role !== 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized - Only admin can delete accounting staff'
            ], 403);
        }

        $accountingUser = User::where('id', $id)
            ->where('role', 'accounting')
            ->firstOrFail();
        
        $accountingUser->delete();

        return response()->json([
            'success' => true,
            'message' => 'Accounting staff member deleted successfully',
        ]);
    }

    /**
     * Create or update payroll record for an accounting staff member
     */
    public function savePayroll(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'admin' && $user->role !== 'accounting') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'user_id' => 'required|exists:users,id',
            'month' => 'required|string|regex:/^\d{4}-\d{2}$/', // YYYY-MM format
            'salary' => 'required|numeric|min:0',
            'allowance' => 'nullable|numeric|min:0',
            'deduction' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        // Verify the user is an accounting staff member
        $accountingUser = User::where('id', $request->user_id)
            ->where('role', 'accounting')
            ->firstOrFail();

        $payrollRecord = PayrollRecord::updateOrCreate(
            [
                'user_id' => $request->user_id,
                'month' => $request->month,
            ],
            [
                'salary' => $request->salary,
                'allowance' => $request->allowance ?? 0,
                'deduction' => $request->deduction ?? 0,
                'notes' => $request->notes,
            ]
        );

        return response()->json([
            'success' => true,
            'message' => 'Payroll record saved successfully',
            'payroll' => $payrollRecord->load('user'),
        ]);
    }

    /**
     * Get payroll summary for a month
     */
    public function getSummary(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'admin' && $user->role !== 'accounting') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $month = $request->input('month'); // Format: YYYY-MM

        if (!$month) {
            return response()->json([
                'success' => false,
                'message' => 'Month parameter is required'
            ], 400);
        }

        $payrolls = PayrollRecord::where('month', $month)
            ->whereHas('user', function ($q) {
                $q->where('role', 'accounting');
            })
            ->get();

        $summary = [
            'month' => $month,
            'total_staff' => $payrolls->count(),
            'total_salary' => (float) $payrolls->sum('salary'),
            'total_allowances' => (float) $payrolls->sum('allowance'),
            'total_deductions' => (float) $payrolls->sum('deduction'),
            'net_total' => (float) $payrolls->sum('net_salary'),
        ];

        return response()->json([
            'success' => true,
            'summary' => $summary,
        ]);
    }
}
