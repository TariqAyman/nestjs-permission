import { Injectable, Inject } from '@nestjs/common';
import { DatabaseAdapter } from '../adapters/database-adapter.interface';
import {
  IPermission,
  IRole,
  IUserWithPermissions,
} from '../interfaces/permission.interface';
import { PermissionModuleOptions } from '../interfaces/module-options.interface';
import {
  PermissionNotFoundException,
  RoleNotFoundException,
  GuardMismatchException,
} from '../exceptions/permission.exceptions';
import { WildcardPermission } from '../utils/wildcard-permission.util';
import { PERMISSION_MODULE_OPTIONS } from '../constants/permission.constants';

@Injectable()
export class PermissionService {
  private cache = new Map<string, any>();

  constructor(
    @Inject('DATABASE_ADAPTER')
    private readonly databaseAdapter: DatabaseAdapter,
    @Inject(PERMISSION_MODULE_OPTIONS)
    private readonly options: PermissionModuleOptions
  ) {}

  /**
   * Create a new permission
   */
  async createPermission(
    name: string,
    guardName: string = this.options.defaultGuard || 'default',
    teamId?: number
  ): Promise<IPermission> {
    const existing = await this.findPermission(name, guardName, teamId);
    if (existing) {
      return existing;
    }

    const permission = await this.databaseAdapter.createPermission(
      name,
      guardName,
      teamId
    );
    this.clearCache();
    return permission;
  }

  /**
   * Create a new role
   */
  async createRole(
    name: string,
    guardName: string = this.options.defaultGuard || 'default',
    teamId?: number
  ): Promise<IRole> {
    const existing = await this.findRole(name, guardName, teamId);
    if (existing) {
      return existing;
    }

    const role = await this.databaseAdapter.createRole(name, guardName, teamId);
    this.clearCache();
    return role;
  }

  /**
   * Find a permission by name and guard
   */
  async findPermission(
    name: string,
    guardName: string = this.options.defaultGuard || 'default',
    teamId?: number
  ): Promise<IPermission | null> {
    const cacheKey = `permission:${name}:${guardName}:${teamId || 'null'}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    const permission = await this.databaseAdapter.findPermission(
      name,
      guardName,
      teamId
    );
    if (permission) {
      this.cache.set(cacheKey, permission);
    }
    return permission;
  }

  /**
   * Find a role by name and guard
   */
  async findRole(
    name: string,
    guardName: string = this.options.defaultGuard || 'default',
    teamId?: number
  ): Promise<IRole | null> {
    const cacheKey = `role:${name}:${guardName}:${teamId || 'null'}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    const role = await this.databaseAdapter.findRole(name, guardName, teamId);
    if (role) {
      this.cache.set(cacheKey, role);
    }
    return role;
  }

  /**
   * Get all permissions
   */
  async getAllPermissions(
    guardName?: string,
    teamId?: number
  ): Promise<IPermission[]> {
    return await this.databaseAdapter.getAllPermissions(guardName, teamId);
  }

  /**
   * Get all roles
   */
  async getAllRoles(guardName?: string, teamId?: number): Promise<IRole[]> {
    return await this.databaseAdapter.getAllRoles(guardName, teamId);
  }

  /**
   * Delete a permission
   */
  async deletePermission(id: number): Promise<void> {
    await this.databaseAdapter.deletePermission(id);
    this.clearCache();
  }

  /**
   * Delete a role
   */
  async deleteRole(id: number): Promise<void> {
    await this.databaseAdapter.deleteRole(id);
    this.clearCache();
  }

  /**
   * Assign permission to role
   */
  async assignPermissionToRole(
    roleId: number,
    permissionId: number
  ): Promise<void> {
    await this.databaseAdapter.assignPermissionToRole(roleId, permissionId);
    this.clearCache();
  }

  /**
   * Remove permission from role
   */
  async removePermissionFromRole(
    roleId: number,
    permissionId: number
  ): Promise<void> {
    await this.databaseAdapter.removePermissionFromRole(roleId, permissionId);
    this.clearCache();
  }

