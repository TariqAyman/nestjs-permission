import { Injectable } from '@nestjs/common';
import { PermissionService } from '../src';

@Injectable()
export class PermissionSeeder {
  constructor(private readonly permissionService: PermissionService) {}

  async seed() {
    // Create basic permissions
    const permissions = [
      'view-articles',
      'create-articles', 
      'edit-articles',
      'delete-articles',
      'publish-articles',
      'view-users',
      'create-users',
      'edit-users',
      'delete-users',
      'access-admin',
      'access-editor',
      'view-analytics',
    ];

    for (const permission of permissions) {
      await this.permissionService.createPermission(permission);
    }

    // Create wildcard permissions
    const wildcardPermissions = [
      'posts.*',           // All post actions
      'users.view,edit',   // Specific user actions
      '*.view',           // View any resource
      'admin.*',          // All admin actions
    ];

    for (const permission of wildcardPermissions) {
      await this.permissionService.createPermission(permission);
    }

    // Create roles
    const roles = ['admin', 'editor', 'author', 'viewer'];
    
    for (const role of roles) {
      await this.permissionService.createRole(role);
    }

    console.log('Permissions and roles seeded successfully!');
  }

  async assignUserPermissions(userId: number, userType: 'admin' | 'editor' | 'author' | 'viewer') {
    const modelType = 'User';

    switch (userType) {
      case 'admin':
        // Admin gets admin role with all permissions
        await this.permissionService.assignRoleToUser(modelType, userId, 'admin');
        await this.permissionService.givePermissionToUser(modelType, userId, 'admin.*');
        break;

      case 'editor':
        // Editor gets editor role and content management permissions
        await this.permissionService.assignRoleToUser(modelType, userId, 'editor');
        await this.permissionService.givePermissionToUser(modelType, userId, 'access-editor');
        await this.permissionService.givePermissionToUser(modelType, userId, 'posts.*');
        await this.permissionService.givePermissionToUser(modelType, userId, 'users.view,edit');
        break;

      case 'author':
        // Author can create and edit their own content
        await this.permissionService.assignRoleToUser(modelType, userId, 'author');
        await this.permissionService.givePermissionToUser(modelType, userId, 'create-articles');
        await this.permissionService.givePermissionToUser(modelType, userId, 'edit-articles');
        await this.permissionService.givePermissionToUser(modelType, userId, 'view-articles');
        break;

      case 'viewer':
        // Viewer can only view content
        await this.permissionService.assignRoleToUser(modelType, userId, 'viewer');
        await this.permissionService.givePermissionToUser(modelType, userId, '*.view');
        break;
    }
  }

  async checkUserPermissions(userId: number) {
    const modelType = 'User';

    // Check specific permissions
    const canViewArticles = await this.permissionService.userHasPermission(
      modelType, 
      userId, 
      'view-articles'
    );
    
    const canEditUsers = await this.permissionService.userHasPermission(
      modelType, 
      userId, 
      'edit-users'
    );

    // Check wildcard permissions
    const canDoAnythingWithPosts = await this.permissionService.userHasPermission(
      modelType, 
      userId, 
      'posts.create'
    );

    const canViewAnything = await this.permissionService.userHasPermission(
      modelType, 
      userId, 
      'analytics.view'
    );

    console.log('User Permission Check Results:', {
      canViewArticles,
      canEditUsers,
      canDoAnythingWithPosts,
      canViewAnything,
    });

    return {
      canViewArticles,
      canEditUsers,
      canDoAnythingWithPosts,
      canViewAnything,
    };
  }
}
