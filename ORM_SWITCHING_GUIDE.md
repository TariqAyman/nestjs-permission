# ORM Switching Guide

This guide shows how to use the dynamic adapter system to switch between TypeORM and Prisma in your NestJS Permission package.

## Installation

### For TypeORM Support (Default)

```bash
npm install @nestjs-permission/core @nestjs/typeorm typeorm
```

### For Prisma Support

```bash
npm install @nestjs-permission/core prisma @prisma/client
```

### For Both (Migration scenarios)

```bash
npm install @nestjs-permission/core @nestjs/typeorm typeorm prisma @prisma/client
```

## Setup

### 1. Database Configuration

#### TypeORM Setup

```typescript
// app.module.ts
import { TypeOrmModule } from '@nestjs/typeorm';
import { EnhancedPermissionModule } from '@nestjs-permission/core';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'your_username',
      password: 'your_password',
      database: 'your_database',
      autoLoadEntities: true,
      synchronize: true, // Don't use in production
    }),
    EnhancedPermissionModule.forRoot({
      databaseType: 'typeorm',
      enableTeams: true,
      enableCache: true,
    }),
  ],
})
export class AppModule {}
```

#### Prisma Setup

First, generate your Prisma client:

```bash
npx prisma generate
npx prisma migrate dev --name init
```

```typescript
// app.module.ts
import { EnhancedPermissionModule } from '@nestjs-permission/core';

@Module({
  imports: [
    EnhancedPermissionModule.forRoot({
      databaseType: 'prisma',
      enableTeams: true,
      enableCache: true,
    }),
  ],
})
export class AppModule {}
```

### 2. Environment-Based Configuration

```typescript
// app.module.ts
import { EnhancedPermissionModule } from '@nestjs-permission/core';

@Module({
  imports: [
    EnhancedPermissionModule.forRootAsync({
      useFactory: () => ({
        databaseType:
          (process.env.ORM_TYPE as 'typeorm' | 'prisma') || 'typeorm',
        enableTeams: true,
        enableCache: true,
      }),
    }),
  ],
})
export class AppModule {}
```

## Usage Examples

### Basic Permission Operations

```typescript
import { Injectable } from '@nestjs/common';
import { PermissionService } from '@nestjs-permission/core';

@Injectable()
export class UserService {
  constructor(private permissionService: PermissionService) {}

  async setupUserPermissions(userId: number) {
    // These operations work the same regardless of ORM
    const permission = await this.permissionService.createPermission(
      'user:read',
      'web'
    );
    const role = await this.permissionService.createRole('editor', 'web');

    await this.permissionService.assignPermissionToRole(role.id, permission.id);
    await this.permissionService.assignRoleToUser('User', userId, role.id);
  }
}
```

### Advanced: Runtime ORM Switching

```typescript
import { Injectable } from '@nestjs/common';
import { AdapterFactory } from '@nestjs-permission/core';

@Injectable()
export class MigrationService {
  constructor(private adapterFactory: AdapterFactory) {}

  async migrateToNewORM() {
    // Get data from TypeORM
    const typeormAdapter = this.adapterFactory.switchToAdapter('typeorm');
    const permissions = await typeormAdapter.getAllPermissions();

    // Save to Prisma
    const prismaAdapter = this.adapterFactory.switchToAdapter('prisma');
    for (const permission of permissions) {
      await prismaAdapter.createPermission(
        permission.name,
        permission.guardName,
        permission.teamId
      );
    }
  }

  async comparePerformance() {
    const typeormAdapter = this.adapterFactory.switchToAdapter('typeorm');
    const prismaAdapter = this.adapterFactory.switchToAdapter('prisma');

    // Time TypeORM operations
    const start1 = Date.now();
    await typeormAdapter.getAllPermissions();
    const typeormTime = Date.now() - start1;

    // Time Prisma operations
    const start2 = Date.now();
    await prismaAdapter.getAllPermissions();
    const prismaTime = Date.now() - start2;

    console.log(`TypeORM: ${typeormTime}ms, Prisma: ${prismaTime}ms`);
  }
}
```

