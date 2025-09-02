# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-09-02

### Added
- Initial release of NestJS Permission package
- Role-Based Access Control (RBAC) system
- Direct permission assignment to users
- Multiple guard support for different authentication contexts
- Teams/multi-tenancy support for permission isolation
- Wildcard permissions with flexible pattern matching
- Route protection via NestJS guards
- Comprehensive decorator system for easy permission checking
- Permission caching for improved performance
- TypeORM integration with database storage
- TypeScript support with full type safety

### Features
- **Core Entities**: Permission, Role, ModelHasPermission, ModelHasRole, Team
- **Services**: PermissionService for managing permissions and roles
- **Guards**: PermissionGuard for route protection
- **Decorators**: 
  - `@RequirePermissions()` - Require specific permissions
  - `@RequireRoles()` - Require specific roles
  - `@RequireRoleOrPermission()` - Require either roles OR permissions
  - `@HasPermissions()` - Class-level permission requirements
  - `@HasRoles()` - Class-level role requirements
- **Mixins**: HasPermissionsMixin for adding permission methods to user entities
- **Utilities**: WildcardPermission utility for pattern matching
- **Exceptions**: Comprehensive error handling with specific exception types

### Wildcard Permissions
- Support for `*` wildcard token matching any value
- Part-based permissions with `.` delimiter (e.g., `posts.create`)
- Subpart permissions with `,` delimiter (e.g., `posts.create,edit`)
- Complex patterns like `*.view` for universal view permissions
- Configurable delimiters and wildcard tokens

### Database Schema
- `permissions` table for storing permission definitions
- `roles` table for storing role definitions  
- `model_has_permissions` table for user-permission relationships
- `model_has_roles` table for user-role relationships
- `role_has_permissions` table for role-permission relationships
- `teams` table for multi-tenant support (optional)

### Configuration Options
- Enable/disable wildcard permissions
- Enable/disable teams support
- Configure caching behavior
- Customize table and column names
- Configure wildcard tokens and delimiters
- Control exception message display

### Examples and Documentation
- Comprehensive README with usage examples
- Example controllers showing different permission patterns
- Migration templates for database setup
- Permission seeding examples
- Test examples demonstrating wildcard functionality

### Inspired By
This package is heavily inspired by [spatie/laravel-permission](https://github.com/spatie/laravel-permission) for Laravel, adapted for the NestJS ecosystem with TypeScript support and modern async/await patterns.
