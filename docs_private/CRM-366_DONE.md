# CRM-366 [BACK] Controllers & DTOs - API complète

**Status:** ✅ DONE
**Branch:** `feature/audit`
**Date:** 2025-01-01

---

## Deliverables

### Files Created

| Folder | File | Description |
|--------|------|-------------|
| `presentation/dto/` | `create-audit-log.request.dto.ts` | Create request DTO with validation |
| `presentation/dto/` | `audit-log-filter.request.dto.ts` | Filter, Export, Stats request DTOs |
| `presentation/dto/` | `audit-log.response.dto.ts` | Log response DTOs |
| `presentation/dto/` | `audit-stats.response.dto.ts` | Stats response DTOs |
| `presentation/dto/` | `index.ts` | DTO exports |
| `presentation/guards/` | `mfa-required.guard.ts` | MFA verification guard |

### Files Modified

| File | Change |
|------|--------|
| `presentation/controllers/audit.controller.ts` | Full implementation with all endpoints |
| `audit.module.ts` | Added MfaRequiredGuard and EUser entity |

---

## API Endpoints

| Method | Endpoint | Description | Security |
|--------|----------|-------------|----------|
| `POST` | `/audit/create` | Create manual audit log | Admin |
| `GET` | `/audit/logs` | List logs with filters | Admin + MFA |
| `GET` | `/audit/logs/:id` | Get log details | Admin + MFA |
| `GET` | `/audit/stats` | Get statistics | Admin + MFA |
| `GET` | `/audit/export` | Export CSV/JSON | Admin + MFA |

---

## Request DTOs

### CreateAuditLogRequestDto

```typescript
{
  action: string;           // Required, max 100 chars
  resourceType: string;     // Required, max 50 chars
  resourceId?: string;      // Optional
  before?: object;          // Optional JSONB
  after?: object;           // Optional JSONB
  severity?: Severity;      // Optional: info, warning, critical
  success?: boolean;        // Optional, default true
  errorMessage?: string;    // Optional
}
```

### AuditLogFilterRequestDto

```typescript
{
  actorUserId?: string;     // UUID filter
  action?: string;          // Action filter
  resourceType?: string;    // Resource type filter
  resourceId?: string;      // Resource ID filter
  severity?: Severity;      // Severity filter
  success?: boolean;        // Success filter
  dateFrom?: string;        // ISO 8601 date
  dateTo?: string;          // ISO 8601 date
  search?: string;          // JSONB full-text search
  page?: number;            // Default 1, min 1
  limit?: number;           // Default 20, max 100
  sortBy?: string;          // createdAt, action, severity
  sortOrder?: string;       // ASC, DESC
}
```

### ExportAuditLogsRequestDto

```typescript
{
  format?: 'csv' | 'json';  // Default: json
  // ... same filters as AuditLogFilterRequestDto
}
```

### AuditStatsRequestDto

```typescript
{
  dateFrom?: string;        // ISO 8601, default: 30 days ago
  dateTo?: string;          // ISO 8601, default: now
}
```

---

## Response DTOs

### AuditLogResponseDto

```typescript
{
  id: string;
  actorUserId: string | null;
  action: string;
  resourceType: string;
  resourceId: string | null;
  before: object | null;
  after: object | null;
  ipAddress: string | null;
  userAgent: string | null;
  severity: Severity;
  success: boolean;
  errorMessage: string | null;
  createdAt: Date;
}
```

### PaginatedAuditLogsResponseDto

```typescript
{
  data: AuditLogResponseDto[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
```

### AuditStatsResponseDto

```typescript
{
  totalLogs: number;
  logsPerDay: { date: string; count: number }[];
  topActions: { action: string; count: number }[];
  failureRate: number;
  bySeverity: { severity: Severity; count: number }[];
  byResourceType: { resourceType: string; count: number }[];
}
```

---

## Security Implementation

### Guards Applied

| Guard | Scope | Description |
|-------|-------|-------------|
| `JwtAuthGuard` | Controller | JWT authentication required |
| `RolesGuard` | Controller | Admin/Super Admin role required |
| `MfaRequiredGuard` | Read endpoints | MFA must be enabled |

### MfaRequiredGuard

```typescript
// Queries database to verify user.mfaEnabled === true
// Returns 403 if MFA is not enabled
@UseGuards(MfaRequiredGuard)
@Get('logs')
async findAll() { ... }
```

### Roles Applied

```typescript
@Roles(Role.USER_ADMIN, Role.SUPER_ADMIN)
```

---

## Swagger Documentation

All endpoints documented with:
- `@ApiOperation` - Summary
- `@ApiResponse` - Status codes (200, 201, 400, 401, 403, 404)
- `@ApiBearerAuth` - JWT token required
- `@ApiParam` - Path parameters
- `@ApiQuery` - Query parameters
- `@ApiProperty` - DTO fields

---

## Acceptance Criteria

| Criteria | Status |
|----------|--------|
| POST /audit/create | ✅ Done |
| GET /audit/logs (avec filtres) | ✅ Done |
| GET /audit/logs/:id | ✅ Done |
| GET /audit/stats | ✅ Done |
| GET /audit/export (CSV/JSON) | ✅ Done |
| Guards admin uniquement | ✅ Done |
| MFA requis pour consultation | ✅ Done |
| Documentation Swagger | ✅ Done |

---

## Export Functionality

### CSV Export

```
Content-Type: text/csv
Content-Disposition: attachment; filename="audit-logs-2025-01-01.csv"
```

### JSON Export

```
Content-Type: application/json
Content-Disposition: attachment; filename="audit-logs-2025-01-01.json"
```

---

## Notes

- MFA guard queries database on each request (could be cached in future)
- Export limited to 10,000 records
- Stats default to last 30 days if no date range provided
- All dates in ISO 8601 format
