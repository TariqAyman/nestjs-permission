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
  PermissionModuleAsyncOptions 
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

    const entities: any[] = [Permission, Role, ModelHasPermission, ModelHasRole];
    
    if (permissionOptions.enableTeams) {
      entities.push(Team);
    }

    const providers: Provider[] = [
      {
        provide: PERMISSION_MODULE_OPTIONS,
        useValue: permissionOptions,
      },
      PermissionService,
      PermissionGuard,
    ];

    return {
      module: PermissionModule,
      imports: [TypeOrmModule.forFeature(entities)],
      providers,
      exports: [PermissionService, PermissionGuard, PERMISSION_MODULE_OPTIONS],
      global: true,
    };
  }

  /**
   * Register the permission module asynchronously
   */
  static forRootAsync(options: PermissionModuleAsyncOptions): DynamicModule {
    const entities = [Permission, Role, ModelHasPermission, ModelHasRole, Team];

    const providers: Provider[] = [
      {
        provide: PERMISSION_MODULE_OPTIONS,
        useFactory: async (...args: any[]) => {
          const userOptions = options.useFactory ? await options.useFactory(...args) : {};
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
      PermissionService,
      PermissionGuard,
    ];

    return {
      module: PermissionModule,
      imports: [TypeOrmModule.forFeature(entities)],
      providers,
      exports: [PermissionService, PermissionGuard, PERMISSION_MODULE_OPTIONS],
      global: true,
    };
  }
}
