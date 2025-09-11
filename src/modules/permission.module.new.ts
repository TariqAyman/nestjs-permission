import { DynamicModule, Module, Provider } from '@nestjs/common';
import { PermissionService } from '../services/permission.service';
import { PermissionGuard } from '../guards/permission.guard';
import { PrismaService } from '../adapters/prisma.service';
import { PrismaAdapter } from '../adapters/prisma.adapter';
import {
  PermissionModuleOptions,
  PermissionModuleAsyncOptions,
} from '../interfaces/module-options.interface';
import {
  PERMISSION_MODULE_OPTIONS,
  DEFAULT_TABLE_NAMES,
  DEFAULT_COLUMN_NAMES,
  DEFAULT_WILDCARD_CONFIG,
} from '../constants/permission.constants';

@Module({})
export class PermissionModule {
  /**
   * Register the permission module synchronously
   */
  static forRoot(options?: PermissionModuleOptions): DynamicModule {
    const permissionOptions: PermissionModuleOptions = {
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

    const providers: Provider[] = [
      {
        provide: PERMISSION_MODULE_OPTIONS,
        useValue: permissionOptions,
      },
      PrismaService,
      {
        provide: 'DATABASE_ADAPTER',
        useClass: PrismaAdapter,
      },
      PermissionService,
      PermissionGuard,
    ];

    return {
      module: PermissionModule,
      providers,
      exports: [
        PermissionService,
        PermissionGuard,
        PERMISSION_MODULE_OPTIONS,
        PrismaService,
      ],
      global: true,
    };
  }

  /**
   * Register the permission module asynchronously
   */
  static forRootAsync(options: PermissionModuleAsyncOptions): DynamicModule {
    const providers: Provider[] = [
      {
        provide: PERMISSION_MODULE_OPTIONS,
        useFactory: async (...args: any[]) => {
          const userOptions = options.useFactory
            ? await options.useFactory(...args)
            : {};
          return {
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
      PrismaService,
      {
        provide: 'DATABASE_ADAPTER',
        useClass: PrismaAdapter,
      },
      PermissionService,
      PermissionGuard,
    ];

    return {
      module: PermissionModule,
      providers,
      exports: [
        PermissionService,
        PermissionGuard,
        PERMISSION_MODULE_OPTIONS,
        PrismaService,
      ],
      global: true,
    };
  }
}