  /**
   * Sync role permissions
   */
  async syncRolePermissions(
    roleId: number,
    permissionIds: number[]
  ): Promise<void> {
    await this.databaseAdapter.syncRolePermissions(roleId, permissionIds);
    this.clearCache();
  }

  /**
   * Give permission to user
   */
  async givePermissionToUser(
    modelType: string,
    modelId: number,
    permissionName: string,
    guardName: string = this.options.defaultGuard || 'default',
    teamId?: number
  ): Promise<void> {
    const permission = await this.findPermission(
      permissionName,
      guardName,
      teamId
    );
    if (!permission) {
      throw new PermissionNotFoundException(permissionName);
    }

    await this.databaseAdapter.givePermissionToUser(
      modelType,
      modelId,
      permission.id,
      teamId
    );
    this.clearCache();
  }

  /**
   * Revoke permission from user
   */
  async revokePermissionFromUser(
    modelType: string,
    modelId: number,
    permissionName: string,
    guardName: string = this.options.defaultGuard || 'default',
    teamId?: number
  ): Promise<void> {
    const permission = await this.findPermission(
      permissionName,
      guardName,
      teamId
    );
    if (!permission) {
      throw new PermissionNotFoundException(permissionName);
    }

    await this.databaseAdapter.revokePermissionFromUser(
      modelType,
      modelId,
      permission.id,
      teamId
    );
    this.clearCache();
  }

  /**
   * Assign role to user
   */
  async assignRoleToUser(
    modelType: string,
    modelId: number,
    roleName: string,
    guardName: string = this.options.defaultGuard || 'default',
    teamId?: number
  ): Promise<void> {
    const role = await this.findRole(roleName, guardName, teamId);
    if (!role) {
      throw new RoleNotFoundException(roleName);
    }

    await this.databaseAdapter.assignRoleToUser(
      modelType,
      modelId,
      role.id,
      teamId
    );
    this.clearCache();
  }

  /**
   * Remove role from user
   */
  async removeRoleFromUser(
    modelType: string,
    modelId: number,
    roleName: string,
    guardName: string = this.options.defaultGuard || 'default',
    teamId?: number
  ): Promise<void> {
    const role = await this.findRole(roleName, guardName, teamId);
    if (!role) {
      throw new RoleNotFoundException(roleName);
    }

    await this.databaseAdapter.removeRoleFromUser(
      modelType,
      modelId,
      role.id,
      teamId
    );
    this.clearCache();
  }

  /**
   * Get user permissions
   */
  async getUserPermissions(
    modelType: string,
    modelId: number,
    guardName?: string,
    teamId?: number
  ): Promise<IPermission[]> {
    return await this.databaseAdapter.getUserPermissions(
      modelType,
      modelId,
      guardName,
      teamId
    );
  }

  /**
   * Get user direct permissions
   */
  async getUserDirectPermissions(
    modelType: string,
    modelId: number,
    guardName?: string,
    teamId?: number
  ): Promise<IPermission[]> {
    return await this.databaseAdapter.getUserDirectPermissions(
      modelType,
      modelId,
      guardName,
      teamId
    );
  }

  /**
   * Get user roles
   */
  async getUserRoles(
    modelType: string,
    modelId: number,
    guardName?: string,
    teamId?: number
  ): Promise<IRole[]> {
    return await this.databaseAdapter.getUserRoles(
      modelType,
      modelId,
      guardName,
      teamId
    );
  }

  /**
   * Sync user roles
   */
  async syncUserRoles(
    modelType: string,
    modelId: number,
    roleNames: string[],
    guardName: string = this.options.defaultGuard || 'default',
    teamId?: number
  ): Promise<void> {
    const roles = await Promise.all(
      roleNames.map((name) => this.findRole(name, guardName, teamId))
    );

    const validRoles = roles.filter((role) => role !== null) as IRole[];
    const roleIds = validRoles.map((role) => role.id);

    await this.databaseAdapter.syncUserRoles(
      modelType,
      modelId,
      roleIds,
      teamId
    );
    this.clearCache();
  }

