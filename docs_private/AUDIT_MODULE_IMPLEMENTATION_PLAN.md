# Audit Module Implementation Plan

**Branch:** `feature/audit`
**Epic:** CRM-362 [BACK] Module Audit - Traçabilité administrative
**Date:** 2025-12-31

---

## Current State Analysis

### Existing Code

The audit module currently has **minimal implementation**:

```
backend/src/modules/audit/
├── audit.module.ts          # Empty module (only imports controller)
└── presentation/
    └── controllers/
        └── audit.controller.ts  # Stub: POST /audit/create returns { message: 'create OK' }
```

### What Needs to Be Built

The entire module needs to be implemented from scratch following Clean Architecture patterns used in the codebase.

---

## Implementation Tasks (Jira Mapping)

### Task 1: CRM-363 - Migration & Entity AdminAuditLog

**Objective:** Create the database table and TypeORM entity

#### 1.1 Create Migration File

**File:** `backend/src/infrastructure/database/migrations/XXXXXXXXX-CreateAdminAuditLog.ts`

**Table Schema: `admin_audit_log`**

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK, DEFAULT uuid_generate_v4() | Unique identifier |
| `actor_user_id` | UUID | FK → users(id), NOT NULL | User who performed action |
| `action` | VARCHAR(100) | NOT NULL | Action performed (e.g., 'user.ban', 'subscription.delete') |
| `resource_type` | VARCHAR(50) | NOT NULL | Resource type (e.g., 'user', 'subscription') |
| `resource_id` | VARCHAR(255) | NULL | Resource ID affected |
| `before` | JSONB | NULL | State before action |
| `after` | JSONB | NULL | State after action |
| `ip_address` | VARCHAR(45) | NULL | Client IP (IPv4/IPv6) |
| `user_agent` | TEXT | NULL | Client user agent |
| `severity` | VARCHAR(20) | NOT NULL, DEFAULT 'info' | Severity level: info, warning, critical |
| `success` | BOOLEAN | NOT NULL, DEFAULT true | Whether action succeeded |
| `error_message` | TEXT | NULL | Error message if failed |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT now() | Log creation timestamp |

**Indexes to Create:**

```sql
-- Standard indexes
CREATE INDEX idx_admin_audit_log_actor ON admin_audit_log(actor_user_id);
CREATE INDEX idx_admin_audit_log_action ON admin_audit_log(action);
CREATE INDEX idx_admin_audit_log_resource_type ON admin_audit_log(resource_type);
CREATE INDEX idx_admin_audit_log_severity ON admin_audit_log(severity);
CREATE INDEX idx_admin_audit_log_success ON admin_audit_log(success);
CREATE INDEX idx_admin_audit_log_created_at ON admin_audit_log(created_at);

-- Composite index for common queries
CREATE INDEX idx_admin_audit_log_actor_created ON admin_audit_log(actor_user_id, created_at);
CREATE INDEX idx_admin_audit_log_resource ON admin_audit_log(resource_type, resource_id);

-- GIN indexes for JSONB full-text search
CREATE INDEX idx_admin_audit_log_before_gin ON admin_audit_log USING GIN (before);
CREATE INDEX idx_admin_audit_log_after_gin ON admin_audit_log USING GIN (after);
```

**Foreign Key:**

```sql
ALTER TABLE admin_audit_log
ADD CONSTRAINT fk_admin_audit_log_actor
FOREIGN KEY (actor_user_id) REFERENCES users(id)
ON DELETE SET NULL;  -- Preserve logs even if user is deleted
```

#### 1.2 Create Entity

**File:** `backend/src/infrastructure/database/entities/admin-audit-log.entity.ts`

```typescript
// Entity with:
// - @Entity('admin_audit_log')
// - All columns with proper decorators
// - Enum for Severity (info, warning, critical)
// - @ManyToOne relation to EUser (actor)
// - JSONB columns for before/after
```

#### 1.3 Register Entity

Update `backend/src/infrastructure/config/database.config.ts` to include the new entity.

---

### Task 2: CRM-364 - Service AuditService

**Objective:** Implement the core audit service with all business logic

#### 2.1 Domain Layer

**Files to create:**

```
backend/src/modules/audit/domain/
├── entities/
│   └── audit-log.entity.ts       # Domain entity (immutable)
├── enums/
│   └── severity.enum.ts          # Severity: info, warning, critical
├── repositories/
│   └── audit-log.repository.ts   # Interface (port)
└── value-objects/
    └── audit-action.vo.ts        # Value object for action validation
```