## Migration Guide

### From TypeORM to Prisma

1. **Install Prisma dependencies**:

   ```bash
   npm install prisma @prisma/client
   ```

2. **Initialize Prisma schema** (use the provided schema.prisma file):

   ```bash
   npx prisma init
   # Copy the schema.prisma from our package
   npx prisma migrate dev --name init
   ```

3. **Update your module configuration**:

   ```typescript
   EnhancedPermissionModule.forRoot({
     databaseType: 'both', // Support both during migration
     enableTeams: true,
   });
   ```

4. **Run migration script**:

   ```typescript
   // migration.service.ts
   async runMigration() {
     const typeormAdapter = this.adapterFactory.switchToAdapter('typeorm');
     const prismaAdapter = this.adapterFactory.switchToAdapter('prisma');

     // Migrate permissions
     const permissions = await typeormAdapter.getAllPermissions();
     for (const permission of permissions) {
       await prismaAdapter.createPermission(
         permission.name,
         permission.guardName,
         permission.teamId
       );
     }

     // Migrate roles
     const roles = await typeormAdapter.getAllRoles();
     for (const role of roles) {
       await prismaAdapter.createRole(
         role.name,
         role.guardName,
         role.teamId
       );
     }
   }
   ```

5. **Switch to Prisma only**:
   ```typescript
   EnhancedPermissionModule.forRoot({
     databaseType: 'prisma',
     enableTeams: true,
   });
   ```

### From Prisma to TypeORM

Follow the same process in reverse, ensuring your TypeORM entities are properly configured.

## Performance Considerations

### TypeORM Advantages

- Mature ecosystem and documentation
- Complex query building capabilities
- Better for legacy applications
- Extensive decorator support

### Prisma Advantages

- Type-safe database access
- Auto-generated client
- Better performance for simple queries
- Modern development experience

### Benchmark Results

Run the built-in performance test:

```typescript
import { AdvancedPermissionService } from '@nestjs-permission/core';

@Injectable()
export class BenchmarkService {
  constructor(private advancedService: AdvancedPermissionService) {}

  async runBenchmark() {
    const results = await this.advancedService.performanceTest(1000);
    console.log('Performance Results:', results);
    // Output: { typeormTime: 1234, prismaTime: 987, winner: 'prisma' }
  }
}
```

## Error Handling

```typescript
try {
  const adapter = this.adapterFactory.getAdapter();
  await adapter.createPermission('test', 'web');
} catch (error) {
  if (error.message.includes('not supported')) {
    console.log('Current adapter does not support this operation');
  }
}
```

## Best Practices

1. **Choose one ORM for production**: While the package supports both, use one ORM in production for consistency.

2. **Use 'both' mode only for migrations**: The dual adapter mode is designed for migration scenarios.

3. **Test with your data**: Performance characteristics vary based on your specific use case.

4. **Monitor query performance**: Both ORMs generate different SQL - monitor your database performance.

5. **Use transactions for complex operations**: Ensure data consistency during migrations.

## Environment Variables

```bash
# .env
ORM_TYPE=prisma  # or 'typeorm'
DATABASE_URL="postgresql://username:password@localhost:5432/mydb"

# For TypeORM
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=username
DB_PASSWORD=password
DB_DATABASE=mydb
```

## Troubleshooting

### Common Issues

1. **"Adapter not found"**: Ensure you've installed the correct ORM packages.
2. **"Database connection failed"**: Check your database configuration.
3. **"Migration errors"**: Ensure both databases have the same schema structure.
4. **"Type errors"**: The package handles type conversion between ORMs automatically.

### Debug Mode

Enable debug logging:

```typescript
EnhancedPermissionModule.forRoot({
  databaseType: 'typeorm',
  debug: true, // Enable debug logging
});
```

This comprehensive setup allows you to leverage the best of both ORMs while maintaining a consistent API for your permission management needs.
