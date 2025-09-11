# NestJS Permission

A comprehensive role and permission management package for NestJS applications, inspired by spatie/laravel-permission. Built with **Prisma** as the database ORM for modern, type-safe database operations.

## Features

- 🔐 **Role-Based Access Control (RBAC)** - Users can have roles, roles can have permissions
- 🎯 **Direct Permission Assignment** - Permissions can be assigned directly to users
- 🛡️ **Multiple Guard Support** - Different authentication guards (web, api, etc.)
- 👥 **Teams Support** - Multi-tenant permissions per team
- 🌟 **Wildcard Permissions** - Dynamic permission patterns like `posts.*` or `articles.create,edit,view`
- 🚧 **Guard Protection** - Route protection via NestJS guards
- 🎨 **Decorators** - Easy-to-use decorators for permission checking
- ⚡ **Caching** - Performance optimization through permission caching
- 💾 **Prisma Database** - Modern database access with full type safety
- 📦 **TypeScript** - Full TypeScript support with type safety

## Installation

```bash
npm install @nestjs-permission/core @prisma/client prisma
# or
yarn add @nestjs-permission/core @prisma/client prisma
```

## Quick Start

### 1. Setup Prisma Schema

First, add the permission tables to your `prisma/schema.prisma`:

```prisma
// Add this to your existing schema.prisma
model Permission {
  id        Int      @id @default(autoincrement())
  name      String
  guardName String   @map("guard_name")
  teamId    Int?     @map("team_id")
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  // Relations
  roles              RoleHasPermission[]
  modelHasPermissions ModelHasPermission[]

  @@unique([name, guardName, teamId])
  @@index([guardName])
  @@index([teamId])
  @@map("permissions")
}

model Role {
  id        Int      @id @default(autoincrement())
  name      String
  guardName String   @map("guard_name")
  teamId    Int?     @map("team_id")
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  // Relations
  permissions     RoleHasPermission[]
  modelHasRoles   ModelHasRole[]

  @@unique([name, guardName, teamId])
  @@index([guardName])
  @@index([teamId])
  @@map("roles")
}

model RoleHasPermission {
  roleId       Int @map("role_id")
  permissionId Int @map("permission_id")

  role       Role       @relation(fields: [roleId], references: [id], onDelete: Cascade)
  permission Permission @relation(fields: [permissionId], references: [id], onDelete: Cascade)

  @@id([roleId, permissionId])
  @@map("role_has_permissions")
}

model ModelHasPermission {
  permissionId Int    @map("permission_id")
  modelType    String @map("model_type")
  modelId      Int    @map("model_id")
  teamId       Int?   @map("team_id")
  createdAt    DateTime @default(now()) @map("created_at")

  permission Permission @relation(fields: [permissionId], references: [id], onDelete: Cascade)

  @@id([permissionId, modelType, modelId])
  @@index([modelType, modelId])
  @@index([permissionId])
  @@index([teamId])
  @@map("model_has_permissions")
}

model ModelHasRole {
  roleId    Int    @map("role_id")
  modelType String @map("model_type")
  modelId   Int    @map("model_id")
  teamId    Int?   @map("team_id")
  createdAt DateTime @default(now()) @map("created_at")

  role Role @relation(fields: [roleId], references: [id], onDelete: Cascade)

  @@id([roleId, modelType, modelId])
  @@index([modelType, modelId])
  @@index([roleId])
  @@index([teamId])
  @@map("model_has_roles")
}

// Optional: Team model (only if enableTeams is true)
model Team {
  id        Int      @id @default(autoincrement())
  name      String
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("teams")
}
```

### 2. Generate Prisma Client

```bash
npx prisma generate
npx prisma migrate dev --name "add-permissions"
```

### 3. Module Setup

```typescript
import { Module } from '@nestjs/common';
import { PermissionModule } from '@nestjs-permission/core';

@Module({
  imports: [
    PermissionModule.forRoot({
      enableWildcards: true,
      enableTeams: false,
      enableCache: true,
    }),
  ],
})
export class AppModule {}
```

### 4. Add Permission Mixin to User Model

```typescript
import { Injectable } from '@nestjs/common';
import { HasPermissionsMixin } from '@nestjs-permission/core';
import { PermissionService } from '@nestjs-permission/core';

@Injectable()
export class UserService {
  constructor(private permissionService: PermissionService) {}

  async getUserWithPermissions(userId: number) {
    // Your user fetching logic
    const user = await this.findUser(userId);
    
    // Extend with permission methods
    return HasPermissionsMixin(user, this.permissionService);
  }
}
```

