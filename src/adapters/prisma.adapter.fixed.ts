import { Injectable, Inject } from '@nestjs/common';
import { DatabaseAdapter } from './database-adapter.interface';
import { IPermission, IRole, ITeam } from '../interfaces/permission.interface';
import { PERMISSION_MODULE_OPTIONS } from '../constants/permission.constants';
import { PermissionModuleOptions } from '../interfaces/module-options.interface';
import { PrismaService } from './prisma.service';

@Injectable()
export class PrismaAdapter implements DatabaseAdapter {
  constructor(
    private readonly prisma: PrismaService,

    @Inject(PERMISSION_MODULE_OPTIONS)
    private readonly options: PermissionModuleOptions
  ) {}

  // Helper methods to convert Prisma types to interface types
  private convertPermission(prismaPermission: any): IPermission {
    const converted: IPermission = {
      id: prismaPermission.id,
      name: prismaPermission.name,
      guardName: prismaPermission.guardName,
      createdAt: prismaPermission.createdAt,
      updatedAt: prismaPermission.updatedAt,
    };

    if (
      prismaPermission.teamId !== null &&
      prismaPermission.teamId !== undefined
    ) {
      converted.teamId = prismaPermission.teamId;
    }

    return converted;
  }

  private convertRole(prismaRole: any): IRole {
    const converted: IRole = {
      id: prismaRole.id,
      name: prismaRole.name,
      guardName: prismaRole.guardName,
      createdAt: prismaRole.createdAt,
      updatedAt: prismaRole.updatedAt,
    };

    if (prismaRole.teamId !== null && prismaRole.teamId !== undefined) {
      converted.teamId = prismaRole.teamId;
    }

    if (prismaRole.permissions) {
      converted.permissions = prismaRole.permissions.map((p: any) =>
        this.convertPermission(p)
      );
    }

    return converted;
  }

  private convertTeam(prismaTeam: any): ITeam {
    return {
      id: prismaTeam.id,
      name: prismaTeam.name,
      createdAt: prismaTeam.createdAt,
      updatedAt: prismaTeam.updatedAt,
    };
  }

  // Permission operations
  async createPermission(
    name: string,
    guardName: string,
    teamId?: number
  ): Promise<IPermission> {
    const data: any = { name, guardName };
    if (teamId !== undefined) {
      data.teamId = teamId;
    }

    const result = await this.prisma.permission.create({ data });
    return this.convertPermission(result);
  }

  async findPermission(
    name: string,
    guardName: string,
    teamId?: number
  ): Promise<IPermission | null> {
    const where: any = { name, guardName };
    if (this.options.enableTeams && teamId !== undefined) {
      where.teamId = teamId;
    }

    const result = await this.prisma.permission.findFirst({ where });
    return result ? this.convertPermission(result) : null;
  }

  async findPermissionById(id: number): Promise<IPermission | null> {
    const result = await this.prisma.permission.findUnique({ where: { id } });
    return result ? this.convertPermission(result) : null;
  }

  async deletePermission(id: number): Promise<void> {
    await this.prisma.permission.delete({ where: { id } });
  }

  async getAllPermissions(
    guardName?: string,
    teamId?: number
  ): Promise<IPermission[]> {
    const where: any = {};
    if (guardName) where.guardName = guardName;
    if (this.options.enableTeams && teamId !== undefined) where.teamId = teamId;

    const results = await this.prisma.permission.findMany({ where });
    return results.map((p) => this.convertPermission(p));
  }

  // Role operations
  async createRole(
    name: string,
    guardName: string,
    teamId?: number
  ): Promise<IRole> {
    const data: any = { name, guardName };
    if (teamId !== undefined) {
      data.teamId = teamId;
    }

    const result = await this.prisma.role.create({ data });
    return this.convertRole(result);
  }

  async findRole(
    name: string,
    guardName: string,
    teamId?: number
  ): Promise<IRole | null> {
    const where: any = { name, guardName };
    if (this.options.enableTeams && teamId !== undefined) {
      where.teamId = teamId;
    }

    const result = await this.prisma.role.findFirst({
      where,
      include: { permissions: true },
    });
    return result ? this.convertRole(result) : null;
  }

  async findRoleById(id: number): Promise<IRole | null> {
    const result = await this.prisma.role.findUnique({
      where: { id },
      include: { permissions: true },
    });
    return result ? this.convertRole(result) : null;
  }

  async deleteRole(id: number): Promise<void> {
    await this.prisma.role.delete({ where: { id } });
  }

