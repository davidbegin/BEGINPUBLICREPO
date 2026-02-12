# Sub-Agent Security Architecture

## Overview

This document describes the sub-agent execution pattern implemented for admin commands, as suggested by Twitch chat user 'jittzzu'. This security improvement ensures all incoming admin commands run in isolated contexts with comprehensive audit trails.

## Security Benefits

### 1. Command Isolation
Each admin operation runs in an isolated sub-agent context with:
- Unique command ID for tracking
- Separate execution environment
- Error containment to prevent cascading failures

### 2. Audit Trail
All command executions are logged with structured JSON including:
- Command ID (UUID)
- Executor identity (email and Cloudflare Access sub)
- Route and HTTP method
- Request parameters
- Execution duration
- Success/failure status
- Error details and stack traces (if applicable)

### 3. Error Containment
Errors in admin handlers are caught and logged without affecting other operations:
- Exceptions are captured in the sub-agent context
- Error details are logged with full stack traces
- Graceful error responses are returned to clients
- System remains stable even if individual commands fail

### 4. Performance Tracking
Every command execution includes:
- Start timestamp
- End timestamp
- Duration in milliseconds
- Response headers with tracking metadata

## Implementation

### Middleware Architecture

The `subAgentExecutor` middleware wraps all admin route handlers:

```typescript
export const adminApp = new Hono<{ Bindings: Env }>()
  .use("*", cfAccessGuard())        // Authentication
  .use("*", subAgentExecutor())     // Sub-agent isolation
  .get("/users", ...)               // Admin handlers
  .post("/users/:userId/ban", ...)
  // ... more routes
```

### Execution Flow

1. **Request arrives** → Cloudflare Access validates JWT
2. **CF Access Guard** → Extracts executor identity
3. **Sub-Agent Executor** → Creates isolated execution context
4. **Command Execution** → Handler runs in sub-agent
5. **Audit Logging** → Structured logs written to console
6. **Response** → Headers added with tracking metadata

### Audit Log Format

#### Success Log
```json
{
  "level": "info",
  "message": "SubAgent command completed successfully",
  "timestamp": "2026-02-12T23:45:00.000Z",
  "commandId": "550e8400-e29b-41d4-a716-446655440000",
  "route": "/admin/users/user-123/ban",
  "method": "POST",
  "executor": {
    "email": "admin@example.com",
    "sub": "cloudflare-access-sub-id"
  },
  "durationMs": 234,
  "success": true
}
```

#### Failure Log
```json
{
  "level": "error",
  "message": "SubAgent command failed",
  "timestamp": "2026-02-12T23:45:00.000Z",
  "commandId": "550e8400-e29b-41d4-a716-446655440000",
  "route": "/admin/posts/post-456/delete",
  "method": "POST",
  "executor": {
    "email": "admin@example.com",
    "sub": "cloudflare-access-sub-id"
  },
  "durationMs": 123,
  "success": false,
  "error": {
    "message": "Post not found",
    "stack": "Error: Post not found\n    at handleDeletePost..."
  }
}
```

### Response Headers

Every admin response includes tracking headers:

- `X-Command-Id`: UUID of the command execution
- `X-Command-Duration-Ms`: Execution time in milliseconds

These headers enable:
- Client-side tracking and debugging
- Correlation with server logs
- Performance monitoring
- Issue reporting

## Usage in Handlers

Handlers can access the command ID if needed:

```typescript
export async function handleBanUser(c: AdminContext) {
  const commandId = c.get('commandId');
  // Use commandId for additional tracking or logging
  // ...
}
```

## Monitoring and Alerting

The structured JSON logs can be:
1. **Ingested** by Cloudflare Workers Logs
2. **Exported** to external log aggregation systems
3. **Analyzed** for security patterns and anomalies
4. **Alerted** on specific failure patterns

### Example Queries

**Find all failed commands by a specific admin:**
```
level:error executor.email:"admin@example.com"
```

**Find slow commands (>1000ms):**
```
level:info durationMs:>1000
```

**Track a specific command execution:**
```
commandId:"550e8400-e29b-41d4-a716-446655440000"
```

## Security Considerations

### What This Protects Against

1. **Unauthorized access** - Cloudflare Access enforces authentication
2. **Cascading failures** - Sub-agents isolate errors
3. **Lack of accountability** - Full audit trail of all actions
4. **Performance issues** - Duration tracking identifies slow operations

### What This Does NOT Protect Against

1. **Malicious admins** - Authenticated admins can still perform their allowed actions
2. **RBAC violations** - No role-based access control (all authenticated admins have equal access)
3. **Input validation** - Handlers must still validate inputs
4. **Business logic errors** - Sub-agents don't prevent logical mistakes

## Future Enhancements

Potential improvements to consider:

1. **Role-Based Access Control (RBAC)** - Different admin permission levels
2. **Rate Limiting** - Per-admin command rate limits
3. **Approval Workflows** - Multi-admin approval for critical operations
4. **Persistent Audit Log** - Store audit logs in Durable Objects or D1
5. **Real-time Alerts** - Webhook notifications for critical actions
6. **Command Replay** - Ability to replay/undo certain operations

## Testing

Tests are located in `/apps/api/test/sub-agent-executor.test.ts` and verify:

- Command ID generation and header injection
- Error handling and graceful failure
- Context variable propagation
- Audit log formatting

Note: Tests require Cloudflare Workers environment via vitest-pool-workers.

## Credits

Security improvement suggested by Twitch chat user **jittzzu**.

Implementation date: February 12, 2026