### 5. Using Decorators for Route Protection

```typescript
import { Controller, Get } from '@nestjs/common';
import { RequirePermissions, RequireRoles } from '@nestjs-permission/core';

@Controller('posts')
export class PostController {
  @Get()
  @RequirePermissions('posts.view')
  viewPosts() {
    return 'Posts visible to users with posts.view permission';
  }

  @Get('admin')
  @RequireRoles('admin')
  adminPosts() {
    return 'Posts visible to admin role only';
  }

  @Get('create')
  @RequirePermissions(['posts.create', 'posts.edit'], 'web')
  createPost() {
    return 'Create post form';
  }
}
```

## Features Overview

### Permission Management

```typescript
import { PermissionService } from '@nestjs-permission/core';

@Injectable()
export class SomeService {
  constructor(private permissionService: PermissionService) {}

  async setupPermissions() {
    // Create permissions
    await this.permissionService.createPermission('posts.create');
    await this.permissionService.createPermission('posts.edit');
    await this.permissionService.createPermission('posts.delete');

    // Create roles
    await this.permissionService.createRole('editor');
    await this.permissionService.createRole('admin');

    // Assign permissions to roles
    const editorRole = await this.permissionService.findRole('editor');
    const createPermission = await this.permissionService.findPermission('posts.create');
    
    await this.permissionService.assignPermissionToRole(editorRole.id, createPermission.id);
  }
}
```

### User Permission Management

```typescript
// Give permission directly to user
await this.permissionService.givePermissionToUser('User', userId, 'posts.create');

// Assign role to user
await this.permissionService.assignRoleToUser('User', userId, 'editor');

// Check permissions
const hasPermission = await this.permissionService.userHasPermission(
  'User',
  userId,
  'posts.create'
);
```

### Wildcard Permissions

```typescript
// Create wildcard permission
await this.permissionService.createPermission('posts.*');

// This will grant access to:
// - posts.create
// - posts.edit
// - posts.delete
// - posts.view
// - Any other posts.* permission
```

### Teams Support

```typescript
// Enable teams in module
PermissionModule.forRoot({
  enableTeams: true,
})

// Create team-specific permissions
await this.permissionService.createPermission('posts.edit', 'web', teamId);
await this.permissionService.assignRoleToUser('User', userId, 'editor', 'web', teamId);
```

## Configuration Options

```typescript
interface PermissionModuleOptions {
  enableWildcards?: boolean;        // Enable wildcard permissions (default: false)
  enableTeams?: boolean;            // Enable teams/multi-tenancy (default: false)
  enableCache?: boolean;            // Enable permission caching (default: true)
  cacheTtl?: number;               // Cache TTL in seconds (default: 3600)
  defaultGuard?: string;           // Default guard name (default: 'default')
  displayPermissionInException?: boolean; // Show permission in exception (default: false)
  displayRoleInException?: boolean;       // Show role in exception (default: false)
}
```

## Guards and Decorators

### Available Decorators

- `@RequirePermissions(permissions, guardName?)` - Require specific permissions
- `@RequireRoles(roles, guardName?)` - Require specific roles  
- `@RequireRoleOrPermission(items, guardName?)` - Require either role OR permission
- `@HasPermissions()` - Alias for RequirePermissions
- `@HasRoles()` - Alias for RequireRoles

### Guard Usage

The `PermissionGuard` is automatically applied when using decorators, but you can also use it manually:

```typescript
import { UseGuards } from '@nestjs/common';
import { PermissionGuard } from '@nestjs-permission/core';

@Controller()
@UseGuards(PermissionGuard)
export class SomeController {
  // Your protected routes
}
```

## Migration from TypeORM

If you're migrating from a TypeORM-based permission system:

1. Export your existing permission data
2. Set up the Prisma schema as shown above
3. Import your permission data using Prisma Client
4. Update your module imports to remove TypeORM dependencies
5. The API remains the same - only the underlying ORM changed

## Contributing

Contributions are welcome! Please read our contributing guidelines before submitting PRs.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Inspired by [spatie/laravel-permission](https://github.com/spatie/laravel-permission)
- Built for the NestJS ecosystem
- Powered by Prisma for modern database operations
