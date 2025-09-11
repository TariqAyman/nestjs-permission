# NestJS Permission

A comprehensive role and permission management package for NestJS applications, inspired by spatie/laravel-permission.

## Features

- 🔐 **Role-Based Access Control (RBAC)** - Users can have roles, roles can have permissions
- 🎯 **Direct Permission Assignment** - Permissions can be assigned directly to users
- 🛡️ **Multiple Guard Support** - Different authentication guards (web, api, etc.)
- 👥 **Teams Support** - Multi-tenant permissions per team
- 🌟 **Wildcard Permissions** - Dynamic permission patterns like `posts.*` or `articles.create,edit,view`
- 🚧 **Guard Protection** - Route protection via NestJS guards
- 🎨 **Decorators** - Easy-to-use decorators for permission checking
- ⚡ **Caching** - Performance optimization through permission caching
- 💾 **Database Storage** - Permissions/roles stored in database tables
- 📦 **TypeScript** - Full TypeScript support with type safety

## Installation

```bash
npm install @nestjs-permission/core @nestjs/typeorm typeorm
# or
yarn add @nestjs-permission/core @nestjs/typeorm typeorm
```

## Quick Start

### 1. Module Setup

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PermissionModule } from '@nestjs-permission/core';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      // your database config
    }),
    PermissionModule.forRoot({
      enableWildcards: true,
      enableTeams: false,
      enableCache: true,
    }),
  ],
})
export class AppModule {}
```

### 2. Create User Entity with Permissions

```typescript
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { HasPermissionsMixin, PermissionService } from '@nestjs-permission/core';

@Entity()
export class User extends HasPermissionsMixin(
  class {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    email!: string;
  },
  // Inject PermissionService here in real app
  {} as PermissionService,
) {}
```

### 3. Use in Controllers

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { 
  PermissionGuard, 
  RequirePermissions, 
  RequireRoles,
  RequireRoleOrPermission 
} from '@nestjs-permission/core';

@Controller('articles')
@UseGuards(PermissionGuard)
export class ArticleController {
  
  @Get()
  @RequirePermissions('view-articles')
  findAll() {
    return 'All articles';
  }

  @Post()
  @RequirePermissions(['create-articles', 'edit-articles']) // Requires ALL permissions
  create() {
    return 'Article created';
  }

  @Put(':id')
  @RequireRoleOrPermission(['admin', 'edit-articles']) // Requires ANY role OR permission
  update() {
    return 'Article updated';
  }

  @Delete(':id')
  @RequireRoles('admin') // Requires admin role
  delete() {
    return 'Article deleted';
  }
}
```

### 4. Create Permissions and Roles

```typescript
import { Injectable } from '@nestjs/common';
import { PermissionService } from '@nestjs-permission/core';

@Injectable()
export class SeedService {
  constructor(private permissionService: PermissionService) {}

  async seed() {
    // Create permissions
    await this.permissionService.createPermission('view-articles');
    await this.permissionService.createPermission('create-articles');
    await this.permissionService.createPermission('edit-articles');
    await this.permissionService.createPermission('delete-articles');

    // Create roles
    const adminRole = await this.permissionService.createRole('admin');
    const editorRole = await this.permissionService.createRole('editor');

    // Assign permissions to roles (you'll need to implement this method)
    // await this.permissionService.givePermissionToRole('admin', 'delete-articles');
  }
}
```

### 5. Assign Permissions to Users

```typescript
// In your service
async assignUserPermissions(user: User) {
  // Direct permission assignment
  await user.givePermissionTo('view-articles');
  await user.givePermissionTo('create-articles');

  // Role assignment
  await user.assignRole('editor');

  // Check permissions
  const canEdit = await user.hasPermissionTo('edit-articles');
  const canDelete = await user.hasPermissionTo('delete-articles');
  const hasEditorRole = await user.hasRole('editor');
}
```

## Wildcard Permissions

Enable powerful wildcard permissions for flexible access control:

```typescript
// Create wildcard permissions
await permissionService.createPermission('posts.*'); // All post actions
await permissionService.createPermission('posts.create,edit'); // Specific post actions
await permissionService.createPermission('*.view'); // View any resource

// Assign to user
await user.givePermissionTo('posts.*');

// Check permissions - these will all return true
await user.hasPermissionTo('posts.create');
await user.hasPermissionTo('posts.edit');
await user.hasPermissionTo('posts.delete');
await user.hasPermissionTo('posts.view');
```

