export interface IPermission {
  id: number;
  name: string;
  guardName: string;
  createdAt: Date;
  updatedAt: Date;
  teamId?: number;
}

export interface IRole {
  id: number;
  name: string;
  guardName: string;
  createdAt: Date;
  updatedAt: Date;
  teamId?: number;
  permissions?: IPermission[];
}

export interface IUserWithPermissions {
  id: number;
  permissions?: IPermission[];
  roles?: IRole[];
  teamId?: number;
  
  // Permission methods
  hasPermissionTo(permission: string | IPermission, guardName?: string): boolean;
  hasAnyPermission(permissions: (string | IPermission)[], guardName?: string): boolean;
  hasAllPermissions(permissions: (string | IPermission)[], guardName?: string): boolean;
  givePermissionTo(permission: string | IPermission, guardName?: string): Promise<void>;
  revokePermissionTo(permission: string | IPermission, guardName?: string): Promise<void>;
  syncPermissions(permissions: (string | IPermission)[], guardName?: string): Promise<void>;
  
  // Role methods
  hasRole(role: string | IRole, guardName?: string): boolean;
  hasAnyRole(roles: (string | IRole)[], guardName?: string): boolean;
  hasAllRoles(roles: (string | IRole)[], guardName?: string): boolean;
  assignRole(role: string | IRole, guardName?: string): Promise<void>;
  removeRole(role: string | IRole, guardName?: string): Promise<void>;
  syncRoles(roles: (string | IRole)[], guardName?: string): Promise<void>;
  
  // Utility methods
  getAllPermissions(guardName?: string): IPermission[];
  getDirectPermissions(guardName?: string): IPermission[];
  getPermissionsViaRoles(guardName?: string): IPermission[];
  getRoleNames(guardName?: string): string[];
  getPermissionNames(guardName?: string): string[];
}

export interface ITeam {
  id: number;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}
