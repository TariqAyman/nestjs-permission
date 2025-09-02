import { Injectable, Inject } from '@nestjs/common';
import { DatabaseAdapter } from './database-adapter.interface';
import { TypeOrmAdapter } from './typeorm.adapter';
import { PrismaAdapter } from './prisma.adapter';
import { PERMISSION_MODULE_OPTIONS } from '../constants/permission.constants';
import { PermissionModuleOptions } from '../interfaces/module-options.interface';

export enum DatabaseType {
  TYPEORM = 'typeorm',
  PRISMA = 'prisma',
}

@Injectable()
export class AdapterFactory {
  constructor(
    private readonly typeormAdapter: TypeOrmAdapter,
    private readonly prismaAdapter: PrismaAdapter,
    @Inject(PERMISSION_MODULE_OPTIONS)
    private readonly options: PermissionModuleOptions
  ) {}

  getAdapter(): DatabaseAdapter {
    const databaseType = this.options.databaseType || 'typeorm';

    switch (databaseType) {
      case 'prisma':
        return this.prismaAdapter;
      case 'both':
        // For migration scenarios, default to TypeORM but allow runtime switching
        return this.typeormAdapter;
      case 'typeorm':
      default:
        return this.typeormAdapter;
    }
  }

  // Method to dynamically switch adapters
  switchToAdapter(type: 'typeorm' | 'prisma'): DatabaseAdapter {
    switch (type) {
      case 'prisma':
        return this.prismaAdapter;
      case 'typeorm':
      default:
        return this.typeormAdapter;
    }
  }
}

@Injectable()
export class DynamicDatabaseAdapter implements DatabaseAdapter {
  private adapter!: DatabaseAdapter;

  constructor(private readonly adapterFactory: AdapterFactory) {
    this.adapter = this.adapterFactory.getAdapter();
  }

  // Permission operations
  async createPermission(name: string, guardName: string, teamId?: number) {
    return this.adapter.createPermission(name, guardName, teamId);
  }

  async findPermission(name: string, guardName: string, teamId?: number) {
    return this.adapter.findPermission(name, guardName, teamId);
  }

  async findPermissionById(id: number) {
    return this.adapter.findPermissionById(id);
  }

  async deletePermission(id: number) {
    return this.adapter.deletePermission(id);
  }

  async getAllPermissions(guardName?: string, teamId?: number) {
    return this.adapter.getAllPermissions(guardName, teamId);
  }

  // Role operations
  async createRole(name: string, guardName: string, teamId?: number) {
    return this.adapter.createRole(name, guardName, teamId);
  }

  async findRole(name: string, guardName: string, teamId?: number) {
    return this.adapter.findRole(name, guardName, teamId);
  }

  async findRoleById(id: number) {
    return this.adapter.findRoleById(id);
  }

  async deleteRole(id: number) {
    return this.adapter.deleteRole(id);
  }

  async getAllRoles(guardName?: string, teamId?: number) {
    return this.adapter.getAllRoles(guardName, teamId);
  }

  // Role-Permission relationships
  async assignPermissionToRole(roleId: number, permissionId: number) {
    return this.adapter.assignPermissionToRole(roleId, permissionId);
  }

  async removePermissionFromRole(roleId: number, permissionId: number) {
    return this.adapter.removePermissionFromRole(roleId, permissionId);
  }

  async getRolePermissions(roleId: number) {
    return this.adapter.getRolePermissions(roleId);
  }

  async syncRolePermissions(roleId: number, permissionIds: number[]) {
    return this.adapter.syncRolePermissions(roleId, permissionIds);
  }

  // User-Permission relationships
  async givePermissionToUser(
    modelType: string,
    modelId: number,
    permissionId: number,
    teamId?: number
  ) {
    return this.adapter.givePermissionToUser(
      modelType,
      modelId,
      permissionId,
      teamId
    );
  }

  async revokePermissionFromUser(
    modelType: string,
    modelId: number,
    permissionId: number,
    teamId?: number
  ) {
    return this.adapter.revokePermissionFromUser(
      modelType,
      modelId,
      permissionId,
      teamId
    );
  }

  async getUserPermissions(
    modelType: string,
    modelId: number,
    guardName?: string,
    teamId?: number
  ) {
    return this.adapter.getUserPermissions(
      modelType,
      modelId,
      guardName,
      teamId
    );
  }

  async getUserDirectPermissions(
    modelType: string,
    modelId: number,
    guardName?: string,
    teamId?: number
  ) {
    return this.adapter.getUserDirectPermissions(
      modelType,
      modelId,
      guardName,
      teamId
    );
  }

  // User-Role relationships
  async assignRoleToUser(
    modelType: string,
    modelId: number,
    roleId: number,
    teamId?: number
  ) {
    return this.adapter.assignRoleToUser(modelType, modelId, roleId, teamId);
  }

  async removeRoleFromUser(
    modelType: string,
    modelId: number,
    roleId: number,
    teamId?: number
  ) {
    return this.adapter.removeRoleFromUser(modelType, modelId, roleId, teamId);
  }

  async getUserRoles(
    modelType: string,
    modelId: number,
    guardName?: string,
    teamId?: number
  ) {
    return this.adapter.getUserRoles(modelType, modelId, guardName, teamId);
  }

  async syncUserRoles(
    modelType: string,
    modelId: number,
    roleIds: number[],
    teamId?: number
  ) {
    return this.adapter.syncUserRoles(modelType, modelId, roleIds, teamId);
  }

  // Team operations
  async createTeam(name: string) {
    if (!this.adapter.createTeam) {
      throw new Error('Team operations not supported by current adapter');
    }
    return this.adapter.createTeam(name);
  }

  async findTeam(id: number) {
    if (!this.adapter.findTeam) {
      throw new Error('Team operations not supported by current adapter');
    }
    return this.adapter.findTeam(id);
  }

  async deleteTeam(id: number) {
    if (!this.adapter.deleteTeam) {
      throw new Error('Team operations not supported by current adapter');
    }
    return this.adapter.deleteTeam(id);
  }

  // Utility operations
  async userHasDirectPermission(
    modelType: string,
    modelId: number,
    permissionName: string,
    guardName?: string,
    teamId?: number
  ) {
    return this.adapter.userHasDirectPermission(
      modelType,
      modelId,
      permissionName,
      guardName,
      teamId
    );
  }

  async userHasPermissionViaRole(
    modelType: string,
    modelId: number,
    permissionName: string,
    guardName?: string,
    teamId?: number
  ) {
    return this.adapter.userHasPermissionViaRole(
      modelType,
      modelId,
      permissionName,
      guardName,
      teamId
    );
  }

  // Cache operations
  async clearCache() {
    if (this.adapter.clearCache) {
      return this.adapter.clearCache();
    }
  }

  async getCachedPermissions(key: string) {
    if (this.adapter.getCachedPermissions) {
      return this.adapter.getCachedPermissions(key);
    }
    return null;
  }

  async setCachedPermissions(key: string, permissions: any[], ttl?: number) {
    if (this.adapter.setCachedPermissions) {
      return this.adapter.setCachedPermissions(key, permissions, ttl);
    }
  }
}