**Domain Entity Properties:**
- Immutable after creation (no update methods)
- Factory method: `AuditLog.create(...)`
- Validation in constructor

#### 2.2 Application Layer

**Files to create:**

```
backend/src/modules/audit/application/
├── dto/
│   ├── create-audit-log.dto.ts      # Input for creating log
│   ├── audit-log-filter.dto.ts      # Filters for querying
│   ├── audit-stats.dto.ts           # Statistics response
│   └── export-audit.dto.ts          # Export configuration
├── ports/
│   └── audit-export.service.ts      # Export interface
├── use-cases/
│   ├── create-audit-log.use-case.ts
│   ├── find-all-audit-logs.use-case.ts
│   ├── find-audit-log-by-id.use-case.ts
│   ├── get-audit-stats.use-case.ts
│   └── export-audit-logs.use-case.ts
└── services/
    └── audit-retention.service.ts   # 18-month retention logic
```

**Filter Capabilities:**

| Filter | Type | Description |
|--------|------|-------------|
| `actorUserId` | UUID | Filter by actor |
| `action` | string | Filter by action type |
| `resourceType` | string | Filter by resource type |
| `resourceId` | string | Filter by specific resource |
| `severity` | enum | Filter by severity level |
| `success` | boolean | Filter by success status |
| `dateFrom` | Date | Start date range |
| `dateTo` | Date | End date range |
| `search` | string | Full-text search in before/after JSONB |
| `page` | number | Pagination |
| `limit` | number | Items per page |
| `sortBy` | string | Sort field |
| `sortOrder` | 'ASC' \| 'DESC' | Sort direction |

**Statistics Response:**

```typescript
interface AuditStats {
  totalLogs: number;
  logsPerDay: { date: string; count: number }[];
  topActions: { action: string; count: number }[];
  failureRate: number;
  bySeverity: { severity: string; count: number }[];
  byResourceType: { resourceType: string; count: number }[];
}
```

#### 2.3 Infrastructure Layer

**Files to create:**

```
backend/src/modules/audit/infrastructure/
├── database/
│   └── repositories/
│       └── audit-log-typeorm.repository.ts  # TypeORM implementation
├── mappers/
│   └── audit-log-orm.mapper.ts              # Domain ↔ ORM mapping
└── services/
    ├── csv-export.service.ts                # CSV export
    └── json-export.service.ts               # JSON export
```

**Repository Methods:**

```typescript
interface IAuditLogRepository {
  create(log: AuditLog): Promise<AuditLog>;
  findById(id: string): Promise<AuditLog | null>;
  findAll(filters: AuditLogFilter): Promise<PaginatedResult<AuditLog>>;
  getStats(period: StatsPeriod): Promise<AuditStats>;
  deleteOlderThan(date: Date): Promise<number>;  // For retention
  searchJsonb(query: string, filters: AuditLogFilter): Promise<PaginatedResult<AuditLog>>;
}
```

---

### Task 3: CRM-365 - Decorator & Interceptor @Audit()

**Objective:** Create automatic audit logging via decorator pattern

#### 3.1 Create Decorator

**File:** `backend/src/modules/audit/presentation/decorators/audit.decorator.ts`

```typescript
// Usage: @Audit('user.ban')
export const AUDIT_KEY = 'audit:action';
export const Audit = (action: string) => SetMetadata(AUDIT_KEY, action);
```

#### 3.2 Create Interceptor

**File:** `backend/src/modules/audit/presentation/interceptors/audit.interceptor.ts`

**Interceptor Responsibilities:**

1. **Before Execution:**
   - Extract `action` from decorator metadata
   - Get `actorUserId` from JWT (request.user)
   - Get `ip_address` from request
   - Get `user_agent` from request headers
   - Capture `before` state (if applicable - fetch resource)

2. **After Execution:**
   - Capture `after` state from response
   - Determine `success` = true
   - Create audit log via AuditService

3. **On Error:**
   - Set `success` = false
   - Capture `error_message`
   - Still create audit log
   - Re-throw error

**Interceptor Flow:**

```
Request → Extract Metadata → Capture Before State
    ↓
Execute Handler
    ↓
Success? → Capture After State → Create Log (success=true)
    ↓
Error? → Capture Error → Create Log (success=false) → Re-throw
```

