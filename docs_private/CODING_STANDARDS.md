# Coding Standards - Remindy Backend

## 1. Prettier Configuration

```json
{
  "semi": true,                    // Semicolons required
  "trailingComma": "all",          // Trailing commas everywhere
  "singleQuote": true,             // Single quotes for strings
  "printWidth": 100,               // Max line width: 100 chars
  "tabWidth": 2,                   // 2 spaces indentation
  "useTabs": false,                // Spaces, not tabs
  "bracketSpacing": true,          // { foo } not {foo}
  "arrowParens": "avoid",          // x => x, not (x) => x
  "endOfLine": "lf"                // Unix line endings
}
```

### Examples

```typescript
// CORRECT
const foo = 'bar';
const fn = x => x * 2;
const obj = { key: 'value' };
const arr = [1, 2, 3];

// INCORRECT
const foo = "bar"          // double quotes, no semicolon
const fn = (x) => x * 2    // unnecessary parens
const obj = {key: 'value'} // no bracket spacing
```

---

## 2. ESLint Configuration

### Key Rules

| Rule | Setting | Meaning |
|------|---------|---------|
| `@typescript-eslint/no-unused-vars` | `error` | Unused vars are errors (except `_prefixed`) |
| `@typescript-eslint/prefer-as-const` | `error` | Use `as const` for literals |
| `@typescript-eslint/no-explicit-any` | `off` | `any` type is allowed |
| `@typescript-eslint/explicit-function-return-type` | `off` | Return types optional |
| `@typescript-eslint/no-unsafe-assignment` | `off` | Unsafe assignments allowed |
| `@typescript-eslint/no-unsafe-call` | `off` | Unsafe calls allowed |
| `@typescript-eslint/no-unsafe-member-access` | `off` | Unsafe member access allowed |

### Unused Variables Pattern

```typescript
// CORRECT - underscore prefix for intentionally unused
constructor(private readonly _unusedService: SomeService) {}
async execute(_unusedParam: string) {}

// ERROR - unused without underscore
constructor(private readonly unusedService: SomeService) {} // error!
```

### Test Files (*.spec.ts)

Additional rules disabled for tests:
- `@typescript-eslint/no-unsafe-return`
- `@typescript-eslint/no-unsafe-argument`
- `@typescript-eslint/unbound-method`

---

## 3. TypeScript Configuration

### Compiler Options

| Option | Value | Meaning |
|--------|-------|---------|
| `target` | `ES2023` | Modern JavaScript output |
| `module` | `nodenext` | Node.js ESM module system |
| `moduleResolution` | `nodenext` | Node.js module resolution |
| `strictNullChecks` | `true` | Null/undefined must be handled |
| `noImplicitAny` | `false` | Implicit `any` is allowed |
| `emitDecoratorMetadata` | `true` | Required for NestJS |
| `experimentalDecorators` | `true` | Required for NestJS |
| `skipLibCheck` | `true` | Skip .d.ts type checking |

### Paths

- Base URL: `./`
- Type roots: `./node_modules/@types`, `./src/types`
- Output: `./dist`

---

## 4. Naming Conventions (from codebase analysis)

### Files

| Type | Convention | Example |
|------|------------|---------|
| Entity (ORM) | `kebab-case.entity.ts` | `user-session.entity.ts` |
| Domain Entity | `kebab-case.entity.ts` | `auth-user.entity.ts` |
| Repository Interface | `kebab-case.repository.ts` | `user-auth.repository.ts` |
| Repository Impl | `kebab-case-typeorm.repository.ts` | `user-auth-typeorm.repository.ts` |
| Service | `kebab-case.service.ts` | `bcrypt-password.service.ts` |
| Use Case | `kebab-case.use-case.ts` | `create-event.use-case.ts` |
| DTO | `kebab-case.dto.ts` | `login-request.dto.ts` |
| Controller | `kebab-case.controller.ts` | `auth.controller.ts` |
| Guard | `kebab-case.guard.ts` | `jwt-auth.guard.ts` |
| Decorator | `kebab-case.decorator.ts` | `public.decorator.ts` |
| Mapper | `kebab-case.mapper.ts` | `user-orm.mapper.ts` |
| Enum | `kebab-case.enum.ts` | `role.enum.ts` |
| Value Object | `kebab-case.vo.ts` | `email.vo.ts` |
| Test | `*.spec.ts` | `user.service.spec.ts` |

### Classes