## Teams/Multi-tenancy

Enable teams support for multi-tenant applications:

```typescript
PermissionModule.forRoot({
  enableTeams: true,
  // ... other options
})

// Create team-specific permissions
await permissionService.createPermission('edit-articles', 'default', 1); // Team ID 1
await permissionService.createPermission('edit-articles', 'default', 2); // Team ID 2

// User with team context
user.teamId = 1;
await user.givePermissionTo('edit-articles'); // Only for team 1
```

## API Reference

### Decorators

- `@RequirePermissions(permissions: string | string[], guardName?: string)` - Require specific permissions
- `@RequireRoles(roles: string | string[], guardName?: string)` - Require specific roles  
- `@RequireRoleOrPermission(items: string | string[], guardName?: string)` - Require any role OR permission
- `@HasPermissions(permissions: string | string[])` - Class-level permission requirement
- `@HasRoles(roles: string | string[])` - Class-level role requirement

### User Methods (via HasPermissionsMixin)

**Permission Methods:**
- `hasPermissionTo(permission: string | IPermission, guardName?: string): Promise<boolean>`
- `hasAnyPermission(permissions: (string | IPermission)[], guardName?: string): Promise<boolean>`
- `hasAllPermissions(permissions: (string | IPermission)[], guardName?: string): Promise<boolean>`
- `givePermissionTo(permission: string | IPermission, guardName?: string): Promise<void>`
- `revokePermissionTo(permission: string | IPermission, guardName?: string): Promise<void>`
- `syncPermissions(permissions: (string | IPermission)[], guardName?: string): Promise<void>`

**Role Methods:**
- `hasRole(role: string | IRole, guardName?: string): Promise<boolean>`
- `hasAnyRole(roles: (string | IRole)[], guardName?: string): Promise<boolean>`
- `hasAllRoles(roles: (string | IRole)[], guardName?: string): Promise<boolean>`
- `assignRole(role: string | IRole, guardName?: string): Promise<void>`
- `removeRole(role: string | IRole, guardName?: string): Promise<void>`
- `syncRoles(roles: (string | IRole)[], guardName?: string): Promise<void>`

**Utility Methods:**
- `getAllPermissions(guardName?: string): Promise<IPermission[]>`
- `getDirectPermissions(guardName?: string): Promise<IPermission[]>`
- `getPermissionsViaRoles(guardName?: string): Promise<IPermission[]>`
- `getRoleNames(guardName?: string): Promise<string[]>`
- `getPermissionNames(guardName?: string): Promise<string[]>`

### PermissionService

- `createPermission(name: string, guardName?: string, teamId?: number): Promise<Permission>`
- `createRole(name: string, guardName?: string, teamId?: number): Promise<Role>`
- `findPermission(name: string, guardName?: string, teamId?: number): Promise<Permission | null>`
- `findRole(name: string, guardName?: string, teamId?: number): Promise<Role | null>`
- `userHasPermission(modelType: string, modelId: number, permissionName: string, guardName?: string, teamId?: number): Promise<boolean>`

## Configuration

```typescript
PermissionModule.forRoot({
  enableWildcards: true,          // Enable wildcard permissions
  enableTeams: false,             // Enable teams/multi-tenancy
  enableCache: true,              // Enable permission caching
  cacheTtl: 3600,                // Cache TTL in seconds
  defaultGuard: 'default',       // Default guard name
  
  // Table names (optional)
  tableNames: {
    permissions: 'permissions',
    roles: 'roles',
    modelHasPermissions: 'model_has_permissions',
    modelHasRoles: 'model_has_roles',
    roleHasPermissions: 'role_has_permissions',
    teams: 'teams',
  },
  
  // Wildcard configuration (optional)
  wildcardConfig: {
    wildcardToken: '*',           // Wildcard character
    partDelimiter: '.',          // Part separator
    subpartDelimiter: ',',       // Subpart separator
  },
  
  // Exception configuration
  displayPermissionInException: false,  // Show permission names in errors
  displayRoleInException: false,        // Show role names in errors
})
```

## Migration

The package will automatically create the necessary database tables when you run your migrations. Make sure to generate and run migrations after adding the module:

```bash
npm run typeorm:generate-migration
npm run typeorm:run-migrations
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Credits

This package is heavily inspired by [spatie/laravel-permission](https://github.com/spatie/laravel-permission) for Laravel. Special thanks to the Spatie team for their excellent work on the original package.