#### 3.3 Resource State Capture

For capturing `before` state, the interceptor needs to:
- Parse `resourceType` and `resourceId` from route params or body
- Optionally fetch current state from database before modification

**Configuration options for @Audit():**

```typescript
@Audit({
  action: 'user.ban',
  resourceType: 'user',
  resourceIdParam: 'id',      // Route param name
  captureBeforeState: true,   // Fetch before state
  severity: 'warning'
})
```

---

### Task 4: CRM-366 - Controllers & DTOs

**Objective:** Implement REST API endpoints with proper security

#### 4.1 DTOs

**Files to create:**

```
backend/src/modules/audit/presentation/dto/
├── create-audit-log.request.dto.ts    # POST body
├── audit-log-filter.request.dto.ts    # Query params
├── audit-log.response.dto.ts          # Single log response
├── audit-logs-paginated.response.dto.ts
├── audit-stats.response.dto.ts
└── export-audit.request.dto.ts        # Export params
```

#### 4.2 Controller Endpoints

**File:** `backend/src/modules/audit/presentation/controllers/audit.controller.ts`

| Method | Endpoint | Description | Guards |
|--------|----------|-------------|--------|
| POST | `/audit/create` | Create manual audit log | Admin, MFA |
| GET | `/audit/logs` | List logs with filters | Admin, MFA |
| GET | `/audit/logs/:id` | Get log details | Admin, MFA |
| GET | `/audit/stats` | Get statistics | Admin, MFA |
| GET | `/audit/export` | Export logs (CSV/JSON) | Admin, MFA |

#### 4.3 Security Implementation

**Guards to apply:**

```typescript
@Controller('audit')
@ApiTags('Audit')
@UseGuards(JwtAuthGuard, RolesGuard)  // Already global, but explicit
@Roles('user_admin', 'super_admin')   // Admin only
export class AuditController {
  // MFA requirement: Need to verify user.mfaEnabled === true
  // Create custom guard or check in service
}
```

**MFA Guard (new):**

**File:** `backend/src/modules/audit/presentation/guards/mfa-required.guard.ts`

```typescript
// Checks if user has MFA enabled for sensitive audit access
// Returns 403 if mfaEnabled === false
```

#### 4.4 Swagger Documentation

All endpoints should have:
- `@ApiOperation({ summary: '...' })`
- `@ApiResponse({ status: 200, type: ResponseDto })`
- `@ApiBearerAuth()`
- `@ApiQuery()` for filters

---

## File Structure Summary

```
backend/src/modules/audit/
├── domain/
│   ├── entities/
│   │   └── audit-log.entity.ts
│   ├── enums/
│   │   └── severity.enum.ts
│   ├── repositories/
│   │   └── audit-log.repository.ts
│   └── value-objects/
│       └── audit-action.vo.ts
├── application/
│   ├── dto/
│   │   ├── create-audit-log.dto.ts
│   │   ├── audit-log-filter.dto.ts
│   │   ├── audit-stats.dto.ts
│   │   └── export-audit.dto.ts
│   ├── ports/
│   │   └── audit-export.service.ts
│   ├── use-cases/
│   │   ├── create-audit-log.use-case.ts
│   │   ├── find-all-audit-logs.use-case.ts
│   │   ├── find-audit-log-by-id.use-case.ts
│   │   ├── get-audit-stats.use-case.ts
│   │   └── export-audit-logs.use-case.ts
│   └── services/
│       └── audit-retention.service.ts
├── infrastructure/
│   ├── database/
│   │   └── repositories/
│   │       └── audit-log-typeorm.repository.ts
│   ├── mappers/
│   │   └── audit-log-orm.mapper.ts
│   └── services/
│       ├── csv-export.service.ts
│       └── json-export.service.ts
├── presentation/
│   ├── controllers/
│   │   └── audit.controller.ts
│   ├── decorators/
│   │   └── audit.decorator.ts
│   ├── dto/
│   │   ├── create-audit-log.request.dto.ts
│   │   ├── audit-log-filter.request.dto.ts
│   │   ├── audit-log.response.dto.ts
│   │   ├── audit-logs-paginated.response.dto.ts
│   │   ├── audit-stats.response.dto.ts
│   │   └── export-audit.request.dto.ts
│   ├── guards/
│   │   └── mfa-required.guard.ts
│   ├── interceptors/
│   │   └── audit.interceptor.ts
│   └── mappers/
│       └── audit-presentation.mapper.ts
└── audit.module.ts

backend/src/infrastructure/database/
├── entities/
│   └── admin-audit-log.entity.ts      # NEW
└── migrations/
    └── XXXXXXXXX-CreateAdminAuditLog.ts  # NEW
```

