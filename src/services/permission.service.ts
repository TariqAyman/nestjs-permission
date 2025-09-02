import { Injectable, Inject, Optional } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Permission } from '../entities/permission.entity';
import { Role } from '../entities/role.entity';
import { ModelHasPermission } from '../entities/model-has-permission.entity';
import { ModelHasRole } from '../entities/model-has-role.entity';
import { 
  IPermission, 
  IRole, 
  IUserWithPermissions 
} from '../interfaces/permission.interface';
import { PermissionModuleOptions } from '../interfaces/module-options.interface';
import { 
  PermissionNotFoundException,
  RoleNotFoundException,
  GuardMismatchException 
} from '../exceptions/permission.exceptions';
import { WildcardPermission } from '../utils/wildcard-permission.util';
import { PERMISSION_MODULE_OPTIONS } from '../constants/permission.constants';

@Injectable()
export class PermissionService {
  private cache = new Map<string, any>();

  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(ModelHasPermission)
    private readonly modelHasPermissionRepository: Repository<ModelHasPermission>,
    @InjectRepository(ModelHasRole)
    private readonly modelHasRoleRepository: Repository<ModelHasRole>,
    @Inject(PERMISSION_MODULE_OPTIONS)
    private readonly options: PermissionModuleOptions,
  ) {}

  /**
   * Create a new permission
   */
  async createPermission(
    name: string,
    guardName: string = this.options.defaultGuard || 'default',
    teamId?: number,
  ): Promise<Permission> {
    const existing = await this.findPermission(name, guardName, teamId);
    if (existing) {
      return existing;
    }

    const permission = this.permissionRepository.create({
      name,
      guardName,
      teamId: this.options.enableTeams ? teamId : undefined,
    });

    const saved = await this.permissionRepository.save(permission);
    this.clearCache();
    return saved;
  }

  /**
   * Create a new role
   */
  async createRole(
    name: string,
    guardName: string = this.options.defaultGuard || 'default',
    teamId?: number,
  ): Promise<Role> {
    const existing = await this.findRole(name, guardName, teamId);
    if (existing) {
      return existing;
    }

    const role = this.roleRepository.create({
      name,
      guardName,
      teamId: this.options.enableTeams ? teamId : undefined,
    });

    const saved = await this.roleRepository.save(role);
    this.clearCache();
    return saved;
  }

  /**
   * Find permission by name and guard
   */
  async findPermission(
    name: string,
    guardName: string = this.options.defaultGuard || 'default',
    teamId?: number,
  ): Promise<Permission | null> {
    const where: any = { name, guardName };
    if (this.options.enableTeams && teamId !== undefined) {
      where.teamId = teamId;
    }

    return this.permissionRepository.findOne({ where });
  }

  /**
   * Find role by name and guard
   */
  async findRole(
    name: string,
    guardName: string = this.options.defaultGuard || 'default',
    teamId?: number,
  ): Promise<Role | null> {
    const where: any = { name, guardName };
    if (this.options.enableTeams && teamId !== undefined) {
      where.teamId = teamId;
    }

    return this.roleRepository.findOne({ 
      where,
      relations: ['permissions']
    });
  }

  /**
   * Get all permissions for a user model
   */
  async getUserPermissions(
    modelType: string,
    modelId: number,
    guardName?: string,
    teamId?: number,
  ): Promise<Permission[]> {
    const cacheKey = `user_permissions_${modelType}_${modelId}_${guardName}_${teamId}`;
    
    if (this.options.enableCache && this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    const query = this.permissionRepository
      .createQueryBuilder('permission')
      .leftJoin(ModelHasPermission, 'mhp', 'mhp.permissionId = permission.id')
      .where('mhp.modelType = :modelType', { modelType })
      .andWhere('mhp.modelId = :modelId', { modelId });

    if (guardName) {
      query.andWhere('permission.guardName = :guardName', { guardName });
    }

    if (this.options.enableTeams && teamId !== undefined) {
      query.andWhere('mhp.teamId = :teamId', { teamId });
    }

    const permissions = await query.getMany();
    
    if (this.options.enableCache) {
      this.cache.set(cacheKey, permissions);
    }
    
    return permissions;
  }

  /**
   * Get all roles for a user model
   */
  async getUserRoles(
    modelType: string,
    modelId: number,
    guardName?: string,
    teamId?: number,
  ): Promise<Role[]> {
    const cacheKey = `user_roles_${modelType}_${modelId}_${guardName}_${teamId}`;
    
    if (this.options.enableCache && this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    const query = this.roleRepository
      .createQueryBuilder('role')
      .leftJoin(ModelHasRole, 'mhr', 'mhr.roleId = role.id')
      .leftJoinAndSelect('role.permissions', 'permissions')
      .where('mhr.modelType = :modelType', { modelType })
      .andWhere('mhr.modelId = :modelId', { modelId });

    if (guardName) {
      query.andWhere('role.guardName = :guardName', { guardName });
    }

    if (this.options.enableTeams && teamId !== undefined) {
      query.andWhere('mhr.teamId = :teamId', { teamId });
    }

    const roles = await query.getMany();
    
    if (this.options.enableCache) {
      this.cache.set(cacheKey, roles);
    }
    
    return roles;
  }

  /**
   * Check if user has permission
   */
  async userHasPermission(
    modelType: string,
    modelId: number,
    permissionName: string,
    guardName?: string,
    teamId?: number,
  ): Promise<boolean> {
    const permissions = await this.getUserPermissions(modelType, modelId, guardName, teamId);
    const roles = await this.getUserRoles(modelType, modelId, guardName, teamId);
    
    // Get all permission names from direct permissions and role permissions
    const allPermissionNames = [
      ...permissions.map(p => p.name),
      ...roles.flatMap(r => r.permissions?.map(p => p.name) || []),
    ];

    // Check exact match first
    if (allPermissionNames.includes(permissionName)) {
      return true;
    }

    // Check wildcard permissions if enabled
    if (this.options.enableWildcards && this.options.wildcardConfig) {
      const wildcardConfig = {
        wildcardToken: this.options.wildcardConfig.wildcardToken || '*',
        partDelimiter: this.options.wildcardConfig.partDelimiter || '.',
        subpartDelimiter: this.options.wildcardConfig.subpartDelimiter || ',',
      };
      
      return WildcardPermission.userHasPermission(
        allPermissionNames,
        permissionName,
        wildcardConfig,
      );
    }

    return false;
  }

  /**
   * Give permission to user
   */
  async givePermissionToUser(
    modelType: string,
    modelId: number,
    permissionName: string,
    guardName: string = this.options.defaultGuard || 'default',
    teamId?: number,
  ): Promise<void> {
    const permission = await this.findPermission(permissionName, guardName, teamId);
    if (!permission) {
      throw new PermissionNotFoundException(permissionName, guardName);
    }

    const existing = await this.modelHasPermissionRepository.findOne({
      where: {
        permissionId: permission.id,
        modelType,
        modelId,
        teamId: this.options.enableTeams ? teamId : undefined,
      },
    });

    if (!existing) {
      await this.modelHasPermissionRepository.save({
        permissionId: permission.id,
        modelType,
        modelId,
        teamId: this.options.enableTeams ? teamId : undefined,
      });
    }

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
    teamId?: number,
  ): Promise<void> {
    const permission = await this.findPermission(permissionName, guardName, teamId);
    if (!permission) {
      return; // Permission doesn't exist, nothing to revoke
    }

    await this.modelHasPermissionRepository.delete({
      permissionId: permission.id,
      modelType,
      modelId,
      teamId: this.options.enableTeams ? teamId : undefined,
    });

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
    teamId?: number,
  ): Promise<void> {
    const role = await this.findRole(roleName, guardName, teamId);
    if (!role) {
      throw new RoleNotFoundException(roleName, guardName);
    }

    const existing = await this.modelHasRoleRepository.findOne({
      where: {
        roleId: role.id,
        modelType,
        modelId,
        teamId: this.options.enableTeams ? teamId : undefined,
      },
    });

    if (!existing) {
      await this.modelHasRoleRepository.save({
        roleId: role.id,
        modelType,
        modelId,
        teamId: this.options.enableTeams ? teamId : undefined,
      });
    }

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
    teamId?: number,
  ): Promise<void> {
    const role = await this.findRole(roleName, guardName, teamId);
    if (!role) {
      return; // Role doesn't exist, nothing to remove
    }

    await this.modelHasRoleRepository.delete({
      roleId: role.id,
      modelType,
      modelId,
      teamId: this.options.enableTeams ? teamId : undefined,
    });

    this.clearCache();
  }

  /**
   * Clear permission cache
   */
  clearCache(): void {
    this.cache.clear();
  }
}
