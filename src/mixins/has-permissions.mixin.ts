import { PermissionService } from '../services/permission.service';
import { IPermission, IRole, IUserWithPermissions } from '../interfaces/permission.interface';

/**
 * Mixin to add permission methods to any user entity
 * @param Base The base class to extend
 */
export function HasPermissions<T extends new (...args: any[]) => { id: number }>(
  Base: T,
  permissionService: PermissionService,
  defaultGuard = 'default',
) {
  return class extends Base {
    permissions?: IPermission[];
    roles?: IRole[];
    teamId?: number;

    /**
     * Check if user has specific permission
     */
    async hasPermissionTo(
      permission: string | IPermission,
      guardName: string = defaultGuard,
    ): Promise<boolean> {
      const permissionName = typeof permission === 'string' ? permission : permission.name;
      return permissionService.userHasPermission(
        this.constructor.name,
        this.id,
        permissionName,
        guardName,
        this.teamId,
      );
    }

    /**
     * Check if user has any of the given permissions
     */
    async hasAnyPermission(
      permissions: (string | IPermission)[],
      guardName: string = defaultGuard,
    ): Promise<boolean> {
      for (const permission of permissions) {
        if (await this.hasPermissionTo(permission, guardName)) {
          return true;
        }
      }
      return false;
    }

    /**
     * Check if user has all of the given permissions
     */
    async hasAllPermissions(
      permissions: (string | IPermission)[],
      guardName: string = defaultGuard,
    ): Promise<boolean> {
      for (const permission of permissions) {
        if (!(await this.hasPermissionTo(permission, guardName))) {
          return false;
        }
      }
      return true;
    }

    /**
     * Give permission to user
     */
    async givePermissionTo(
      permission: string | IPermission,
      guardName: string = defaultGuard,
    ): Promise<void> {
      const permissionName = typeof permission === 'string' ? permission : permission.name;
      await permissionService.givePermissionToUser(
        this.constructor.name,
        this.id,
        permissionName,
        guardName,
        this.teamId,
      );
    }

    /**
     * Revoke permission from user
     */
    async revokePermissionTo(
      permission: string | IPermission,
      guardName: string = defaultGuard,
    ): Promise<void> {
      const permissionName = typeof permission === 'string' ? permission : permission.name;
      await permissionService.revokePermissionFromUser(
        this.constructor.name,
        this.id,
        permissionName,
        guardName,
        this.teamId,
      );
    }

    /**
     * Sync permissions for user (removes all existing, adds new ones)
     */
    async syncPermissions(
      permissions: (string | IPermission)[],
      guardName: string = defaultGuard,
    ): Promise<void> {
      // Get current permissions
      const currentPermissions = await permissionService.getUserPermissions(
        this.constructor.name,
        this.id,
        guardName,
        this.teamId,
      );

      // Remove all current permissions
      for (const permission of currentPermissions) {
        await this.revokePermissionTo(permission.name, guardName);
      }

      // Add new permissions
      for (const permission of permissions) {
        await this.givePermissionTo(permission, guardName);
      }
    }

    /**
     * Check if user has specific role
     */
    async hasRole(
      role: string | IRole,
      guardName: string = defaultGuard,
    ): Promise<boolean> {
      const roleName = typeof role === 'string' ? role : role.name;
      const userRoles = await permissionService.getUserRoles(
        this.constructor.name,
        this.id,
        guardName,
        this.teamId,
      );
      return userRoles.some(r => r.name === roleName);
    }

    /**
     * Check if user has any of the given roles
     */
    async hasAnyRole(
      roles: (string | IRole)[],
      guardName: string = defaultGuard,
    ): Promise<boolean> {
      for (const role of roles) {
        if (await this.hasRole(role, guardName)) {
          return true;
        }
      }
      return false;
    }

    /**
     * Check if user has all of the given roles
     */
    async hasAllRoles(
      roles: (string | IRole)[],
      guardName: string = defaultGuard,
    ): Promise<boolean> {
      for (const role of roles) {
        if (!(await this.hasRole(role, guardName))) {
          return false;
        }
      }
      return true;
    }

    /**
     * Assign role to user
     */
    async assignRole(
      role: string | IRole,
      guardName: string = defaultGuard,
    ): Promise<void> {
      const roleName = typeof role === 'string' ? role : role.name;
      await permissionService.assignRoleToUser(
        this.constructor.name,
        this.id,
        roleName,
        guardName,
        this.teamId,
      );
    }

    /**
     * Remove role from user
     */
    async removeRole(
      role: string | IRole,
      guardName: string = defaultGuard,
    ): Promise<void> {
      const roleName = typeof role === 'string' ? role : role.name;
      await permissionService.removeRoleFromUser(
        this.constructor.name,
        this.id,
        roleName,
        guardName,
        this.teamId,
      );
    }

    /**
     * Sync roles for user (removes all existing, adds new ones)
     */
    async syncRoles(
      roles: (string | IRole)[],
      guardName: string = defaultGuard,
    ): Promise<void> {
      // Get current roles
      const currentRoles = await permissionService.getUserRoles(
        this.constructor.name,
        this.id,
        guardName,
        this.teamId,
      );

      // Remove all current roles
      for (const role of currentRoles) {
        await this.removeRole(role.name, guardName);
      }

      // Add new roles
      for (const role of roles) {
        await this.assignRole(role, guardName);
      }
    }

    /**
     * Get all permissions (direct + via roles)
     */
    async getAllPermissions(guardName: string = defaultGuard): Promise<IPermission[]> {
      const directPermissions = await this.getDirectPermissions(guardName);
      const rolePermissions = await this.getPermissionsViaRoles(guardName);
      
      // Combine and deduplicate
      const allPermissions = [...directPermissions, ...rolePermissions];
      const uniquePermissions = allPermissions.filter(
        (permission, index, self) =>
          index === self.findIndex(p => p.id === permission.id),
      );
      
      return uniquePermissions;
    }

    /**
     * Get direct permissions (not via roles)
     */
    async getDirectPermissions(guardName: string = defaultGuard): Promise<IPermission[]> {
      return permissionService.getUserPermissions(
        this.constructor.name,
        this.id,
        guardName,
        this.teamId,
      );
    }

    /**
     * Get permissions via roles
     */
    async getPermissionsViaRoles(guardName: string = defaultGuard): Promise<IPermission[]> {
      const roles = await permissionService.getUserRoles(
        this.constructor.name,
        this.id,
        guardName,
        this.teamId,
      );
      
      return roles.flatMap(role => role.permissions || []);
    }

    /**
     * Get role names
     */
    async getRoleNames(guardName: string = defaultGuard): Promise<string[]> {
      const roles = await permissionService.getUserRoles(
        this.constructor.name,
        this.id,
        guardName,
        this.teamId,
      );
      return roles.map(role => role.name);
    }

    /**
     * Get permission names
     */
    async getPermissionNames(guardName: string = defaultGuard): Promise<string[]> {
      const permissions = await this.getAllPermissions(guardName);
      return permissions.map(permission => permission.name);
    }
  };
}