---

## Implementation Order

### Phase 1: Foundation (CRM-363)
1. Create migration for `admin_audit_log` table
2. Create TypeORM entity `AdminAuditLogEntity`
3. Register entity in database config
4. Run migration to verify

### Phase 2: Core Service (CRM-364)
1. Create domain layer (entity, enum, repository interface)
2. Create application DTOs
3. Create infrastructure repository implementation
4. Create mappers
5. Create use cases
6. Create export services (CSV/JSON)
7. Create retention service

### Phase 3: Automatic Logging (CRM-365)
1. Create `@Audit()` decorator
2. Create `AuditInterceptor`
3. Register interceptor (module-level, not global)
4. Add `@Audit()` to admin actions in other modules

### Phase 4: API & Security (CRM-366)
1. Create request/response DTOs
2. Create MFA guard
3. Implement controller endpoints
4. Add Swagger documentation
5. Write tests

### Phase 5: Testing & Validation
1. Unit tests for all use cases
2. Unit tests for repository
3. Unit tests for interceptor
4. Integration tests for endpoints
5. Verify 100% coverage

---

## Technical Decisions

### Why JSONB with GIN Index?

- Full-text search capability on before/after states
- Flexible schema for different resource types
- GIN index provides efficient containment queries
- PostgreSQL native, no external dependencies

### Why Logs Are Immutable?

- Audit integrity: logs cannot be tampered with
- No UPDATE/DELETE operations on the table
- Only INSERT and SELECT
- Retention handled by scheduled job (DELETE old records)

### Why MFA Required?

- Audit logs contain sensitive information
- Additional security layer for admin access
- Compliance requirement for administrative traceability

### Retention Strategy

- 18-month retention period
- Scheduled job (cron) runs daily
- Deletes records where `created_at < NOW() - INTERVAL '18 months'`
- Configurable via environment variable

---

## Dependencies

### New Packages (if needed)

None required. Using existing:
- `typeorm` for database
- `class-validator` for DTOs
- `@nestjs/schedule` for retention job
- Native Node.js for CSV generation

### Module Dependencies

```typescript
// audit.module.ts imports
imports: [
  TypeOrmModule.forFeature([AdminAuditLogEntity]),
  forwardRef(() => UsersModule),  // For user relation
  ScheduleModule,                  // For retention job
]
```

---

## Acceptance Criteria Checklist

| Criteria | Task | Status |
|----------|------|--------|
| Table admin_audit_log migrée | CRM-363 | Pending |
| Entity complète avec JSONB | CRM-363 | Pending |
| Tous endpoints fonctionnels | CRM-366 | Pending |
| Filtres avancés OK | CRM-364 | Pending |
| Accès admin uniquement | CRM-366 | Pending |
| Index GIN performants | CRM-363 | Pending |
| Tests coverage 100% | All | Pending |
| Documentation Swagger | CRM-366 | Pending |
| Decorator fonctionnel | CRM-365 | Pending |
| Interceptor capture tout | CRM-365 | Pending |
| Export CSV/JSON | CRM-364 | Pending |
| Rétention 18 mois | CRM-364 | Pending |
| MFA requis | CRM-366 | Pending |

---

## Questions to Clarify

1. **MFA Verification:** How is MFA currently verified? Need to check if there's an existing MFA verification flow or if we need to create a new guard.

2. **Resource State Capture:** For the `@Audit()` decorator, should we automatically fetch the `before` state from the database, or should the controller pass it explicitly?

3. **Export Size Limits:** Should there be a limit on export size (e.g., max 10,000 records per export)?

4. **Real-time Notifications:** Should critical severity logs trigger real-time notifications to super admins?

5. **Audit Actions to Track:** Which actions in existing modules should be decorated with `@Audit()`? Need a list of admin actions.

---

## Notes

- Follow existing Clean Architecture patterns from `user` and `auth` modules
- Use existing decorators (`@Roles`, `@Public`) as reference
- Reuse existing guards where possible
- Keep consistent naming conventions
