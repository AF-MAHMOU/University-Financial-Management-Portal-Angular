<?php

namespace App\Http\Controllers;

use App\Models\BudgetIncome;
use App\Models\BudgetExpense;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class BudgetController extends Controller
{
    /**
     * Get all budget incomes
     * If user has a department, show only their department's data
     * If user is admin without department, show all data
     */
    public function getIncomes(Request $request)
    {
        $user = $request->user();

        // Only admin and accounting can access budget (exclude students)
        if ($user->role === 'student') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized - Students cannot access budget'
            ], 403);
        }

        // Load user's department relationship
        $user->load('department');
        
        // If user has a department, filter by department expenses (incomes are global, but we'll show all)
        // For now, incomes are global - all users see all incomes
        $incomes = BudgetIncome::orderBy('date', 'desc')->get();

        return response()->json([
            'success' => true,
            'incomes' => $incomes,
            'user_department' => $user->department_id && $user->department ? $user->department->name : null,
        ]);
    }

    /**
     * Create a new budget income
     */
    public function createIncome(Request $request)
    {
        $user = $request->user();

        // Exclude students
        if ($user->role === 'student') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized - Students cannot create income records'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'description' => 'required|string|max:255',
            'amount' => 'required|numeric|min:0',
            'date' => 'required|date',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $income = BudgetIncome::create([
            'description' => $request->description,
            'amount' => $request->amount,
            'date' => $request->date,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Income record created successfully',
            'income' => $income,
        ], 201);
    }

    /**
     * Delete a budget income
     */
    public function deleteIncome($id)
    {
        $user = request()->user();

        // Exclude students
        if ($user->role === 'student') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized - Students cannot delete income records'
            ], 403);
        }

        $income = BudgetIncome::findOrFail($id);
        $income->delete();

        return response()->json([
            'success' => true,
            'message' => 'Income record deleted successfully',
        ]);
    }

    /**
     * Get all budget expenses
     * If user has a department, show only their department's expenses
     * If user is admin without department, show all expenses
     */
    public function getExpenses(Request $request)
    {
        $user = $request->user();

        // Only admin and accounting can access budget (exclude students)
        if ($user->role === 'student') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized - Students cannot access budget'
            ], 403);
        }

        // Load user's department relationship
        $user->load('department');
        
        $query = BudgetExpense::with('department');

        // If user has a department, filter by their department only
        // Admin without department sees all expenses
        if ($user->department_id && $user->role !== 'admin') {
            $query->where('department_id', $user->department_id);
        }

        $expenses = $query->orderBy('date', 'desc')->get();

        // Transform to include department name
        $expenses = $expenses->map(function ($expense) {
            return [
                'id' => $expense->id,
                'description' => $expense->description,
                'amount' => (float) $expense->amount,
                'category' => $expense->category,
                'department' => $expense->department ? $expense->department->name : null,
                'department_id' => $expense->department_id,
                'date' => $expense->date->format('Y-m-d'),
            ];
        });

        return response()->json([
            'success' => true,
            'expenses' => $expenses,
            'user_department' => $user->department_id && $user->department ? $user->department->name : null,
            'is_department_view' => $user->department_id && $user->role !== 'admin',
        ]);
    }

    /**
     * Create a new budget expense
     * If user has a department, automatically assign expense to their department
     */
    public function createExpense(Request $request)
    {
        $user = $request->user();

        // Exclude students
        if ($user->role === 'student') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized - Students cannot create expense records'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'description' => 'required|string|max:255',
            'amount' => 'required|numeric|min:0',
            'category' => 'required|string|in:Salaries,Equipment,Training,Utilities,Other',
            'department_id' => 'nullable|exists:departments,id',
            'date' => 'required|date',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        // If user has a department and is not admin, force expense to their department
        // Admin can assign to any department
        $departmentId = $request->department_id;
        
        if ($user->department_id && $user->role !== 'admin') {
            // Non-admin users with department can only create expenses for their own department
            $departmentId = $user->department_id;
        } else {
            // Admin or user without department - use provided department_id or find by name
            if ($request->has('department') && !$departmentId) {
                $department = \App\Models\Department::where('name', $request->department)->first();
                if ($department) {
                    $departmentId = $department->id;
                }
            }
        }

        $expense = BudgetExpense::create([
            'description' => $request->description,
            'amount' => $request->amount,
            'category' => $request->category,
            'department_id' => $departmentId,
            'date' => $request->date,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Expense record created successfully',
            'expense' => $expense->load('department'),
        ], 201);
    }

    /**
     * Delete a budget expense
     * Users with department can only delete their own department's expenses
     */
    public function deleteExpense($id)
    {
        $user = request()->user();

        // Exclude students
        if ($user->role === 'student') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized - Students cannot delete expense records'
            ], 403);
        }

        $expense = BudgetExpense::findOrFail($id);

        // If user has a department and is not admin, can only delete their department's expenses
        if ($user->department_id && $user->role !== 'admin') {
            if ($expense->department_id !== $user->department_id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized - You can only delete expenses from your department'
                ], 403);
            }
        }

        $expense = BudgetExpense::findOrFail($id);
        $expense->delete();

        return response()->json([
            'success' => true,
            'message' => 'Expense record deleted successfully',
        ]);
    }
}

