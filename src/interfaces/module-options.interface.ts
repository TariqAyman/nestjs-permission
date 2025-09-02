export interface PermissionModuleOptions {
  /**
   * Database type to use
   * @default 'typeorm'
   */
  databaseType?: 'typeorm' | 'prisma' | 'both';

  /**
   * Enable wildcard permission support
   * @default false
   */
  enableWildcards?: boolean;

  /**
   * Enable teams/multi-tenancy support
   * @default false
   */
  enableTeams?: boolean;

  /**
   * Enable caching for permissions
   * @default true
   */
  enableCache?: boolean;

  /**
   * Cache TTL in seconds
   * @default 3600 (1 hour)
   */
  cacheTtl?: number;

  /**
   * Default guard name
   * @default 'default'
   */
  defaultGuard?: string;

  /**
   * Table names configuration
   */
  tableNames?: {
    permissions?: string;
    roles?: string;
    modelHasPermissions?: string;
    modelHasRoles?: string;
    roleHasPermissions?: string;
    teams?: string;
  };

  /**
   * Column names configuration
   */
  columnNames?: {
    modelMorphKey?: string;
    teamForeignKey?: string;
    rolePivotKey?: string;
    permissionPivotKey?: string;
  };

  /**
   * Wildcard configuration
   */
  wildcardConfig?: {
    wildcardToken?: string;
    partDelimiter?: string;
    subpartDelimiter?: string;
  };

  /**
   * Whether to display permission names in exception messages
   * @default false
   */
  displayPermissionInException?: boolean;

  /**
   * Whether to display role names in exception messages
   * @default false
   */
  displayRoleInException?: boolean;
}

export interface PermissionModuleAsyncOptions {
  useFactory?: (
    ...args: any[]
  ) => Promise<PermissionModuleOptions> | PermissionModuleOptions;
  inject?: any[];
}

export interface WildcardOptions {
  wildcardToken: string;
  partDelimiter: string;
  subpartDelimiter: string;
}
