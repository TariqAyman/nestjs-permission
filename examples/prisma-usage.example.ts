import { Module } from '@nestjs/common';
import { EnhancedPermissionModule } from '../src/modules/enhanced-permission.module';

/**
 * Example of how to use the Enhanced Permission Module with Prisma
 */
@Module({
  imports: [
    EnhancedPermissionModule.forRoot({
      databaseType: 'prisma',
      enableTeams: true,
      enableCache: true,
      enableWildcards: true,
    }),
  ],
})
export class PrismaExampleModule {}

/**
 * Example service showing how to use permissions with Prisma
 */
import { Injectable } from '@nestjs/common';
import { PermissionService } from '../src/services/permission.service';
import { AdapterFactory } from '../src/adapters/adapter.factory';

@Injectable()
export class PrismaPermissionExampleService {
  constructor(
    private readonly permissionService: PermissionService,
    private readonly adapterFactory: AdapterFactory
  ) {}

  async demonstratePrismaUsage() {
    console.log('=== Prisma Permission Example ===');

    // 1. Create permissions using the default service
    const permission1 = await this.permissionService.createPermission(
      'user:read',
      'web'
    );
    const permission2 = await this.permissionService.createPermission(
      'user:write',
      'web'
    );

    console.log('Created permissions:', { permission1, permission2 });

    // 2. Create a role
    const role = await this.permissionService.createRole('editor', 'web');
    console.log('Created role:', role);

    // 3. Assign permissions to role
    await this.permissionService.assignPermissionToRole(
      role.id,
      permission1.id
    );
    await this.permissionService.assignPermissionToRole(
      role.id,
      permission2.id
    );

    console.log('Assigned permissions to role');

    // 4. Get role with permissions
    const roleWithPermissions = await this.permissionService.findRoleById(
      role.id
    );
    console.log('Role with permissions:', roleWithPermissions);

    // 5. Use Prisma adapter directly
    const prismaAdapter = this.adapterFactory.switchToAdapter('prisma');
    const allPermissions = await prismaAdapter.getAllPermissions();
    console.log('All permissions via Prisma adapter:', allPermissions);

    // 6. Assign role to a user
    const userId = 1;
    await this.permissionService.assignRoleToUser('User', userId, role.id);
    console.log(`Assigned role ${role.name} to user ${userId}`);

    // 7. Check user permissions
    const userPermissions = await prismaAdapter.getUserPermissions(
      'User',
      userId
    );
    console.log('User permissions:', userPermissions);

    return {
      permissionsCreated: [permission1, permission2],
      roleCreated: role,
      userPermissions,
      message: 'Prisma example completed successfully!',
    };
  }

  async demonstrateORMSwitching() {
    console.log('=== ORM Switching Example ===');

    // Get current adapter (should be Prisma based on module config)
    const currentAdapter = this.adapterFactory.getAdapter();
    console.log('Current adapter type: Prisma');

    // Create permission with current adapter
    const permission = await currentAdapter.createPermission(
      'switch:test',
      'web'
    );
    console.log('Created permission with current adapter:', permission);

    // If TypeORM is also available, you could switch
    try {
      const typeormAdapter = this.adapterFactory.switchToAdapter('typeorm');
      const typeormPermissions = await typeormAdapter.getAllPermissions();
      console.log('TypeORM permissions count:', typeormPermissions.length);
    } catch (error) {
      console.log('TypeORM adapter not available:', error.message);
    }

    return {
      currentAdapterType: 'prisma',
      permissionCreated: permission,
      message: 'ORM switching example completed!',
    };
  }
}

/**
 * Example controller demonstrating Prisma usage
 */
import { Controller, Get, Post, Body } from '@nestjs/common';
import { RequirePermissions } from '../src/decorators/permission.decorators';

@Controller('prisma-example')
export class PrismaExampleController {
  constructor(
    private readonly exampleService: PrismaPermissionExampleService
  ) {}

  @Get('demo')
  async runDemo() {
    return this.exampleService.demonstratePrismaUsage();
  }

  @Get('orm-switching')
  async runORMSwitching() {
    return this.exampleService.demonstrateORMSwitching();
  }

  @Post('protected')
  @RequirePermissions('user:write')
  async protectedEndpoint(@Body() data: any) {
    return {
      message: 'This endpoint requires user:write permission',
      data,
      timestamp: new Date().toISOString(),
    };
  }
}

/**
 * Complete example module with controller and service
 */
@Module({
  imports: [
    EnhancedPermissionModule.forRoot({
      databaseType: 'prisma',
      enableTeams: true,
      enableCache: true,
    }),
  ],
  controllers: [PrismaExampleController],
  providers: [PrismaPermissionExampleService],
})
export class CompletePrismaExampleModule {}

export {
  PrismaExampleModule,
  PrismaPermissionExampleService,
  PrismaExampleController,
  CompletePrismaExampleModule,
};
