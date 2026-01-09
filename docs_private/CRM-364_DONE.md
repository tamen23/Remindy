# CRM-364 [BACK] Service AuditService

**Status:** ✅ DONE
**Branch:** `feature/audit`
**Date:** 2025-01-01

---

## Deliverables

### Files Created

| Layer | File | Description |
|-------|------|-------------|
| **Domain** | `domain/entities/audit-log.entity.ts` | Domain entity (immutable) |
| **Domain** | `domain/repositories/audit-log.repository.ts` | Repository interface + types |
| **Application** | `application/dto/create-audit-log.dto.ts` | Create DTO |
| **Application** | `application/dto/audit-log-filter.dto.ts` | Filter & Export DTOs |
| **Application** | `application/dto/audit-log-response.dto.ts` | Response DTOs |
| **Application** | `application/dto/audit-stats.dto.ts` | Stats DTOs |
| **Application** | `application/dto/index.ts` | DTO exports |
| **Application** | `application/ports/audit-export.service.ts` | Export service interface |
| **Application** | `application/use-cases/create-audit-log.use-case.ts` | Create log use case |
| **Application** | `application/use-cases/find-all-audit-logs.use-case.ts` | Find all with filters |
| **Application** | `application/use-cases/find-audit-log-by-id.use-case.ts` | Find by ID |
| **Application** | `application/use-cases/get-audit-stats.use-case.ts` | Statistics use case |
| **Application** | `application/use-cases/export-audit-logs.use-case.ts` | Export use case |
| **Application** | `application/use-cases/index.ts` | Use case exports |
| **Infrastructure** | `infrastructure/mappers/audit-log.mapper.ts` | Domain ↔ ORM mapper |
| **Infrastructure** | `infrastructure/repositories/audit-log-typeorm.repository.ts` | TypeORM repository |
| **Infrastructure** | `infrastructure/services/audit-export.service.ts` | CSV/JSON export |

### Files Modified

| File | Change |
|------|--------|
| `audit.module.ts` | Wired up all providers, repositories, use cases |

---

## Implementation Details

### Domain Entity

```typescript
// Immutable audit log with factory methods
AuditLog.create({...})     // Create new
AuditLog.fromProps({...})  // Reconstitute from DB
```

### Repository Interface

```typescript
abstract class IAuditLogRepository {
  create(auditLog: AuditLog): Promise<AuditLog>;
  findById(id: string): Promise<AuditLog | null>;
  findAll(filter: AuditLogFilter): Promise<PaginatedResult<AuditLog>>;
  getStats(period: StatsPeriod): Promise<AuditStats>;
  deleteOlderThan(date: Date): Promise<number>;  // For retention
  findAllForExport(filter: AuditLogFilter): Promise<AuditLog[]>;
}
```

### Filter Capabilities

| Filter | Type | Description |
|--------|------|-------------|
| `actorUserId` | string | Filter by actor |
| `action` | string | Filter by action type |
| `resourceType` | string | Filter by resource type |
| `resourceId` | string | Filter by specific resource |
| `severity` | enum | Filter by severity level |
| `success` | boolean | Filter by success status |
| `dateFrom` | Date | Start date range |
| `dateTo` | Date | End date range |
| `search` | string | JSONB full-text search in before/after |
| `page` | number | Pagination (default: 1) |
| `limit` | number | Items per page (default: 20) |
| `sortBy` | string | Sort field (createdAt, action, severity) |
| `sortOrder` | ASC/DESC | Sort direction (default: DESC) |

### Statistics Response

```typescript
interface AuditStats {
  totalLogs: number;
  logsPerDay: { date: string; count: number }[];
  topActions: { action: string; count: number }[];  // Top 10
  failureRate: number;  // Percentage
  bySeverity: { severity: Severity; count: number }[];
  byResourceType: { resourceType: string; count: number }[];  // Top 10
}
```

### Export Service

- **CSV Export:** Proper escaping for commas, quotes, newlines
- **JSON Export:** Pretty-printed with 2-space indentation
- **Limit:** 10,000 records max per export

### Use Cases

| Use Case | Method | Description |
|----------|--------|-------------|
| `CreateAuditLogUseCase` | `execute(dto)` | Create new audit log |
| `FindAllAuditLogsUseCase` | `execute(filter)` | Paginated list with filters |
| `FindAuditLogByIdUseCase` | `execute(id)` | Get single log (throws 404) |
| `GetAuditStatsUseCase` | `execute(period)` | Statistics for date range |
| `ExportAuditLogsUseCase` | `execute(dto)` | Export CSV/JSON |

---

## Module Exports

```typescript
exports: [
  TypeOrmModule,
  IAuditLogRepository,    // For other modules to create logs
  CreateAuditLogUseCase,  // For interceptor/decorator
]
```

---

## Acceptance Criteria

| Criteria | Status |
|----------|--------|
| Création logs OK | ✅ Done |
| Filtres avancés | ✅ Done |
| Export fonctionnel | ✅ Done (CSV/JSON) |
| Stats calculées | ✅ Done |

---

## Notes

- Logs are **immutable** - no update/delete methods exposed
- JSONB search uses `ILIKE` for text matching in before/after
- Export limited to 10,000 records for safety
- `deleteOlderThan()` available for retention job (18 months)
