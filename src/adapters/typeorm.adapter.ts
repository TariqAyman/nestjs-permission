import { Injectable, Inject } from '@nestjs/common';
import { Repository, DataSource, In } from 'typeorm';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { DatabaseAdapter } from './database-adapter.interface';
import { IPermission, IRole, ITeam } from '../interfaces/permission.interface';
import { Permission } from '../entities/permission.entity';
import { Role } from '../entities/role.entity';
import { ModelHasPermission } from '../entities/model-has-permission.entity';
import { ModelHasRole } from '../entities/model-has-role.entity';
import { Team } from '../entities/team.entity';
import { PERMISSION_MODULE_OPTIONS } from '../constants/permission.constants';
import { PermissionModuleOptions } from '../interfaces/module-options.interface';

@Injectable()
export class TypeOrmAdapter implements DatabaseAdapter {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,

    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,

    @InjectRepository(ModelHasPermission)
    private readonly modelHasPermissionRepository: Repository<ModelHasPermission>,

    @InjectRepository(ModelHasRole)
    private readonly modelHasRoleRepository: Repository<ModelHasRole>,

    @InjectRepository(Team)
    private readonly teamRepository: Repository<Team>,

    @InjectDataSource()
    private readonly dataSource: DataSource,

    @Inject(PERMISSION_MODULE_OPTIONS)
    private readonly options: PermissionModuleOptions
  ) {}

  // Permission operations
  async createPermission(
    name: string,
    guardName: string,
    teamId?: number
  ): Promise<IPermission> {
    const permissionData: Partial<Permission> = { name, guardName };
    if (teamId !== undefined) {
      permissionData.teamId = teamId;
    }
    const permission = this.permissionRepository.create(permissionData);
    const savedPermission = await this.permissionRepository.save(permission);
    return savedPermission as IPermission;
  }

  async findPermission(
    name: string,
    guardName: string,
    teamId?: number
  ): Promise<IPermission | null> {
    const where: any = { name, guardName };
    if (this.options.enableTeams) {
      where.teamId = teamId;
    }
    return await this.permissionRepository.findOne({ where });
  }

  async findPermissionById(id: number): Promise<IPermission | null> {
    return await this.permissionRepository.findOne({ where: { id } });
  }

  async deletePermission(id: number): Promise<void> {
    await this.permissionRepository.delete(id);
  }

  async getAllPermissions(
    guardName?: string,
    teamId?: number
  ): Promise<IPermission[]> {
    const where: any = {};
    if (guardName) where.guardName = guardName;
    if (this.options.enableTeams && teamId !== undefined) where.teamId = teamId;

    return await this.permissionRepository.find({ where });
  }

  // Role operations
  async createRole(
    name: string,
    guardName: string,
    teamId?: number
  ): Promise<IRole> {
    const roleData: Partial<Role> = { name, guardName };
    if (teamId !== undefined) {
      roleData.teamId = teamId;
    }
    const role = this.roleRepository.create(roleData);
    const savedRole = await this.roleRepository.save(role);
    return savedRole as IRole;
  }

  async findRole(
    name: string,
    guardName: string,
    teamId?: number
  ): Promise<IRole | null> {
    const where: any = { name, guardName };
    if (this.options.enableTeams) {
      where.teamId = teamId;
    }
    return await this.roleRepository.findOne({
      where,
      relations: ['permissions'],
    });
  }

  async findRoleById(id: number): Promise<IRole | null> {
    return await this.roleRepository.findOne({
      where: { id },
      relations: ['permissions'],
    });
  }

  async deleteRole(id: number): Promise<void> {
    await this.roleRepository.delete(id);
  }

  async getAllRoles(guardName?: string, teamId?: number): Promise<IRole[]> {
    const where: any = {};
    if (guardName) where.guardName = guardName;
    if (this.options.enableTeams && teamId !== undefined) where.teamId = teamId;

    return await this.roleRepository.find({
      where,
      relations: ['permissions'],
    });
  }

  // Role-Permission relationships
  async assignPermissionToRole(
    roleId: number,
    permissionId: number
  ): Promise<void> {
    const role = await this.roleRepository.findOne({
      where: { id: roleId },
      relations: ['permissions'],
    });
    const permission = await this.permissionRepository.findOne({
      where: { id: permissionId },
    });

    if (role && permission) {
      if (!role.permissions) role.permissions = [];
      if (!role.permissions.find((p) => p.id === permissionId)) {
        role.permissions.push(permission);
        await this.roleRepository.save(role);
      }
    }
  }

  async removePermissionFromRole(
    roleId: number,
    permissionId: number
  ): Promise<void> {
    const role = await this.roleRepository.findOne({
      where: { id: roleId },
      relations: ['permissions'],
    });

    if (role && role.permissions) {
      role.permissions = role.permissions.filter((p) => p.id !== permissionId);
      await this.roleRepository.save(role);
    }
  }

  async getRolePermissions(roleId: number): Promise<IPermission[]> {
    const role = await this.roleRepository.findOne({
      where: { id: roleId },
      relations: ['permissions'],
    });
    return role?.permissions || [];
  }

  async syncRolePermissions(
    roleId: number,
    permissionIds: number[]
  ): Promise<void> {
    const role = await this.roleRepository.findOne({ where: { id: roleId } });
    const permissions = await this.permissionRepository.findBy({
      id: In(permissionIds),
    });

    if (role) {
      role.permissions = permissions;
      await this.roleRepository.save(role);
    }
  }

  // User-Permission relationships
  async givePermissionToUser(
    modelType: string,
    modelId: number,
    permissionId: number,
    teamId?: number
  ): Promise<void> {
    const where: any = {
      permissionId,
      modelType,
      modelId,
    };
    if (this.options.enableTeams && teamId !== undefined) {
      where.teamId = teamId;
    }

    const existing = await this.modelHasPermissionRepository.findOne({ where });

    if (!existing) {
      const relationData: any = {
        permissionId,
        modelType,
        modelId,
      };
      if (teamId !== undefined) {
        relationData.teamId = teamId;
      }
      const relation = this.modelHasPermissionRepository.create(relationData);
      await this.modelHasPermissionRepository.save(relation);
    }
  }

  async revokePermissionFromUser(
    modelType: string,
    modelId: number,
    permissionId: number,
    teamId?: number
  ): Promise<void> {
    const where: any = {
      permissionId,
      modelType,
      modelId,
    };
    if (this.options.enableTeams) {
      where.teamId = teamId;
    }
    await this.modelHasPermissionRepository.delete(where);
  }

  async getUserPermissions(
    modelType: string,
    modelId: number,
    guardName?: string,
    teamId?: number
  ): Promise<IPermission[]> {
    const query = this.modelHasPermissionRepository
      .createQueryBuilder('mhp')
      .innerJoin(Permission, 'p', 'p.id = mhp.permissionId')
      .where('mhp.modelType = :modelType', { modelType })
      .andWhere('mhp.modelId = :modelId', { modelId });

    if (guardName) {
      query.andWhere('p.guardName = :guardName', { guardName });
    }

    if (this.options.enableTeams && teamId !== undefined) {
      query.andWhere('mhp.teamId = :teamId', { teamId });
    }

    const relations = await query.getMany();
    const permissionIds = relations.map((r) => r.permissionId);

    if (permissionIds.length === 0) return [];

    return await this.permissionRepository.findBy({
      id: In(permissionIds),
    });
  }

  async getUserDirectPermissions(
    modelType: string,
    modelId: number,
    guardName?: string,
    teamId?: number
  ): Promise<IPermission[]> {
    return this.getUserPermissions(modelType, modelId, guardName, teamId);
  }

  // User-Role relationships
  async assignRoleToUser(
    modelType: string,
    modelId: number,
    roleId: number,
    teamId?: number
  ): Promise<void> {
    const where: any = {
      roleId,
      modelType,
      modelId,
    };
    if (this.options.enableTeams && teamId !== undefined) {
      where.teamId = teamId;
    }

    const existing = await this.modelHasRoleRepository.findOne({ where });

    if (!existing) {
      const relationData: any = {
        roleId,
        modelType,
        modelId,
      };
      if (teamId !== undefined) {
        relationData.teamId = teamId;
      }
      const relation = this.modelHasRoleRepository.create(relationData);
      await this.modelHasRoleRepository.save(relation);
    }
  }

  async removeRoleFromUser(
    modelType: string,
    modelId: number,
    roleId: number,
    teamId?: number
  ): Promise<void> {
    const where: any = {
      roleId,
      modelType,
      modelId,
    };
    if (this.options.enableTeams) {
      where.teamId = teamId;
    }
    await this.modelHasRoleRepository.delete(where);
  }

  async getUserRoles(
    modelType: string,
    modelId: number,
    guardName?: string,
    teamId?: number
  ): Promise<IRole[]> {
    const query = this.modelHasRoleRepository
      .createQueryBuilder('mhr')
      .innerJoin(Role, 'r', 'r.id = mhr.roleId')
      .where('mhr.modelType = :modelType', { modelType })
      .andWhere('mhr.modelId = :modelId', { modelId });

    if (guardName) {
      query.andWhere('r.guardName = :guardName', { guardName });
    }

    if (this.options.enableTeams && teamId !== undefined) {
      query.andWhere('mhr.teamId = :teamId', { teamId });
    }

    const relations = await query.getMany();
    const roleIds = relations.map((r) => r.roleId);

    if (roleIds.length === 0) return [];

    return await this.roleRepository.find({
      where: { id: In(roleIds) },
      relations: ['permissions'],
    });
  }

  async syncUserRoles(
    modelType: string,
    modelId: number,
    roleIds: number[],
    teamId?: number
  ): Promise<void> {
    // Remove existing roles
    const where: any = { modelType, modelId };
    if (this.options.enableTeams) {
      where.teamId = teamId;
    }
    await this.modelHasRoleRepository.delete(where);

    // Add new roles
    for (const roleId of roleIds) {
      await this.assignRoleToUser(modelType, modelId, roleId, teamId);
    }
  }

  // Team operations
  async createTeam(name: string): Promise<ITeam> {
    const team = this.teamRepository.create({ name });
    const savedTeam = await this.teamRepository.save(team);
    return savedTeam as ITeam;
  }

  async findTeam(id: number): Promise<ITeam | null> {
    return await this.teamRepository.findOne({ where: { id } });
  }

  async deleteTeam(id: number): Promise<void> {
    await this.teamRepository.delete(id);
  }

  // Utility operations
  async userHasDirectPermission(
    modelType: string,
    modelId: number,
    permissionName: string,
    guardName?: string,
    teamId?: number
  ): Promise<boolean> {
    const permissions = await this.getUserDirectPermissions(
      modelType,
      modelId,
      guardName,
      teamId
    );
    return permissions.some((p) => p.name === permissionName);
  }

  async userHasPermissionViaRole(
    modelType: string,
    modelId: number,
    permissionName: string,
    guardName?: string,
    teamId?: number
  ): Promise<boolean> {
    const roles = await this.getUserRoles(
      modelType,
      modelId,
      guardName,
      teamId
    );
    return roles.some((role) =>
      role.permissions?.some((p) => p.name === permissionName)
    );
  }

  // Cache operations (implement based on your cache strategy)
  async clearCache(): Promise<void> {
    // Implementation depends on cache provider
  }

  async getCachedPermissions(key: string): Promise<IPermission[] | null> {
    // Implementation depends on cache provider
    return null;
  }

  async setCachedPermissions(
    key: string,
    permissions: IPermission[],
    ttl?: number
  ): Promise<void> {
    // Implementation depends on cache provider
  }
}
