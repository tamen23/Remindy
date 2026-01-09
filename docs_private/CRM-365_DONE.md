# CRM-365 [BACK] Decorator & Interceptor @Audit()

**Status:** ✅ DONE
**Branch:** `feature/audit`
**Date:** 2025-01-01

---

## Deliverables

### Files Created

| File | Description |
|------|-------------|
| `presentation/decorators/audit.decorator.ts` | @Audit() decorator with config |
| `presentation/interceptors/audit.interceptor.ts` | Interceptor for automatic logging |

### Files Modified

| File | Change |
|------|--------|
| `audit.module.ts` | Added AuditInterceptor to providers and exports |

---

## Implementation Details

### @Audit() Decorator

```typescript
interface AuditConfig {
  action: string;           // e.g., 'user.ban', 'subscription.delete'
  resourceType: string;     // e.g., 'user', 'subscription'
  resourceIdParam?: string; // Route param name for resource ID
  resourceIdBody?: string;  // Body field name for resource ID
  severity?: Severity;      // Optional: info, warning, critical
}

// Usage
@Audit({ action: 'user.ban', resourceType: 'user', resourceIdParam: 'id' })
async banUser(@Param('id') id: string) { ... }
```

### AuditInterceptor

**Captures automatically:**

| Field | Source |
|-------|--------|
| `actorUserId` | JWT token (`request.user.userId`) |
| `action` | From @Audit() decorator config |
| `resourceType` | From @Audit() decorator config |
| `resourceId` | Route param or body field |
| `before` | Request body (POST/PUT/PATCH) or params (DELETE) |
| `after` | Response body |
| `ipAddress` | `x-forwarded-for`, `x-real-ip`, or socket address |
| `userAgent` | Request header |
| `severity` | From decorator or default (INFO/WARNING on error) |
| `success` | true on success, false on error |
| `errorMessage` | Error message if failed |

**Features:**

1. **Fire and forget** - Audit log creation doesn't block response
2. **Sensitive data redaction** - Passwords, tokens, secrets are replaced with `[REDACTED]`
3. **Error handling** - Logs failures with `success=false` and error message
4. **Proxy support** - Correctly extracts IP behind reverse proxy

### Sensitive Fields Redacted

```typescript
const sensitiveFields = [
  'password',
  'passwordHash',
  'token',
  'accessToken',
  'refreshToken',
  'secret',
  'mfaSecret',
  'apiKey',
];
```

---

## Usage Examples

### Simple Usage

```typescript
@Audit({ action: 'user.ban', resourceType: 'user', resourceIdParam: 'id' })
@Put(':id/ban')
async banUser(@Param('id') id: string) {
  return this.userService.ban(id);
}
```

### With Severity

```typescript
@Audit({
  action: 'user.delete',
  resourceType: 'user',
  resourceIdParam: 'id',
  severity: Severity.CRITICAL
})
@Delete(':id')
async deleteUser(@Param('id') id: string) {
  return this.userService.delete(id);
}
```

### With Body Resource ID

```typescript
@Audit({
  action: 'subscription.create',
  resourceType: 'subscription',
  resourceIdBody: 'id'
})
@Post()
async createSubscription(@Body() dto: CreateDto) {
  return this.subscriptionService.create(dto);
}
```

---

## How to Apply to Other Modules

1. Import AuditModule in the target module:
   ```typescript
   imports: [AuditModule]
   ```

2. Apply interceptor to controller or method:
   ```typescript
   @UseInterceptors(AuditInterceptor)
   @Controller('admin/users')
   export class AdminUserController { ... }
   ```

3. Add @Audit() decorator to methods that should be audited:
   ```typescript
   @Audit({ action: 'user.ban', resourceType: 'user', resourceIdParam: 'id' })
   async banUser() { ... }
   ```

---

## Acceptance Criteria

| Criteria | Status |
|----------|--------|
| Decorator fonctionnel | ✅ Done |
| Interceptor capture tout | ✅ Done |
| Logs créés automatiquement | ✅ Done |

---

## Notes

- Interceptor is **not global** - must be applied per controller/method
- Audit logs are created asynchronously (fire and forget)
- Failed audit log creation is logged to console but doesn't fail the request
- Works with or without authenticated user (actorUserId will be null)
