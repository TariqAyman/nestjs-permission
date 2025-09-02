import { Controller, Post, Get, Body, Param, Query } from '@nestjs/common';
import { PermissionService } from '../services/permission.service';
import { AdapterFactory } from '../adapters/adapter.factory';
import { RequirePermissions } from '../decorators/permission.decorators';

interface CreatePermissionDto {
  name: string;
  guardName: string;
  teamId?: number;
}

interface MigrationResultDto {
  permissionsMigrated: number;
  rolesMigrated: number;
  timeTaken: number;
}

@Controller('permissions')
export class PermissionManagementController {
  constructor(
    private readonly permissionService: PermissionService,
    private readonly adapterFactory: AdapterFactory
  ) {}

  /**
   * Create permission using default adapter
   */
  @Post()
  @RequirePermissions('permission:create')
  async createPermission(@Body() dto: CreatePermissionDto) {
    return this.permissionService.createPermission(
      dto.name,
      dto.guardName,
      dto.teamId
    );
  }

  /**
   * Create permission using specific ORM adapter
   */
  @Post('with-orm/:ormType')
  @RequirePermissions('permission:create')
  async createPermissionWithORM(
    @Param('ormType') ormType: 'typeorm' | 'prisma',
    @Body() dto: CreatePermissionDto
  ) {
    const adapter = this.adapterFactory.switchToAdapter(ormType);
    return adapter.createPermission(dto.name, dto.guardName, dto.teamId);
  }

  /**
   * Get all permissions from specific ORM
   */
  @Get('from/:ormType')
  @RequirePermissions('permission:read')
  async getPermissionsFromORM(
    @Param('ormType') ormType: 'typeorm' | 'prisma',
    @Query('guardName') guardName?: string,
    @Query('teamId') teamId?: number
  ) {
    const adapter = this.adapterFactory.switchToAdapter(ormType);
    return adapter.getAllPermissions(guardName, teamId);
  }

  /**
   * Compare data between TypeORM and Prisma
   */
  @Get('compare')
  @RequirePermissions('permission:read')
  async compareDataBetweenORMs() {
    const typeormAdapter = this.adapterFactory.switchToAdapter('typeorm');
    const prismaAdapter = this.adapterFactory.switchToAdapter('prisma');

    const [typeormPermissions, prismaPermissions] = await Promise.all([
      typeormAdapter.getAllPermissions(),
      prismaAdapter.getAllPermissions(),
    ]);

    return {
      typeorm: {
        count: typeormPermissions.length,
        permissions: typeormPermissions,
      },
      prisma: {
        count: prismaPermissions.length,
        permissions: prismaPermissions,
      },
      differences: {
        countDifference: typeormPermissions.length - prismaPermissions.length,
        missingInPrisma: typeormPermissions.filter(
          (tp) =>
            !prismaPermissions.find(
              (pp) => pp.name === tp.name && pp.guardName === tp.guardName
            )
        ),
        missingInTypeORM: prismaPermissions.filter(
          (pp) =>
            !typeormPermissions.find(
              (tp) => tp.name === pp.name && tp.guardName === pp.guardName
            )
        ),
      },
    };
  }

  /**
   * Migrate data from one ORM to another
   */
  @Post('migrate/:from/:to')
  @RequirePermissions('permission:migrate')
  async migrateData(
    @Param('from') from: 'typeorm' | 'prisma',
    @Param('to') to: 'typeorm' | 'prisma'
  ): Promise<MigrationResultDto> {
    if (from === to) {
      throw new Error('Source and target ORMs cannot be the same');
    }

    const startTime = Date.now();
    const sourceAdapter = this.adapterFactory.switchToAdapter(from);
    const targetAdapter = this.adapterFactory.switchToAdapter(to);

    // Get all data from source
    const [permissions, roles] = await Promise.all([
      sourceAdapter.getAllPermissions(),
      sourceAdapter.getAllRoles(),
    ]);

    let permissionsMigrated = 0;
    let rolesMigrated = 0;

    // Migrate permissions
    for (const permission of permissions) {
      try {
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
          permissionsMigrated++;
        }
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
        const existing = await targetAdapter.findRole(
          role.name,
          role.guardName,
          role.teamId
        );

        if (!existing) {
          await targetAdapter.createRole(
            role.name,
            role.guardName,
            role.teamId
          );
          rolesMigrated++;
        }
      } catch (error) {
        console.error(`Failed to migrate role ${role.name}:`, error);
      }
    }

