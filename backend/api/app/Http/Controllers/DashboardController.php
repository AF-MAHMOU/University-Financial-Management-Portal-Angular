<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class DashboardController extends Controller
{
    /**
     * Get dashboard preferences from server-side session
     * 
     * BONUS FEATURE: Server-side Sessions
     * 
     * This demonstrates server-side sessions for storing user dashboard preferences.
     * 
     * Justification for using server-side sessions instead of client-side storage:
     * 
     * 1. Security: Preferences are stored securely on the server, not accessible 
     *    via client-side scripts or browser dev tools. This prevents XSS attacks 
     *    from accessing user preferences.
     * 
     * 2. Privacy: User preferences are not exposed in browser localStorage, 
     *    sessionStorage, or cookies. This protects user privacy and prevents 
     *    data leakage.
     * 
     * 3. Consistency: Preferences persist across different devices/browsers for 
     *    the same user session, providing a consistent experience.
     * 
     * 4. Performance: Server-side sessions (stored in database) are faster than 
     *    multiple database queries for temporary UI state data. Sessions are 
     *    cached and optimized for quick access.
     * 
     * 5. Clean separation: Temporary UI state (dashboard layout, collapsed 
     *    sections) vs permanent user data (profile, invoices). Sessions are 
     *    perfect for temporary data that doesn't need to survive logout.
     * 
     * 6. Server-side control: The server can validate, sanitize, and manage 
     *    session data, preventing client-side manipulation.
     * 
     * Why dashboard preferences specifically?
     * - They are temporary UI state that changes frequently
     * - They don't need to persist after logout (unlike user profile data)
     * - They improve UX by remembering user's preferred layout
     * - They are user-specific but not sensitive enough for database storage
     */
    public function getPreferences(Request $request)
    {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 401);
        }

        // Get preferences from server-side session
        // Session key is scoped to user ID to ensure user-specific preferences
        $sessionKey = 'dashboard_preferences_' . $user->id;
        $preferences = $request->session()->get($sessionKey, [
            'layout' => 'default', // 'default', 'compact', 'expanded'
            'visibleWidgets' => ['invoices', 'payments', 'notifications'], // Which widgets to show
            'collapsedSections' => [], // Which sections are collapsed
            'defaultView' => 'overview', // Default dashboard view
            'itemsPerPage' => 10, // Default pagination
            'theme' => 'light', // UI theme preference
        ]);

        return response()->json([
            'success' => true,
            'preferences' => $preferences,
            'session_id' => $request->session()->getId(), // For debugging/demonstration
        ]);
    }

    /**
     * Save dashboard preferences to server-side session
     */
    public function savePreferences(Request $request)
    {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 401);
        }

        $validator = Validator::make($request->all(), [
            'layout' => 'sometimes|in:default,compact,expanded',
            'visibleWidgets' => 'sometimes|array',
            'collapsedSections' => 'sometimes|array',
            'defaultView' => 'sometimes|string',
            'itemsPerPage' => 'sometimes|integer|min:5|max:100',
            'theme' => 'sometimes|in:light,dark',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        // Get existing preferences (scoped to user ID)
        $sessionKey = 'dashboard_preferences_' . $user->id;
        $existingPreferences = $request->session()->get($sessionKey, []);

        // Merge with new preferences
        $preferences = array_merge($existingPreferences, $request->only([
            'layout',
            'visibleWidgets',
            'collapsedSections',
            'defaultView',
            'itemsPerPage',
            'theme',
        ]));

        // Store in server-side session (scoped to user ID)
        $request->session()->put($sessionKey, $preferences);

        return response()->json([
            'success' => true,
            'message' => 'Dashboard preferences saved successfully',
            'preferences' => $preferences,
        ]);
    }

    /**
     * Clear dashboard preferences from session
     */
    public function clearPreferences(Request $request)
    {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 401);
        }

        $sessionKey = 'dashboard_preferences_' . $user->id;
        $request->session()->forget($sessionKey);

        return response()->json([
            'success' => true,
            'message' => 'Dashboard preferences cleared successfully',
        ]);
    }
}

