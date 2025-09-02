export const PERMISSION_MODULE_OPTIONS = 'PERMISSION_MODULE_OPTIONS';
export const DATABASE_ADAPTER = 'DATABASE_ADAPTER';
export const PERMISSION_CACHE_KEY = 'PERMISSION_CACHE';

export const DEFAULT_TABLE_NAMES = {
  permissions: 'permissions',
  roles: 'roles',
  modelHasPermissions: 'model_has_permissions',
  modelHasRoles: 'model_has_roles',
  roleHasPermissions: 'role_has_permissions',
  teams: 'teams',
};

export const DEFAULT_COLUMN_NAMES = {
  modelMorphKey: 'model_id',
  teamForeignKey: 'team_id',
  rolePivotKey: 'role_id',
  permissionPivotKey: 'permission_id',
};

export const DEFAULT_WILDCARD_CONFIG = {
  wildcardToken: '*',
  partDelimiter: '.',
  subpartDelimiter: ',',
};