  async getAllRoles(guardName?: string, teamId?: number): Promise<IRole[]> {
    const where: any = {};
    if (guardName) where.guardName = guardName;
    if (this.options.enableTeams && teamId !== undefined) where.teamId = teamId;

    const results = await this.prisma.role.findMany({
      where,
      include: { permissions: true },
    });
    return results.map((r) => this.convertRole(r));
  }

  // Role-Permission relationships
  async assignPermissionToRole(
    roleId: number,
    permissionId: number
  ): Promise<void> {
    await this.prisma.permissionRole.create({
      data: {
        roleId,
        permissionId,
      },
    });
  }

  async removePermissionFromRole(
    roleId: number,
    permissionId: number
  ): Promise<void> {
    await this.prisma.permissionRole.delete({
      where: {
        permissionId_roleId: {
          permissionId,
          roleId,
        },
      },
    });
  }

  async getRolePermissions(roleId: number): Promise<IPermission[]> {
    const relations = await this.prisma.permissionRole.findMany({
      where: { roleId },
      include: { permission: true },
    });

    return relations.map((r) => this.convertPermission(r.permission));
  }

  async syncRolePermissions(
    roleId: number,
    permissionIds: number[]
  ): Promise<void> {
    // Remove existing permissions
    await this.prisma.permissionRole.deleteMany({
      where: { roleId },
    });

    // Add new permissions
    for (const permissionId of permissionIds) {
      await this.prisma.permissionRole.create({
        data: { roleId, permissionId },
      });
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

    const existing = await this.prisma.modelHasPermission.findFirst({ where });

    if (!existing) {
      const data: any = {
        permissionId,
        modelType,
        modelId,
      };
      if (teamId !== undefined) {
        data.teamId = teamId;
      }

      await this.prisma.modelHasPermission.create({ data });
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
    if (this.options.enableTeams && teamId !== undefined) {
      where.teamId = teamId;
    }

    await this.prisma.modelHasPermission.deleteMany({ where });
  }

  async getUserPermissions(
    modelType: string,
    modelId: number,
    guardName?: string,
    teamId?: number
  ): Promise<IPermission[]> {
    const where: any = {
      modelType,
      modelId,
    };
    if (this.options.enableTeams && teamId !== undefined) {
      where.teamId = teamId;
    }

    const relations = await this.prisma.modelHasPermission.findMany({
      where,
      include: {
        permission: true,
      },
    });

    let permissions = relations.map((r: any) =>
      this.convertPermission(r.permission)
    );

    if (guardName) {
      permissions = permissions.filter((p: any) => p.guardName === guardName);
    }

    return permissions;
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

    const existing = await this.prisma.modelHasRole.findFirst({ where });

    if (!existing) {
      const data: any = {
        roleId,
        modelType,
        modelId,
      };
      if (teamId !== undefined) {
        data.teamId = teamId;
      }

      await this.prisma.modelHasRole.create({ data });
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
    if (this.options.enableTeams && teamId !== undefined) {
      where.teamId = teamId;
    }

    await this.prisma.modelHasRole.deleteMany({ where });
  }

  async getUserRoles(
    modelType: string,
    modelId: number,
    guardName?: string,
    teamId?: number
  ): Promise<IRole[]> {
    const where: any = {
      modelType,
      modelId,
    };
    if (this.options.enableTeams && teamId !== undefined) {
      where.teamId = teamId;
    }

    const relations = await this.prisma.modelHasRole.findMany({
      where,
      include: {
        role: {
          include: {
            permissions: true,
          },
        },
      },
    });

    let roles = relations.map((r: any) => this.convertRole(r.role));

    if (guardName) {
      roles = roles.filter((r: any) => r.guardName === guardName);
    }

    return roles;
  }

  async syncUserRoles(
    modelType: string,
    modelId: number,
    roleIds: number[],
    teamId?: number
  ): Promise<void> {
    const where: any = { modelType, modelId };
    if (this.options.enableTeams && teamId !== undefined) {
      where.teamId = teamId;
    }

    // Remove existing roles
    await this.prisma.modelHasRole.deleteMany({ where });

    // Add new roles
    for (const roleId of roleIds) {
      await this.assignRoleToUser(modelType, modelId, roleId, teamId);
    }
  }

  // Team operations
  async createTeam(name: string): Promise<ITeam> {
    const result = await this.prisma.team.create({
      data: { name },
    });
    return this.convertTeam(result);
  }

  async findTeam(id: number): Promise<ITeam | null> {
    const result = await this.prisma.team.findUnique({
      where: { id },
    });
    return result ? this.convertTeam(result) : null;
  }

  async deleteTeam(id: number): Promise<void> {
    await this.prisma.team.delete({
      where: { id },
    });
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