  /**
   * Check if user has direct permission
   */
  async userHasDirectPermission(
    modelType: string,
    modelId: number,
    permissionName: string,
    guardName?: string,
    teamId?: number
  ): Promise<boolean> {
    if (
      this.options.enableWildcards &&
      WildcardPermission.isWildcard(permissionName)
    ) {
      return this.userHasWildcardPermission(
        modelType,
        modelId,
        permissionName,
        guardName,
        teamId
      );
    }

    return await this.databaseAdapter.userHasDirectPermission(
      modelType,
      modelId,
      permissionName,
      guardName,
      teamId
    );
  }

  /**
   * Check if user has permission via role
   */
  async userHasPermissionViaRole(
    modelType: string,
    modelId: number,
    permissionName: string,
    guardName?: string,
    teamId?: number
  ): Promise<boolean> {
    if (
      this.options.enableWildcards &&
      WildcardPermission.isWildcard(permissionName)
    ) {
      return this.userHasWildcardPermissionViaRole(
        modelType,
        modelId,
        permissionName,
        guardName,
        teamId
      );
    }

    return await this.databaseAdapter.userHasPermissionViaRole(
      modelType,
      modelId,
      permissionName,
      guardName,
      teamId
    );
  }

  /**
   * Check if user has any permission (direct or via role)
   */
  async userHasPermission(
    modelType: string,
    modelId: number,
    permissionName: string,
    guardName?: string,
    teamId?: number
  ): Promise<boolean> {
    const hasDirect = await this.userHasDirectPermission(
      modelType,
      modelId,
      permissionName,
      guardName,
      teamId
    );

    if (hasDirect) return true;

    return await this.userHasPermissionViaRole(
      modelType,
      modelId,
      permissionName,
      guardName,
      teamId
    );
  }

  /**
   * Check wildcard permission for user
   */
  private async userHasWildcardPermission(
    modelType: string,
    modelId: number,
    permissionName: string,
    guardName?: string,
    teamId?: number
  ): Promise<boolean> {
    const userPermissions = await this.getUserDirectPermissions(
      modelType,
      modelId,
      guardName,
      teamId
    );

    return userPermissions.some((permission) =>
      WildcardPermission.matches(permission.name, permissionName)
    );
  }

  /**
   * Check wildcard permission via roles for user
   */
  private async userHasWildcardPermissionViaRole(
    modelType: string,
    modelId: number,
    permissionName: string,
    guardName?: string,
    teamId?: number
  ): Promise<boolean> {
    const userRoles = await this.getUserRoles(
      modelType,
      modelId,
      guardName,
      teamId
    );

    for (const role of userRoles) {
      if (role.permissions) {
        const hasWildcard = role.permissions.some((permission) =>
          WildcardPermission.matches(permission.name, permissionName)
        );
        if (hasWildcard) return true;
      }
    }

    return false;
  }

  /**
   * Clear all cache
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Create team (if teams are enabled)
   */
  async createTeam(
    name: string
  ): Promise<{ id: number; name: string; createdAt: Date; updatedAt: Date }> {
    if (!this.options.enableTeams) {
      throw new Error('Teams are not enabled in this configuration');
    }

    if (!this.databaseAdapter.createTeam) {
      throw new Error(
        'Team operations are not supported by the current database adapter'
      );
    }

    return await this.databaseAdapter.createTeam(name);
  }

  /**
   * Find team by ID
   */
  async findTeam(
    id: number
  ): Promise<{
    id: number;
    name: string;
    createdAt: Date;
    updatedAt: Date;
  } | null> {
    if (!this.options.enableTeams) {
      return null;
    }

    if (!this.databaseAdapter.findTeam) {
      return null;
    }

    return await this.databaseAdapter.findTeam(id);
  }

  /**
   * Delete team
   */
  async deleteTeam(id: number): Promise<void> {
    if (!this.options.enableTeams) {
      throw new Error('Teams are not enabled in this configuration');
    }

    if (!this.databaseAdapter.deleteTeam) {
      throw new Error(
        'Team operations are not supported by the current database adapter'
      );
    }

    await this.databaseAdapter.deleteTeam(id);
    this.clearCache();
  }
}
