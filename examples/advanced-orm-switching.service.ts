import { Injectable, Inject } from '@nestjs/common';
import { AdapterFactory } from '../adapters/adapter.factory';
import { DatabaseAdapter } from '../adapters/database-adapter.interface';
import { IPermission, IRole } from '../interfaces/permission.interface';

@Injectable()
export class AdvancedPermissionService {
  constructor(private readonly adapterFactory: AdapterFactory) {}

  /**
   * Switch between TypeORM and Prisma adapters at runtime
   */
  private getAdapter(ormType?: 'typeorm' | 'prisma'): DatabaseAdapter {
    if (ormType) {
      return this.adapterFactory.switchToAdapter(ormType);
    }
    return this.adapterFactory.getAdapter();
  }

  /**
   * Create permission using specific ORM
   */
  async createPermissionWith(
    name: string,
    guardName: string,
    ormType?: 'typeorm' | 'prisma',
    teamId?: number
  ): Promise<IPermission> {
    const adapter = this.getAdapter(ormType);
    return adapter.createPermission(name, guardName, teamId);
  }

  /**
   * Migrate data from TypeORM to Prisma
   */
  async migrateFromTypeORMToPrisma(): Promise<{
    permissionsMigrated: number;
    rolesMigrated: number;
  }> {
    const typeormAdapter = this.adapterFactory.switchToAdapter('typeorm');
    const prismaAdapter = this.adapterFactory.switchToAdapter('prisma');

    // Get all data from TypeORM
    const permissions = await typeormAdapter.getAllPermissions();
    const roles = await typeormAdapter.getAllRoles();

    let permissionsMigrated = 0;
    let rolesMigrated = 0;

    // Migrate permissions
    for (const permission of permissions) {
      try {
        await prismaAdapter.createPermission(
          permission.name,
          permission.guardName,
          permission.teamId
        );
        permissionsMigrated++;
      } catch (error) {
        console.error(
          `Failed to migrate permission ${permission.name}:`,
          error
        );
      }
    }

    // Migrate roles
    for (const role of roles) {
      try {
        await prismaAdapter.createRole(role.name, role.guardName, role.teamId);
        rolesMigrated++;
      } catch (error) {
        console.error(`Failed to migrate role ${role.name}:`, error);
      }
    }

    return { permissionsMigrated, rolesMigrated };
  }

  /**
   * Compare data between TypeORM and Prisma
   */
  async compareDataBetweenORMs(): Promise<{
    typeormCount: { permissions: number; roles: number };
    prismaCount: { permissions: number; roles: number };
    differences: string[];
  }> {
    const typeormAdapter = this.adapterFactory.switchToAdapter('typeorm');
    const prismaAdapter = this.adapterFactory.switchToAdapter('prisma');

    const [typeormPermissions, typeormRoles, prismaPermissions, prismaRoles] =
      await Promise.all([
        typeormAdapter.getAllPermissions(),
        typeormAdapter.getAllRoles(),
        prismaAdapter.getAllPermissions(),
        prismaAdapter.getAllRoles(),
      ]);

    const differences: string[] = [];

    if (typeormPermissions.length !== prismaPermissions.length) {
      differences.push(
        `Permission count mismatch: TypeORM(${typeormPermissions.length}) vs Prisma(${prismaPermissions.length})`
      );
    }

    if (typeormRoles.length !== prismaRoles.length) {
      differences.push(
        `Role count mismatch: TypeORM(${typeormRoles.length}) vs Prisma(${prismaRoles.length})`
      );
    }

    return {
      typeormCount: {
        permissions: typeormPermissions.length,
        roles: typeormRoles.length,
      },
      prismaCount: {
        permissions: prismaPermissions.length,
        roles: prismaRoles.length,
      },
      differences,
    };
  }

  /**
   * Test performance between ORMs
   */
  async performanceTest(operations: number = 100): Promise<{
    typeormTime: number;
    prismaTime: number;
    winner: 'typeorm' | 'prisma' | 'tie';
  }> {
    const typeormAdapter = this.adapterFactory.switchToAdapter('typeorm');
    const prismaAdapter = this.adapterFactory.switchToAdapter('prisma');

    // Test TypeORM performance
    const typeormStart = Date.now();
    for (let i = 0; i < operations; i++) {
      await typeormAdapter.createPermission(
        `test-permission-typeorm-${i}`,
        'web',
        1
      );
    }
    const typeormTime = Date.now() - typeormStart;

    // Test Prisma performance
    const prismaStart = Date.now();
    for (let i = 0; i < operations; i++) {
      await prismaAdapter.createPermission(
        `test-permission-prisma-${i}`,
        'web',
        1
      );
    }
    const prismaTime = Date.now() - prismaStart;

    let winner: 'typeorm' | 'prisma' | 'tie';
    if (typeormTime < prismaTime) {
      winner = 'typeorm';
    } else if (prismaTime < typeormTime) {
      winner = 'prisma';
    } else {
      winner = 'tie';
    }

    return { typeormTime, prismaTime, winner };
  }

  /**
   * Sync data between TypeORM and Prisma
   */
  async syncBetweenORMs(
    source: 'typeorm' | 'prisma',
    target: 'typeorm' | 'prisma'
  ): Promise<void> {
    if (source === target) {
      throw new Error('Source and target cannot be the same');
    }

    const sourceAdapter = this.adapterFactory.switchToAdapter(source);
    const targetAdapter = this.adapterFactory.switchToAdapter(target);

    // Get all data from source
    const [permissions, roles] = await Promise.all([
      sourceAdapter.getAllPermissions(),
      sourceAdapter.getAllRoles(),
    ]);

    // Clear target data (optional, based on your requirements)
    // await targetAdapter.clearAllData();

    // Sync permissions
    for (const permission of permissions) {
      const existing = await targetAdapter.findPermission(
        permission.name,
        permission.guardName,
        permission.teamId
      );

      if (!existing) {
        await targetAdapter.createPermission(
          permission.name,
          permission.guardName,
          permission.teamId
        );
      }
    }

    // Sync roles
    for (const role of roles) {
      const existing = await targetAdapter.findRole(
        role.name,
        role.guardName,
        role.teamId
      );

      if (!existing) {
        await targetAdapter.createRole(role.name, role.guardName, role.teamId);
      }
    }
  }
}
