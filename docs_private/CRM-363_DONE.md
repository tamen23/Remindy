# CRM-363 [BACK] Migration & Entity AdminAuditLog

**Status:** ✅ DONE
**Branch:** `feature/audit`
**Date:** 2025-01-01

---

## Deliverables

### Files Created

| File | Description |
|------|-------------|
| `src/modules/audit/domain/enums/severity.enum.ts` | Severity enum (INFO, WARNING, CRITICAL) |
| `src/infrastructure/database/migrations/1735700000000-CreateAdminAuditLog.ts` | Migration file |
| `src/infrastructure/database/entities/admin-audit-log.entity.ts` | TypeORM entity |

### Files Modified

| File | Change |
|------|--------|
| `src/modules/audit/audit.module.ts` | Added TypeORM entity registration |

---

## Implementation Details

### Severity Enum

```typescript
export enum Severity {
  INFO = 'info',
  WARNING = 'warning',
  CRITICAL = 'critical',
}
```

### Table Schema: `admin_audit_log`

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | UUID | PK, DEFAULT uuid_generate_v4() |
| `actor_user_id` | UUID | FK → users(id), ON DELETE SET NULL, nullable |
| `action` | VARCHAR(100) | NOT NULL |
| `resource_type` | VARCHAR(50) | NOT NULL |
| `resource_id` | VARCHAR(255) | nullable |
| `before` | JSONB | nullable |
| `after` | JSONB | nullable |
| `ip_address` | VARCHAR(45) | nullable |
| `user_agent` | TEXT | nullable |
| `severity` | VARCHAR(20) | NOT NULL, DEFAULT 'info', CHECK IN ('info', 'warning', 'critical') |
| `success` | BOOLEAN | NOT NULL, DEFAULT true |
| `error_message` | TEXT | nullable |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT now() |

### Indexes Created

**Standard Indexes:**
- `idx_admin_audit_log_actor_user_id` - actor_user_id
- `idx_admin_audit_log_action` - action
- `idx_admin_audit_log_resource_type` - resource_type
- `idx_admin_audit_log_severity` - severity
- `idx_admin_audit_log_success` - success
- `idx_admin_audit_log_created_at` - created_at

**Composite Indexes:**
- `idx_admin_audit_log_actor_created` - (actor_user_id, created_at)
- `idx_admin_audit_log_resource` - (resource_type, resource_id)

**GIN Indexes (JSONB):**
- `idx_admin_audit_log_before_gin` - USING GIN (before)
- `idx_admin_audit_log_after_gin` - USING GIN (after)

### Entity Relation

```typescript
@ManyToOne(() => EUser, { nullable: true, onDelete: 'SET NULL' })
@JoinColumn({ name: 'actor_user_id' })
actor: EUser | null;
```

---

## Acceptance Criteria

| Criteria | Status |
|----------|--------|
| Migration passe | ✅ Ready (run `npm run migration:run`) |
| Entity complète | ✅ Done |
| Index GIN créés | ✅ Done |

---

## How to Run Migration

```bash
cd backend
npm run migration:run
```

## How to Revert Migration

```bash
cd backend
npm run migration:revert
```
