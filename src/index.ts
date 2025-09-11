// Interfaces
export {
  IPermission,
  IRole,
  IUserWithPermissions,
  ITeam,
} from './interfaces/permission.interface';
export {
  PermissionModuleOptions,
  PermissionModuleAsyncOptions,
  WildcardOptions,
} from './interfaces/module-options.interface';

// Database Adapters
export { DatabaseAdapter } from './adapters/database-adapter.interface';
export { PrismaAdapter } from './adapters/prisma.adapter';
export { PrismaService } from './adapters/prisma.service';

// Services
export { PermissionService } from './services/permission.service';

// Guards
export { PermissionGuard } from './guards/permission.guard';

// Decorators
export {
  RequirePermissions,
  RequireRoles,
  RequireRoleOrPermission,
  HasPermissions,
  HasRoles,
  PERMISSIONS_KEY,
  ROLES_KEY,
  ROLE_OR_PERMISSION_KEY,
  GUARD_NAME_KEY,
} from './decorators/permission.decorators';

// Exceptions
export {
  PermissionDeniedException,
  RoleDeniedException,
  PermissionNotFoundException,
  RoleNotFoundException,
  GuardMismatchException,
  UserNotLoggedInException,
  MissingPermissionTraitException,
} from './exceptions/permission.exceptions';

// Module
export { PermissionModule } from './modules/permission.module';

// Mixins
export { HasPermissions as HasPermissionsMixin } from './mixins/has-permissions.mixin';

// Utils
export { WildcardPermission } from './utils/wildcard-permission.util';

// Constants
export {
  PERMISSION_MODULE_OPTIONS,
  DEFAULT_TABLE_NAMES,
  DEFAULT_COLUMN_NAMES,
  DEFAULT_WILDCARD_CONFIG,
} from './constants/permission.constants';
