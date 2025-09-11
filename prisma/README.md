# NestJS Permission - Prisma Configuration

This directory contains all Prisma-related configuration files for the NestJS Permission package. The setup provides a complete Laravel Permission-compatible database schema with support for multiple database providers.

## Directory Structure

```
prisma/
├── schema.prisma          # Main Prisma schema (PostgreSQL optimized)
├── migrations/           # SQL migration files for manual setup
│   ├── postgresql.sql   # PostgreSQL migration script
│   ├── mysql.sql        # MySQL/MariaDB migration script
│   ├── sqlite.sql       # SQLite migration script
│   └── README.md        # Migration instructions
└── templates/           # Schema templates for different databases
    ├── schema.postgresql.prisma
    ├── schema.mysql.prisma
    ├── schema.sqlite.prisma
    └── README.md        # Template usage guide
```

## Quick Start

### 1. Choose Your Database

**PostgreSQL (Recommended for production)**

```env
DATABASE_URL="postgresql://username:password@localhost:5432/mydb?schema=public"
```

**MySQL/MariaDB**

```env
DATABASE_URL="mysql://username:password@localhost:3306/mydb"
```

**SQLite (Development/Testing)**

```env
DATABASE_URL="file:./dev.db"
```

### 2. Install Dependencies

```bash
npm install prisma @prisma/client
npm install -D prisma
```

### 3. Initialize Your Database

**Using Prisma (Recommended)**

```bash
# Generate Prisma client
npx prisma generate

# Create and apply migration
npx prisma migrate dev --name init

# View your data (optional)
npx prisma studio
```

**Using Manual SQL Scripts**

```bash
# Choose the appropriate script from migrations/ directory
psql -U username -d database_name -f migrations/postgresql.sql
```

## Schema Overview

The schema implements a complete Role-Based Access Control (RBAC) system with:

### Core Models

- **Permission** - Individual permissions (e.g., "edit users", "view reports")
- **Role** - Collections of permissions (e.g., "admin", "editor")
- **RoleHasPermission** - Many-to-many relationship between roles and permissions

### Assignment Models

- **ModelHasPermission** - Direct permission assignments to any model (users, etc.)
- **ModelHasRole** - Role assignments to any model

### Optional Features

- **Team** - Multi-tenant support with team-scoped permissions

## Laravel Compatibility

This schema is **100% compatible** with Laravel's Spatie Permission package:

- Same table names and structure
- Identical foreign key relationships
- Compatible column names and types
- Supports team-based permissions

You can migrate between Laravel and NestJS using the same database!

## Features

### Multi-Database Support

- PostgreSQL (production recommended)
- MySQL/MariaDB (wide compatibility)
- SQLite (development/testing)

### Performance Optimized

- Strategic indexes for fast queries
- Composite primary keys
- Foreign key constraints
- Unique constraints to prevent duplicates

### Laravel Permission Compatible

- Direct migration from Laravel projects
- Same table structure and relationships
- Team support (optional)
- Guard-based permissions

### Type-Safe

- Full TypeScript support via Prisma
- Generated types for all models
- Compile-time validation
- IDE auto-completion

## Configuration

### Environment Variables

```env
# Database connection
DATABASE_URL="your_database_url_here"

# Optional: Enable teams (default: false)
ENABLE_TEAMS=true

# Optional: Custom guard name (default: "web")
DEFAULT_GUARD_NAME="api"
```

### Schema Customization

To modify the schema:

1. Edit `prisma/schema.prisma`
2. Run `npx prisma migrate dev --name your_change_name`
3. Update your application code as needed

### Switching Databases

To switch database providers:

1. Copy the appropriate template:

   ```bash
   cp prisma/templates/schema.mysql.prisma prisma/schema.prisma
   ```

2. Update your `DATABASE_URL`

3. Re-generate and migrate:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name switch_to_mysql
   ```

## Best Practices

### Development

- Use SQLite for rapid prototyping
- Use `prisma studio` to inspect data
- Keep migrations small and focused

### Production

- Use PostgreSQL or MySQL
- Always backup before migrations
- Test migrations on staging first
- Use `prisma migrate deploy` for production

### Teams

- Only enable teams if you need multi-tenancy
- Consider performance impact of team scoping
- Use team-aware queries consistently

## Troubleshooting

### Migration Issues

```bash
# Reset database (development only!)
npx prisma migrate reset

# Check migration status
npx prisma migrate status

# Generate client after schema changes
npx prisma generate
```

### Connection Issues

```bash
# Test database connection
npx prisma db pull

# Check database schema
npx prisma introspect
```

## Performance Tips

1. **Use appropriate indexes** - All critical queries are indexed
2. **Batch operations** - Use Prisma's batch operations for bulk changes
3. **Query optimization** - Use `include` and `select` strategically
4. **Connection pooling** - Configure connection limits for production

## Support

For issues related to:

- **Prisma setup** - Check [Prisma documentation](https://prisma.io/docs)
- **Database connectivity** - Verify connection strings and credentials
- **Schema modifications** - Test changes in development first
- **Performance** - Use `EXPLAIN` queries and check indexes

The schema is battle-tested and follows Laravel Permission conventions for maximum compatibility and performance.
