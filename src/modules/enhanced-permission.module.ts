import { DynamicModule, Module, Provider } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Permission } from '../entities/permission.entity';
import { Role } from '../entities/role.entity';
import { ModelHasPermission } from '../entities/model-has-permission.entity';
import { ModelHasRole } from '../entities/model-has-role.entity';
import { Team } from '../entities/team.entity';
import { PermissionService } from '../services/permission.service';
import { PermissionGuard } from '../guards/permission.guard';
import {
  PermissionModuleOptions,
  PermissionModuleAsyncOptions,
} from '../interfaces/module-options.interface';
import {
  PERMISSION_MODULE_OPTIONS,
  DATABASE_ADAPTER,
  DEFAULT_TABLE_NAMES,
  DEFAULT_COLUMN_NAMES,
  DEFAULT_WILDCARD_CONFIG,
} from '../constants/permission.constants';
import { TypeOrmAdapter } from '../adapters/typeorm.adapter';
import { PrismaAdapter } from '../adapters/prisma.adapter';
import { PrismaService } from '../adapters/prisma.service';
import {
  AdapterFactory,
  DynamicDatabaseAdapter,
} from '../adapters/adapter.factory';

@Module({})
export class EnhancedPermissionModule {
  /**
   * Register the permission module with dynamic ORM support
   */
  static forRoot(options?: PermissionModuleOptions): DynamicModule {
    const permissionOptions: PermissionModuleOptions = {
      databaseType: 'typeorm',
      enableWildcards: false,
      enableTeams: false,
      enableCache: true,
      cacheTtl: 3600,
      defaultGuard: 'default',
      tableNames: DEFAULT_TABLE_NAMES,
      columnNames: DEFAULT_COLUMN_NAMES,
      wildcardConfig: DEFAULT_WILDCARD_CONFIG,
      displayPermissionInException: false,
      displayRoleInException: false,
      ...options,
    };

    const entities: any[] = [
      Permission,
      Role,
      ModelHasPermission,
      ModelHasRole,
    ];

    if (permissionOptions.enableTeams) {
      entities.push(Team);
    }

    const imports: any[] = [];
    const providers: Provider[] = [
      {
        provide: PERMISSION_MODULE_OPTIONS,
        useValue: permissionOptions,
      },
      PermissionService,
      PermissionGuard,
      AdapterFactory,
      {
        provide: DATABASE_ADAPTER,
        useClass: DynamicDatabaseAdapter,
      },
    ];

    // Add ORM-specific imports and providers
    if (permissionOptions.databaseType === 'typeorm') {
      imports.push(TypeOrmModule.forFeature(entities));
      providers.push(TypeOrmAdapter);
    }

    if (permissionOptions.databaseType === 'prisma') {
      providers.push(PrismaService, PrismaAdapter);
    }

    // If both ORMs are needed (for migration scenarios)
    if (permissionOptions.databaseType === 'both') {
      imports.push(TypeOrmModule.forFeature(entities));
      providers.push(TypeOrmAdapter, PrismaService, PrismaAdapter);
    }

    return {
      module: EnhancedPermissionModule,
      imports,
      providers,
      exports: [
        PermissionService,
        PermissionGuard,
        PERMISSION_MODULE_OPTIONS,
        DATABASE_ADAPTER,
      ],
      global: true,
    };
  }

  /**
   * Register the permission module asynchronously with dynamic ORM support
   */
  static forRootAsync(options: PermissionModuleAsyncOptions): DynamicModule {
    const entities = [Permission, Role, ModelHasPermission, ModelHasRole, Team];

    const providers: Provider[] = [
      {
        provide: PERMISSION_MODULE_OPTIONS,
        useFactory: async (...args: any[]) => {
          const userOptions = options.useFactory
            ? await options.useFactory(...args)
            : {};
          return {
            databaseType: 'typeorm',
            enableWildcards: false,
            enableTeams: false,
            enableCache: true,
            cacheTtl: 3600,
            defaultGuard: 'default',
            tableNames: DEFAULT_TABLE_NAMES,
            columnNames: DEFAULT_COLUMN_NAMES,
            wildcardConfig: DEFAULT_WILDCARD_CONFIG,
            displayPermissionInException: false,
            displayRoleInException: false,
            ...userOptions,
          };
        },
        inject: options.inject || [],
      },
      PermissionService,
      PermissionGuard,
      AdapterFactory,
      {
        provide: DATABASE_ADAPTER,
        useClass: DynamicDatabaseAdapter,
      },
      TypeOrmAdapter,
      PrismaService,
      PrismaAdapter,
    ];

    return {
      module: EnhancedPermissionModule,
      imports: [TypeOrmModule.forFeature(entities)],
      providers,
      exports: [
        PermissionService,
        PermissionGuard,
        PERMISSION_MODULE_OPTIONS,
        DATABASE_ADAPTER,
      ],
      global: true,
    };
  }
}