    const timeTaken = Date.now() - startTime;

    return {
      permissionsMigrated,
      rolesMigrated,
      timeTaken,
    };
  }

  /**
   * Performance test between ORMs
   */
  @Post('performance-test')
  @RequirePermissions('permission:test')
  async performanceTest(@Query('operations') operations: string = '100') {
    const operationCount = parseInt(operations, 10);
    const typeormAdapter = this.adapterFactory.switchToAdapter('typeorm');
    const prismaAdapter = this.adapterFactory.switchToAdapter('prisma');

    // Test TypeORM performance
    const typeormStart = Date.now();
    const typeormPromises = [];
    for (let i = 0; i < operationCount; i++) {
      typeormPromises.push(
        typeormAdapter.createPermission(
          `perf-test-typeorm-${i}-${Date.now()}`,
          'web'
        )
      );
    }
    await Promise.all(typeormPromises);
    const typeormTime = Date.now() - typeormStart;

    // Test Prisma performance
    const prismaStart = Date.now();
    const prismaPromises = [];
    for (let i = 0; i < operationCount; i++) {
      prismaPromises.push(
        prismaAdapter.createPermission(
          `perf-test-prisma-${i}-${Date.now()}`,
          'web'
        )
      );
    }
    await Promise.all(prismaPromises);
    const prismaTime = Date.now() - prismaStart;

    // Determine winner
    let winner: 'typeorm' | 'prisma' | 'tie';
    if (typeormTime < prismaTime) {
      winner = 'typeorm';
    } else if (prismaTime < typeormTime) {
      winner = 'prisma';
    } else {
      winner = 'tie';
    }

    return {
      operations: operationCount,
      results: {
        typeorm: {
          timeMs: typeormTime,
          operationsPerSecond: Math.round(
            (operationCount / typeormTime) * 1000
          ),
        },
        prisma: {
          timeMs: prismaTime,
          operationsPerSecond: Math.round((operationCount / prismaTime) * 1000),
        },
      },
      winner,
      improvement:
        winner !== 'tie'
          ? `${winner} is ${Math.round((Math.abs(typeormTime - prismaTime) / Math.min(typeormTime, prismaTime)) * 100)}% faster`
          : 'Performance is equivalent',
    };
  }

  /**
   * Health check for both ORMs
   */
  @Get('health')
  async healthCheck() {
    const typeormAdapter = this.adapterFactory.switchToAdapter('typeorm');
    const prismaAdapter = this.adapterFactory.switchToAdapter('prisma');

    const results = {
      typeorm: { status: 'unknown', error: null },
      prisma: { status: 'unknown', error: null },
    };

    // Test TypeORM
    try {
      await typeormAdapter.getAllPermissions();
      results.typeorm.status = 'healthy';
    } catch (error) {
      results.typeorm.status = 'unhealthy';
      results.typeorm.error = error.message;
    }

    // Test Prisma
    try {
      await prismaAdapter.getAllPermissions();
      results.prisma.status = 'healthy';
    } catch (error) {
      results.prisma.status = 'unhealthy';
      results.prisma.error = error.message;
    }

    return {
      timestamp: new Date().toISOString(),
      adapters: results,
      overall:
        results.typeorm.status === 'healthy' ||
        results.prisma.status === 'healthy'
          ? 'healthy'
          : 'unhealthy',
    };
  }
}
