# Server-Side Sessions Implementation (BONUS)

## Overview
This document explains the server-side sessions implementation for dashboard preferences, which fulfills the bonus requirement for Milestone 2.

## Feature: Dashboard Preferences

### What is stored in server-side sessions?
- Dashboard layout preferences (default, compact, expanded)
- Visible widgets configuration
- Collapsed sections state
- Default view preference
- Items per page setting
- UI theme preference (light/dark)

### Why Server-Side Sessions?

#### 1. **Security**
- Preferences are stored securely on the server, not accessible via client-side scripts
- Prevents XSS attacks from accessing user preferences
- Server validates and sanitizes all session data

#### 2. **Privacy**
- User preferences are not exposed in browser localStorage, sessionStorage, or cookies
- Protects user privacy and prevents data leakage
- Session data is encrypted and stored in the database

#### 3. **Consistency**
- Preferences persist across different devices/browsers for the same user session
- Provides consistent user experience during active session
- Automatically cleared on logout for security

#### 4. **Performance**
- Server-side sessions (stored in database) are faster than multiple database queries
- Sessions are cached and optimized for quick access
- Reduces database load for temporary UI state

#### 5. **Clean Separation**
- Temporary UI state (dashboard layout, collapsed sections) vs permanent user data (profile, invoices)
- Sessions are perfect for temporary data that doesn't need to survive logout
- Keeps database clean from unnecessary temporary data

#### 6. **Server-Side Control**
- Server can validate, sanitize, and manage session data
- Prevents client-side manipulation
- Centralized session management

### Why Dashboard Preferences Specifically?

Dashboard preferences are an ideal candidate for server-side sessions because:
- They are temporary UI state that changes frequently
- They don't need to persist after logout (unlike user profile data)
- They improve UX by remembering user's preferred layout
- They are user-specific but not sensitive enough for permanent database storage
- They demonstrate the difference between temporary session data and permanent user data

### Implementation Details

#### Backend
- **Controller**: `DashboardController.php`
- **Routes**: `/api/dashboard/preferences` (GET, POST, DELETE)
- **Session Storage**: Database (configured in `config/session.php`)
- **Session Key**: `dashboard_preferences_{user_id}` (scoped to user ID)

#### Frontend
- **Service**: `ApiService` with dashboard preference methods
- **Usage**: Can be integrated into dashboard components to save/load preferences

### API Endpoints

#### GET `/api/dashboard/preferences`
Returns current dashboard preferences from server-side session.

**Response:**
```json
{
  "success": true,
  "preferences": {
    "layout": "default",
    "visibleWidgets": ["invoices", "payments", "notifications"],
    "collapsedSections": [],
    "defaultView": "overview",
    "itemsPerPage": 10,
    "theme": "light"
  },
  "session_id": "abc123..."
}
```

#### POST `/api/dashboard/preferences`
Saves dashboard preferences to server-side session.

**Request Body:**
```json
{
  "layout": "compact",
  "visibleWidgets": ["invoices", "payments"],
  "theme": "dark"
}
```

#### DELETE `/api/dashboard/preferences`
Clears dashboard preferences from session.

### Session Configuration

Sessions are configured in `config/session.php`:
- **Driver**: `database` (stored in `sessions` table)
- **Lifetime**: 120 minutes (2 hours)
- **Encryption**: Enabled for security
- **HTTP Only**: Enabled (prevents JavaScript access)

### Database Schema

Sessions are stored in the `sessions` table:
- `id`: Session ID (primary key)
- `user_id`: Foreign key to users table (nullable)
- `ip_address`: Client IP address
- `user_agent`: Browser user agent
- `payload`: Encrypted session data
- `last_activity`: Timestamp of last activity

### Testing

To test server-side sessions:

1. **Login** as any user
2. **Call GET** `/api/dashboard/preferences` - should return default preferences
3. **Call POST** `/api/dashboard/preferences` with custom preferences
4. **Call GET** again - should return saved preferences
5. **Logout** - session is cleared
6. **Login again** - preferences reset to defaults

### Comparison: Server-Side Sessions vs Client-Side Storage

| Feature | Server-Side Sessions | localStorage/sessionStorage |
|---------|---------------------|---------------------------|
| Security | ✅ Secure, server-controlled | ❌ Accessible via JavaScript |
| Privacy | ✅ Not exposed to client | ❌ Visible in browser dev tools |
| Validation | ✅ Server validates data | ❌ Client can manipulate |
| Cross-device | ✅ Consistent across devices | ❌ Device-specific |
| Performance | ✅ Optimized caching | ⚠️ Browser-dependent |
| Logout cleanup | ✅ Automatic | ❌ Manual cleanup needed |

### Conclusion

Server-side sessions provide a secure, performant, and user-friendly way to store temporary UI preferences. This implementation demonstrates the proper use of server-side sessions for temporary data that improves user experience without cluttering the database with permanent records.

