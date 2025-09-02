import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';
export const ROLES_KEY = 'roles';
export const ROLE_OR_PERMISSION_KEY = 'role_or_permission';
export const GUARD_NAME_KEY = 'guard_name';

/**
 * Decorator to require specific permissions for accessing a route
 * @param permissions - Array of permission names or single permission name
 * @param guardName - Optional guard name
 */
export const RequirePermissions = (
  permissions: string | string[],
  guardName?: string,
) => {
  const permissionArray = Array.isArray(permissions) ? permissions : [permissions];
  return (target: any, propertyKey?: string, descriptor?: PropertyDescriptor) => {
    SetMetadata(PERMISSIONS_KEY, permissionArray)(target, propertyKey, descriptor);
    if (guardName) {
      SetMetadata(GUARD_NAME_KEY, guardName)(target, propertyKey, descriptor);
    }
  };
};

/**
 * Decorator to require specific roles for accessing a route
 * @param roles - Array of role names or single role name
 * @param guardName - Optional guard name
 */
export const RequireRoles = (
  roles: string | string[],
  guardName?: string,
) => {
  const roleArray = Array.isArray(roles) ? roles : [roles];
  return (target: any, propertyKey?: string, descriptor?: PropertyDescriptor) => {
    SetMetadata(ROLES_KEY, roleArray)(target, propertyKey, descriptor);
    if (guardName) {
      SetMetadata(GUARD_NAME_KEY, guardName)(target, propertyKey, descriptor);
    }
  };
};

/**
 * Decorator to require either specific roles OR permissions for accessing a route
 * @param rolesOrPermissions - Array of role/permission names or single role/permission name
 * @param guardName - Optional guard name
 */
export const RequireRoleOrPermission = (
  rolesOrPermissions: string | string[],
  guardName?: string,
) => {
  const array = Array.isArray(rolesOrPermissions) ? rolesOrPermissions : [rolesOrPermissions];
  return (target: any, propertyKey?: string, descriptor?: PropertyDescriptor) => {
    SetMetadata(ROLE_OR_PERMISSION_KEY, array)(target, propertyKey, descriptor);
    if (guardName) {
      SetMetadata(GUARD_NAME_KEY, guardName)(target, propertyKey, descriptor);
    }
  };
};

/**
 * Class decorator to apply permission requirements to all methods
 * @param permissions - Array of permission names or single permission name
 * @param guardName - Optional guard name
 */
export const HasPermissions = (
  permissions: string | string[],
  guardName?: string,
) => {
  return (constructor: Function) => {
    const permissionArray = Array.isArray(permissions) ? permissions : [permissions];
    SetMetadata(PERMISSIONS_KEY, permissionArray)(constructor);
    if (guardName) {
      SetMetadata(GUARD_NAME_KEY, guardName)(constructor);
    }
  };
};

/**
 * Class decorator to apply role requirements to all methods
 * @param roles - Array of role names or single role name
 * @param guardName - Optional guard name
 */
export const HasRoles = (
  roles: string | string[],
  guardName?: string,
) => {
  return (constructor: Function) => {
    const roleArray = Array.isArray(roles) ? roles : [roles];
    SetMetadata(ROLES_KEY, roleArray)(constructor);
    if (guardName) {
      SetMetadata(GUARD_NAME_KEY, guardName)(constructor);
    }
  };
};
