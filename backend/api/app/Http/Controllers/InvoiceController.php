<?php

namespace App\Http\Controllers;

use App\Models\FeeInvoice;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class InvoiceController extends Controller
{
    /**
     * Get all invoices (filtered by user role)
     */
    public function index(Request $request)
    {
        $user = $request->user();

        if ($user->role === 'student') {
            // Students see their own invoices + unpaid general invoices
            $studentInvoices = FeeInvoice::where('student_id', $user->id)
                ->orWhere(function ($query) {
                    $query->where('is_general', true)
                        ->where('status', 'pending');
                })
                ->with(['paymentMethod', 'student'])
                ->get();

            // Transform general invoices to show as pending for this student
            $invoices = $studentInvoices->map(function ($invoice) use ($user) {
                if ($invoice->is_general) {
                    // Check if student has paid this general invoice
                    $hasPaid = $invoice->paidStudents()->where('users.id', $user->id)->exists();
                    if ($hasPaid) {
                        return null; // Don't show paid general invoices
                    }
                    $invoice->status = 'pending'; // Always show as pending for students
                }
                return $invoice;
            })->filter();

            return response()->json([
                'success' => true,
                'invoices' => $invoices->values(),
            ]);
        } else {
            // Admin/Accounting see all invoices
            $query = FeeInvoice::with(['paymentMethod', 'student', 'paidStudents']);

            // Filter by student if provided
            if ($request->has('student_id')) {
                $query->where('student_id', $request->student_id);
            }

            // Filter by type
            if ($request->has('is_general')) {
                $query->where('is_general', $request->is_general);
            }

            $invoices = $query->get();

            // For general invoices, add paid students count
            $invoices = $invoices->map(function ($invoice) {
                if ($invoice->is_general) {
                    $invoice->paid_students_count = $invoice->paidStudents()->count();
                    $invoice->total_students_count = User::where('role', 'student')->count();
                }
                return $invoice;
            });

            return response()->json([
                'success' => true,
                'invoices' => $invoices,
            ]);
        }
    }

    /**
     * Create a new invoice (Admin/Accounting only)
     */
    public function store(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'admin' && $user->role !== 'accounting') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'description' => 'required|string',
            'amount' => 'required|numeric|min:0',
            'is_general' => 'required|boolean',
            'student_id' => 'required_if:is_general,false|nullable|exists:users,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        // Generate invoice code
        $prefix = $request->is_general ? 'GEN' : 'INV';
        $lastInvoice = FeeInvoice::where('code', 'like', $prefix . '-%')
            ->orderBy('code', 'desc')
            ->first();

        $number = 1;
        if ($lastInvoice) {
            $lastNumber = (int) substr($lastInvoice->code, 4);
            $number = $lastNumber + 1;
        }

        $code = $prefix . '-' . str_pad($number, 3, '0', STR_PAD_LEFT);

        $invoice = FeeInvoice::create([
            'code' => $code,
            'description' => $request->description,
            'amount' => $request->amount,
            'status' => 'pending',
            'date' => now()->toDateString(),
            'is_general' => $request->is_general,
            'student_id' => $request->is_general ? null : $request->student_id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Invoice created successfully',
            'invoice' => $invoice->load(['paymentMethod', 'student']),
        ], 201);
    }

    /**
     * Update invoice status (Admin/Accounting only)
     */
    public function update(Request $request, $id)
    {
        $user = $request->user();

        if ($user->role !== 'admin' && $user->role !== 'accounting') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $invoice = FeeInvoice::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'status' => 'sometimes|in:paid,pending',
            'description' => 'sometimes|string',
            'amount' => 'sometimes|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $updateData = $request->only(['status', 'description', 'amount']);

        if ($request->has('status') && $request->status === 'paid') {
            $updateData['paid_date'] = now()->toDateString();
        }

        $invoice->update($updateData);

        return response()->json([
            'success' => true,
            'message' => 'Invoice updated successfully',
            'invoice' => $invoice->fresh()->load(['paymentMethod', 'student']),
        ]);
    }

    /**
     * Delete invoice (Admin/Accounting only)
     */
    public function destroy($id)
    {
        $user = request()->user();

        if ($user->role !== 'admin' && $user->role !== 'accounting') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $invoice = FeeInvoice::findOrFail($id);
        $invoice->delete();

        return response()->json([
            'success' => true,
            'message' => 'Invoice deleted successfully'
        ]);
    }

    /**
     * Mark invoice as paid (Student or Admin/Accounting)
     */
    public function markPaid(Request $request, $id)
    {
        $user = $request->user();
        $invoice = FeeInvoice::findOrFail($id);

        // For general invoices, just mark student as paid
        if ($invoice->is_general) {
            if ($user->role === 'student') {
                // Student paying their own general invoice
                $invoice->paidStudents()->syncWithoutDetaching([$user->id => ['paid_at' => now()]]);
            } else {
                // Admin/Accounting marking a student as paid
                $validator = Validator::make($request->all(), [
                    'student_id' => 'required|exists:users,id',
                ]);

                if ($validator->fails()) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Validation failed',
                        'errors' => $validator->errors()
                    ], 422);
                }

                $invoice->paidStudents()->syncWithoutDetaching([
                    $request->student_id => ['paid_at' => now()]
                ]);
            }

            return response()->json([
                'success' => true,
                'message' => 'Payment recorded successfully',
                'invoice' => $invoice->fresh()->load(['paidStudents']),
            ]);
        }

        // For student-specific invoices
        if ($user->role === 'student' && $invoice->student_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'payment_method_id' => 'required|exists:payment_methods,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $invoice->update([
            'status' => 'paid',
            'paid_date' => now()->toDateString(),
            'payment_method_id' => $request->payment_method_id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Invoice marked as paid',
            'invoice' => $invoice->fresh()->load(['paymentMethod', 'student']),
        ]);
    }

    /**
     * Toggle student paid status for general invoice (Admin/Accounting only)
     */
    public function toggleStudentPaid(Request $request, $id, $studentId)
    {
        $user = $request->user();

        if ($user->role !== 'admin' && $user->role !== 'accounting') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $invoice = FeeInvoice::findOrFail($id);

        if (!$invoice->is_general) {
            return response()->json([
                'success' => false,
                'message' => 'This endpoint is only for general invoices'
            ], 400);
        }

        $hasPaid = $invoice->paidStudents()->where('users.id', $studentId)->exists();

        if ($hasPaid) {
            // Remove from paid list
            $invoice->paidStudents()->detach($studentId);
            $message = 'Student removed from paid list';
        } else {
            // Add to paid list
            $invoice->paidStudents()->syncWithoutDetaching([
                $studentId => ['paid_at' => now()]
            ]);
            $message = 'Student marked as paid';
        }

        return response()->json([
            'success' => true,
            'message' => $message,
            'invoice' => $invoice->fresh()->load(['paidStudents']),
        ]);
    }
}

