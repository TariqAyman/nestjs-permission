import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EnhancedPermissionModule } from '../modules/enhanced-permission.module';

// Example 1: Using TypeORM (Default)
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
      databaseType: 'typeorm', // This is the default
      enableTeams: true,
      enableCache: true,
      enableWildcards: true,
    }),
  ],
})
export class AppModuleWithTypeORM {}

// Example 2: Using Prisma
@Module({
  imports: [
    EnhancedPermissionModule.forRoot({
      databaseType: 'prisma',
      enableTeams: true,
      enableCache: true,
      enableWildcards: true,
    }),
  ],
})
export class AppModuleWithPrisma {}

// Example 3: Migration scenario - Support both ORMs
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
      synchronize: false,
    }),
    EnhancedPermissionModule.forRoot({
      databaseType: 'both', // Supports both adapters
      enableTeams: true,
      enableCache: true,
      enableWildcards: true,
    }),
  ],
})
export class AppModuleWithBothORMs {}

// Example 4: Async configuration
@Module({
  imports: [
    EnhancedPermissionModule.forRootAsync({
      useFactory: async () => {
        const useTypeORM = process.env.USE_TYPEORM === 'true';

        return {
          databaseType: useTypeORM ? 'typeorm' : 'prisma',
          enableTeams: true,
          enableCache: true,
          enableWildcards: true,
        };
      },
    }),
  ],
})
export class AppModuleWithDynamicORM {}
