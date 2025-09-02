import { IPermission, IRole, ITeam } from '../interfaces/permission.interface';

/**
 * Database adapter interface for different ORMs
 */
export interface DatabaseAdapter {
  // Permission operations
  createPermission(
    name: string,
    guardName: string,
    teamId?: number
  ): Promise<IPermission>;
  findPermission(
    name: string,
    guardName: string,
    teamId?: number
  ): Promise<IPermission | null>;
  findPermissionById(id: number): Promise<IPermission | null>;
  deletePermission(id: number): Promise<void>;
  getAllPermissions(
    guardName?: string,
    teamId?: number
  ): Promise<IPermission[]>;

  // Role operations
  createRole(name: string, guardName: string, teamId?: number): Promise<IRole>;
  findRole(
    name: string,
    guardName: string,
    teamId?: number
  ): Promise<IRole | null>;
  findRoleById(id: number): Promise<IRole | null>;
  deleteRole(id: number): Promise<void>;
  getAllRoles(guardName?: string, teamId?: number): Promise<IRole[]>;

  // Role-Permission relationships
  assignPermissionToRole(roleId: number, permissionId: number): Promise<void>;
  removePermissionFromRole(roleId: number, permissionId: number): Promise<void>;
  getRolePermissions(roleId: number): Promise<IPermission[]>;
  syncRolePermissions(roleId: number, permissionIds: number[]): Promise<void>;

  // User-Permission relationships
  givePermissionToUser(
    modelType: string,
    modelId: number,
    permissionId: number,
    teamId?: number
  ): Promise<void>;
  revokePermissionFromUser(
    modelType: string,
    modelId: number,
    permissionId: number,
    teamId?: number
  ): Promise<void>;
  getUserPermissions(
    modelType: string,
    modelId: number,
    guardName?: string,
    teamId?: number
  ): Promise<IPermission[]>;
  getUserDirectPermissions(
    modelType: string,
    modelId: number,
    guardName?: string,
    teamId?: number
  ): Promise<IPermission[]>;

  // User-Role relationships
  assignRoleToUser(
    modelType: string,
    modelId: number,
    roleId: number,
    teamId?: number
  ): Promise<void>;
  removeRoleFromUser(
    modelType: string,
    modelId: number,
    roleId: number,
    teamId?: number
  ): Promise<void>;
  getUserRoles(
    modelType: string,
    modelId: number,
    guardName?: string,
    teamId?: number
  ): Promise<IRole[]>;
  syncUserRoles(
    modelType: string,
    modelId: number,
    roleIds: number[],
    teamId?: number
  ): Promise<void>;

  // Team operations (optional)
  createTeam?(name: string): Promise<ITeam>;
  findTeam?(id: number): Promise<ITeam | null>;
  deleteTeam?(id: number): Promise<void>;

  // Utility operations
  userHasDirectPermission(
    modelType: string,
    modelId: number,
    permissionName: string,
    guardName?: string,
    teamId?: number
  ): Promise<boolean>;
  userHasPermissionViaRole(
    modelType: string,
    modelId: number,
    permissionName: string,
    guardName?: string,
    teamId?: number
  ): Promise<boolean>;

  // Cache operations
  clearCache?(): Promise<void>;
  getCachedPermissions?(key: string): Promise<IPermission[] | null>;
  setCachedPermissions?(
    key: string,
    permissions: IPermission[],
    ttl?: number
  ): Promise<void>;

  // Migration/Schema operations
  ensureTablesExist?(): Promise<void>;
  runMigrations?(): Promise<void>;
}

/**
 * Configuration for database adapters
 */
export interface AdapterConfig {
  adapter: 'typeorm' | 'prisma';
  connection?: any; // ORM-specific connection
  options?: {
    enableCache?: boolean;
    cacheTtl?: number;
    tablePrefix?: string;
    customTableNames?: Record<string, string>;
  };
}
