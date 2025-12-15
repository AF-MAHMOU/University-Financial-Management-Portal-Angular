<?php

namespace App\Http\Controllers;

use App\Models\PaymentMethod;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PaymentMethodController extends Controller
{
    /**
     * Get user's payment methods
     */
    public function index(Request $request)
    {
        $user = $request->user();

        $paymentMethods = $user->paymentMethods;

        // Always include bank and cash options
        $hasBank = $paymentMethods->contains(function ($method) {
            return $method->type === 'bank';
        });
        $hasCash = $paymentMethods->contains(function ($method) {
            return $method->type === 'cash';
        });

        if (!$hasBank) {
            $paymentMethods->push((object)[
                'id' => null,
                'type' => 'bank',
                'card_number' => 'BANK_TRANSFER',
                'address' => 'Bank Transfer',
            ]);
        }

        if (!$hasCash) {
            $paymentMethods->push((object)[
                'id' => null,
                'type' => 'cash',
                'card_number' => 'CASH',
                'address' => 'Cash/Other Payment',
            ]);
        }

        return response()->json([
            'success' => true,
            'payment_methods' => $paymentMethods,
        ]);
    }

    /**
     * Create a new payment method
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'type' => 'required|in:card,bank,cash',
            'card_number' => 'nullable|string',
            'address' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();

        $paymentMethod = PaymentMethod::create([
            'user_id' => $user->id,
            'type' => $request->type,
            'card_number' => $request->card_number,
            'address' => $request->address,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Payment method added successfully',
            'payment_method' => $paymentMethod,
        ], 201);
    }

    /**
     * Delete a payment method
     */
    public function destroy($id)
    {
        $user = request()->user();
        $paymentMethod = PaymentMethod::findOrFail($id);

        if ($paymentMethod->user_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $paymentMethod->delete();

        return response()->json([
            'success' => true,
            'message' => 'Payment method deleted successfully'
        ]);
    }
}