| Type | Convention | Example |
|------|------------|---------|
| ORM Entity | `PascalCase` (E prefix optional) | `EUser`, `UserSessionEntity` |
| Domain Entity | `PascalCase` | `AuthUser`, `AuthSession` |
| Repository Interface | `IPascalCase` | `IUserAuthRepository` |
| Repository Impl | `PascalCaseTypeOrmRepository` | `UserAuthTypeOrmRepository` |
| Service Interface | `IPascalCase` | `IPasswordService` |
| Service Impl | `PascalCaseService` | `BcryptPasswordService` |
| Use Case | `PascalCaseUseCase` | `LoginUseCase` |
| DTO | `PascalCaseDto` | `LoginRequestDto` |
| Controller | `PascalCaseController` | `AuthController` |
| Guard | `PascalCaseGuard` | `JwtAuthGuard` |
| Enum | `PascalCase` | `Role`, `UserStatus` |

### Enums

```typescript
// Convention: SCREAMING_SNAKE_CASE for values
export enum UserStatus {
  ACTIVE = 'active',
  VERIFIED = 'verified',
  BANNED = 'banned',
  INACTIVE = 'inactive',
}

export enum Role {
  USER_FREEMIUM = 'user_freemium',
  USER_PREMIUM = 'user_premium',
  USER_ADMIN = 'user_admin',
  SUPER_ADMIN = 'super_admin',
}
```

### Entity Properties

```typescript
// TypeORM Entity: camelCase properties, snake_case DB columns
@Entity('users')
export class EUser {
  @Column({ type: 'varchar', length: 255, nullable: true })
  passwordHash: string;  // camelCase

  @Column({ type: 'text', nullable: false })
  role_key: Role;        // Exception: FK columns can use snake_case

  @CreateDateColumn({ type: 'timestamptz', default: () => 'NOW()' })
  createdAt: Date;       // camelCase
}
```

---

## 5. Import Order

```typescript
// 1. External packages (node_modules)
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

// 2. Internal modules (absolute paths from src/)
import { Role } from 'src/modules/auth/domain/value-objects/role.enum';

// 3. Relative imports (same module)
import { UserEntity } from './user.entity';
```

---

## 6. Code Style Patterns

### Dependency Injection

```typescript
@Injectable()
export class SomeService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly configService: ConfigService,
  ) {}
}
```

### Repository Interfaces (Ports)

```typescript
// Interface in domain/repositories/
export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  save(user: User): Promise<User>;
}

// Implementation in infrastructure/database/repositories/
@Injectable()
export class UserTypeOrmRepository implements IUserRepository {
  // ...
}
```

### Use Cases

```typescript
@Injectable()
export class CreateUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(dto: CreateUserDto): Promise<UserResponseDto> {
    // Business logic here
  }
}
```

### DTOs with class-validator

```typescript
import { IsString, IsEmail, IsOptional, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ description: 'User email address' })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({ description: 'User phone number' })
  @IsOptional()
  @IsString()
  phone?: string;
}
```

---

## 7. Database Conventions

### Table Names

- Plural, snake_case: `users`, `admin_audit_log`, `user_sessions`

### Column Names (in migrations/SQL)

- snake_case: `actor_user_id`, `created_at`, `ip_address`

### Index Names

- Pattern: `idx_{table}_{column(s)}`
- Example: `idx_admin_audit_log_actor_user_id`

### Foreign Key Names

- Pattern: `fk_{table}_{referenced_table}`
- Example: `fk_admin_audit_log_actor`

### Constraint Names

- Pattern: `chk_{table}_{description}`
- Example: `chk_admin_audit_severity`

---

## 8. Swagger Documentation

```typescript
@ApiTags('Audit')
@ApiBearerAuth()
@Controller('audit')
export class AuditController {
  @ApiOperation({ summary: 'Get all audit logs' })
  @ApiResponse({ status: 200, description: 'List of audit logs', type: [AuditLogResponseDto] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @Get('logs')
  async findAll(@Query() filters: AuditLogFilterDto) {
    // ...
  }
}
```

---

## 9. Summary Checklist

Before committing code, verify:

- [ ] Prettier formatted (`npm run format`)
- [ ] ESLint passes (`npm run lint`)
- [ ] No unused variables (or prefix with `_`)
- [ ] Single quotes for strings
- [ ] Semicolons at end of statements
- [ ] Trailing commas in objects/arrays
- [ ] 2-space indentation
- [ ] Max 100 characters per line
- [ ] LF line endings (not CRLF)
- [ ] camelCase for properties
- [ ] PascalCase for classes/types
- [ ] SCREAMING_SNAKE_CASE for enum values
- [ ] snake_case for database columns (in migrations)
