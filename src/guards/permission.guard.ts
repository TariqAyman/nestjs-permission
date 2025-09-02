import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PermissionService } from '../services/permission.service';
import {
  PERMISSIONS_KEY,
  ROLES_KEY,
  ROLE_OR_PERMISSION_KEY,
  GUARD_NAME_KEY,
} from '../decorators/permission.decorators';
import {
  PermissionDeniedException,
  RoleDeniedException,
  UserNotLoggedInException,
  MissingPermissionTraitException,
} from '../exceptions/permission.exceptions';
import { PermissionModuleOptions } from '../interfaces/module-options.interface';
import { PERMISSION_MODULE_OPTIONS } from '../constants/permission.constants';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly permissionService: PermissionService,
    private readonly options: PermissionModuleOptions,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new UserNotLoggedInException();
    }

    // Get metadata from both method and class level
    const requiredPermissions = this.getMetadata<string[]>(
      PERMISSIONS_KEY,
      context,
    );
    const requiredRoles = this.getMetadata<string[]>(ROLES_KEY, context);
    const requiredRoleOrPermission = this.getMetadata<string[]>(
      ROLE_OR_PERMISSION_KEY,
      context,
    );
    const guardName = this.getMetadata<string>(GUARD_NAME_KEY, context) || 
      this.options.defaultGuard || 'default';

    // If no permissions or roles required, allow access
    if (!requiredPermissions && !requiredRoles && !requiredRoleOrPermission) {
      return true;
    }

    const modelType = user.constructor.name;
    const modelId = user.id;
    const teamId = this.options.enableTeams ? user.teamId : undefined;

    try {
      // Check role or permission (either one is sufficient)
      if (requiredRoleOrPermission) {
        const hasRoleOrPermission = await this.checkRoleOrPermission(
          modelType,
          modelId,
          requiredRoleOrPermission,
          guardName,
          teamId,
        );
        if (!hasRoleOrPermission) {
          throw new PermissionDeniedException(
            requiredRoleOrPermission,
            this.options.displayPermissionInException,
          );
        }
      }

      // Check permissions (all required)
      if (requiredPermissions) {
        const hasAllPermissions = await this.checkAllPermissions(
          modelType,
          modelId,
          requiredPermissions,
          guardName,
          teamId,
        );
        if (!hasAllPermissions) {
          throw new PermissionDeniedException(
            requiredPermissions,
            this.options.displayPermissionInException,
          );
        }
      }

      // Check roles (all required)
      if (requiredRoles) {
        const hasAllRoles = await this.checkAllRoles(
          modelType,
          modelId,
          requiredRoles,
          guardName,
          teamId,
        );
        if (!hasAllRoles) {
          throw new RoleDeniedException(
            requiredRoles,
            this.options.displayRoleInException,
          );
        }
      }

      return true;
    } catch (error) {
      if (error instanceof PermissionDeniedException || 
          error instanceof RoleDeniedException) {
        throw error;
      }
      // Re-throw unexpected errors
      throw error;
    }
  }

  private getMetadata<T>(key: string, context: ExecutionContext): T | undefined {
    return (
      this.reflector.getAllAndOverride<T>(key, [
        context.getHandler(),
        context.getClass(),
      ]) || undefined
    );
  }

  private async checkAllPermissions(
    modelType: string,
    modelId: number,
    permissions: string[],
    guardName: string,
    teamId?: number,
  ): Promise<boolean> {
    for (const permission of permissions) {
      const hasPermission = await this.permissionService.userHasPermission(
        modelType,
        modelId,
        permission,
        guardName,
        teamId,
      );
      if (!hasPermission) {
        return false;
      }
    }
    return true;
  }

  private async checkAllRoles(
    modelType: string,
    modelId: number,
    roles: string[],
    guardName: string,
    teamId?: number,
  ): Promise<boolean> {
    const userRoles = await this.permissionService.getUserRoles(
      modelType,
      modelId,
      guardName,
      teamId,
    );
    const userRoleNames = userRoles.map(role => role.name);

    return roles.every(role => userRoleNames.includes(role));
  }

  private async checkRoleOrPermission(
    modelType: string,
    modelId: number,
    rolesOrPermissions: string[],
    guardName: string,
    teamId?: number,
  ): Promise<boolean> {
    // Check if user has any of the specified roles
    const userRoles = await this.permissionService.getUserRoles(
      modelType,
      modelId,
      guardName,
      teamId,
    );
    const userRoleNames = userRoles.map(role => role.name);

    for (const roleOrPermission of rolesOrPermissions) {
      // Check if it's a role
      if (userRoleNames.includes(roleOrPermission)) {
        return true;
      }

      // Check if it's a permission
      const hasPermission = await this.permissionService.userHasPermission(
        modelType,
        modelId,
        roleOrPermission,
        guardName,
        teamId,
      );
      if (hasPermission) {
        return true;
      }
    }

    return false;
  }
}
