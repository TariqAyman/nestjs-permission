import { HttpException, HttpStatus } from '@nestjs/common';

export class PermissionDeniedException extends HttpException {
  constructor(
    requiredPermissions: string[],
    displayPermissionInException = false,
  ) {
    const message = displayPermissionInException
      ? `Access denied. Required permissions: ${requiredPermissions.join(', ')}`
      : 'Access denied. Insufficient permissions.';
    
    super(message, HttpStatus.FORBIDDEN);
  }
}

export class RoleDeniedException extends HttpException {
  constructor(
    requiredRoles: string[],
    displayRoleInException = false,
  ) {
    const message = displayRoleInException
      ? `Access denied. Required roles: ${requiredRoles.join(', ')}`
      : 'Access denied. Insufficient roles.';
    
    super(message, HttpStatus.FORBIDDEN);
  }
}

export class PermissionNotFoundException extends HttpException {
  constructor(permissionName: string, guardName?: string) {
    const message = guardName
      ? `Permission '${permissionName}' not found for guard '${guardName}'`
      : `Permission '${permissionName}' not found`;
    
    super(message, HttpStatus.NOT_FOUND);
  }
}

export class RoleNotFoundException extends HttpException {
  constructor(roleName: string, guardName?: string) {
    const message = guardName
      ? `Role '${roleName}' not found for guard '${guardName}'`
      : `Role '${roleName}' not found`;
    
    super(message, HttpStatus.NOT_FOUND);
  }
}

export class GuardMismatchException extends HttpException {
  constructor(expected: string, actual: string) {
    super(
      `Guard mismatch. Expected '${expected}', got '${actual}'`,
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class UserNotLoggedInException extends HttpException {
  constructor() {
    super('User not logged in', HttpStatus.UNAUTHORIZED);
  }
}

export class MissingPermissionTraitException extends HttpException {
  constructor(modelName: string) {
    super(
      `Model '${modelName}' does not implement permission methods. Make sure to use HasPermissions mixin.`,
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}
