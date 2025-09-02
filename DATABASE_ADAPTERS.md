# NestJS Permission Package - Database Adapter Architecture

## Overview

This package supports both **TypeORM** and **Prisma** through a database adapter pattern. This allows you to choose the ORM that best fits your project without changing your permission logic.

## Package Structure

```
@nestjs-permission/
├── core/                     # Core interfaces and business logic
├── typeorm/                  # TypeORM-specific implementation
└── prisma/                   # Prisma-specific implementation
```

## Installation Options

### Option 1: TypeORM Support

```bash
npm install @nestjs-permission/core @nestjs-permission/typeorm
```

### Option 2: Prisma Support

```bash
npm install @nestjs-permission/core @nestjs-permission/prisma
```

### Option 3: Both (for migration projects)

```bash
npm install @nestjs-permission/core @nestjs-permission/typeorm @nestjs-permission/prisma
```

## Usage Examples

### With TypeORM

```typescript
// app.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PermissionModule } from '@nestjs-permission/core';
import { TypeOrmAdapterModule } from '@nestjs-permission/typeorm';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      // your database config
    }),
    PermissionModule.forRoot({
      adapter: TypeOrmAdapterModule.forRoot(),
      enableTeams: true,
      enableCache: true,
    }),
  ],
})
export class AppModule {}
```

### With Prisma

```typescript
// app.module.ts
import { Module } from '@nestjs/common';
import { PermissionModule } from '@nestjs-permission/core';
import { PrismaAdapterModule } from '@nestjs-permission/prisma';

@Module({
  imports: [
    PermissionModule.forRoot({
      adapter: PrismaAdapterModule.forRoot(),
      enableTeams: true,
      enableCache: true,
    }),
  ],
})
export class AppModule {}
```

## Database Schema

### TypeORM Entities

The TypeORM adapter uses the following entities:

- `Permission`
- `Role`
- `ModelHasPermission`
- `ModelHasRole`
- `Team` (optional)

### Prisma Schema

For Prisma, you would need this schema:

```prisma
// schema.prisma
model Permission {
  id        Int      @id @default(autoincrement())
  name      String
  guardName String   @map("guard_name")
  teamId    Int?     @map("team_id")
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  roles     Role[]
  modelHasPermissions ModelHasPermission[]
  team      Team?    @relation(fields: [teamId], references: [id])

  @@unique([name, guardName, teamId])
  @@map("permissions")
}

model Role {
  id        Int      @id @default(autoincrement())
  name      String
  guardName String   @map("guard_name")
  teamId    Int?     @map("team_id")
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  permissions Permission[]
  modelHasRoles ModelHasRole[]
  team        Team?    @relation(fields: [teamId], references: [id])

  @@unique([name, guardName, teamId])
  @@map("roles")
}

model ModelHasPermission {
  permissionId Int    @map("permission_id")
  modelType    String @map("model_type")
  modelId      Int    @map("model_id")
  teamId       Int?   @map("team_id")
  createdAt    DateTime @default(now()) @map("created_at")

  permission Permission @relation(fields: [permissionId], references: [id], onDelete: Cascade)
  team       Team?      @relation(fields: [teamId], references: [id])

  @@id([permissionId, modelType, modelId, teamId])
  @@map("model_has_permissions")
}

model ModelHasRole {
  roleId    Int    @map("role_id")
  modelType String @map("model_type")
  modelId   Int    @map("model_id")
  teamId    Int?   @map("team_id")
  createdAt DateTime @default(now()) @map("created_at")

  role Role  @relation(fields: [roleId], references: [id], onDelete: Cascade)
  team Team? @relation(fields: [teamId], references: [id])

  @@id([roleId, modelType, modelId, teamId])
  @@map("model_has_roles")
}

model Team {
  id        Int      @id @default(autoincrement())
  name      String   @unique
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  permissions         Permission[]
  roles               Role[]
  modelHasPermissions ModelHasPermission[]
  modelHasRoles       ModelHasRole[]

  @@map("teams")
}
```

## Benefits of This Architecture

### 1. **ORM Independence**

- Choose the ORM that fits your project
- Easy migration between ORMs
- No vendor lock-in

### 2. **Consistent API**

- Same decorators and services regardless of ORM
- Business logic remains unchanged
- Easy to test and maintain

### 3. **Package Structure**

```typescript
// All these work the same regardless of ORM
@RequirePermissions('user:read')
@RequireRoles('admin')
@RequireRoleOrPermission('admin', 'user:write')

// Service methods are identical
this.permissionService.givePermissionTo(user, 'user:write');
this.permissionService.assignRole(user, 'editor');
```

### 4. **Migration Path**

If you want to migrate from TypeORM to Prisma (or vice versa):

1. Install the new adapter package
2. Update your module configuration
3. Run database migrations
4. No code changes needed in controllers/services

### 5. **Performance Optimization**

Each adapter can be optimized for its specific ORM:

- TypeORM: Optimized joins and query builders
- Prisma: Efficient include/select statements
- Cache strategies tailored to each ORM

## Implementation Details

The `DatabaseAdapter` interface ensures both ORMs implement the same methods:

```typescript
interface DatabaseAdapter {
  // Permission operations
  createPermission(
    name: string,
    guardName: string,
    teamId?: number
  ): Promise<IPermission>;
  findPermission(
    name: string,
    guardName: string,
    teamId?: number
  ): Promise<IPermission | null>;

  // Role operations
  createRole(name: string, guardName: string, teamId?: number): Promise<IRole>;
  findRole(
    name: string,
    guardName: string,
    teamId?: number
  ): Promise<IRole | null>;

  // User-Permission relationships
  givePermissionToUser(
    modelType: string,
    modelId: number,
    permissionId: number,
    teamId?: number
  ): Promise<void>;
  getUserPermissions(
    modelType: string,
    modelId: number,
    guardName?: string,
    teamId?: number
  ): Promise<IPermission[]>;

  // And many more...
}
```

This architecture provides maximum flexibility while maintaining a clean, consistent API for developers.
