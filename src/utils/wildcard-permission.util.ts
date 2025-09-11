import { WildcardOptions } from '../interfaces/module-options.interface';

export class WildcardPermission {
  private static readonly DEFAULT_OPTIONS: WildcardOptions = {
    wildcardToken: '*',
    partDelimiter: '.',
    subpartDelimiter: ',',
  };

  constructor(
    private readonly options: WildcardOptions = WildcardPermission.DEFAULT_OPTIONS
  ) {}

  /**
   * Check if a user permission implies (grants access to) a required permission
   * @param userPermission - The permission the user has
   * @param requiredPermission - The permission being checked
   * @returns true if the user permission grants access to the required permission
   */
  implies(userPermission: string, requiredPermission: string): boolean {
    if (userPermission === requiredPermission) {
      return true;
    }

    const userParts = this.parsePermission(userPermission);
    const requiredParts = this.parsePermission(requiredPermission);

    return this.checkImplication(userParts, requiredParts);
  }

  /**
   * Parse a permission string into parts and subparts
   */
  private parsePermission(permission: string): string[][] {
    return permission
      .split(this.options.partDelimiter)
      .map((part) => part.split(this.options.subpartDelimiter));
  }

  /**
   * Check if user permission parts imply required permission parts
   */
  private checkImplication(
    userParts: string[][],
    requiredParts: string[][]
  ): boolean {
    // User must have at least as many parts as required, or have a wildcard
    for (let i = 0; i < requiredParts.length; i++) {
      if (i >= userParts.length) {
        return false;
      }

      const userPart = userParts[i];
      const requiredPart = requiredParts[i];

      if (
        !userPart ||
        !requiredPart ||
        !this.partImplies(userPart, requiredPart)
      ) {
        return false;
      }
    }

    // If user has more parts than required, they must all be wildcards
    for (let i = requiredParts.length; i < userParts.length; i++) {
      const userPart = userParts[i];
      if (!userPart || !userPart.includes(this.options.wildcardToken)) {
        return false;
      }
    }

    return true;
  }

  /**
   * Check if a user permission part implies a required permission part
   */
  private partImplies(
    userSubparts: string[],
    requiredSubparts: string[]
  ): boolean {
    // If user has wildcard, it implies everything
    if (userSubparts.includes(this.options.wildcardToken)) {
      return true;
    }

    // Check if all required subparts are present in user subparts
    return requiredSubparts.every((requiredSubpart) =>
      userSubparts.includes(requiredSubpart)
    );
  }

  /**
   * Check if multiple user permissions imply a required permission
   */
  static userHasPermission(
    userPermissions: string[],
    requiredPermission: string,
    options?: WildcardOptions
  ): boolean {
    const wildcard = new WildcardPermission(options);

    return userPermissions.some((userPermission) =>
      wildcard.implies(userPermission, requiredPermission)
    );
  }

  /**
   * Check if user has any of the required permissions
   */
  static userHasAnyPermission(
    userPermissions: string[],
    requiredPermissions: string[],
    options?: WildcardOptions
  ): boolean {
    return requiredPermissions.some((required) =>
      WildcardPermission.userHasPermission(userPermissions, required, options)
    );
  }

  /**
   * Check if user has all of the required permissions
   */
  static userHasAllPermissions(
    userPermissions: string[],
    requiredPermissions: string[],
    options?: WildcardOptions
  ): boolean {
    return requiredPermissions.every((required) =>
      WildcardPermission.userHasPermission(userPermissions, required, options)
    );
  }

  /**
   * Check if a permission string contains wildcard tokens
   */
  static isWildcard(permission: string, options?: WildcardOptions): boolean {
    const opts = options || WildcardPermission.DEFAULT_OPTIONS;
    return permission.includes(opts.wildcardToken);
  }

  /**
   * Check if a user permission matches a required permission (with wildcard support)
   */
  static matches(
    userPermission: string,
    requiredPermission: string,
    options?: WildcardOptions
  ): boolean {
    const wildcard = new WildcardPermission(options);
    return wildcard.implies(userPermission, requiredPermission);
  }

  /**
   * Validate permission format
   */
  static validatePermissionFormat(
    permission: string,
    options?: WildcardOptions
  ): boolean {
    const opts = options || WildcardPermission.DEFAULT_OPTIONS;

    // Check for empty parts
    const parts = permission.split(opts.partDelimiter);
    if (parts.some((part) => part.trim() === '')) {
      return false;
    }

    // Check for empty subparts
    for (const part of parts) {
      const subparts = part.split(opts.subpartDelimiter);
      if (subparts.some((subpart) => subpart.trim() === '')) {
        return false;
      }
    }

    return true;
  }
}
