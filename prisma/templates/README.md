# Prisma Schema Templates

This directory contains Prisma schema templates optimized for different database providers. Each template is configured with provider-specific optimizations and follows Laravel Permission package conventions.

## Available Templates

### PostgreSQL (`schema.postgresql.prisma`)

- Optimized for PostgreSQL 12+
- Uses VarChar length specifications
- Full text search capabilities
- Advanced indexing strategies

### MySQL (`schema.mysql.prisma`)

- Compatible with MySQL 8.0+ and MariaDB 10.3+
- Uses VarChar with proper character sets
- Optimized for InnoDB engine
- UTF8MB4 encoding support

### SQLite (`schema.sqlite.prisma`)

- Lightweight schema for development/testing
- No VarChar length limits (uses TEXT)
- Simplified indexing
- Perfect for prototyping

## Usage

1. **Copy the appropriate template** to your main `prisma/schema.prisma` file:

   ```bash
   cp prisma/templates/schema.postgresql.prisma prisma/schema.prisma
   ```

2. **Update your environment variables**:

   ```env
   # For PostgreSQL
   DATABASE_URL="postgresql://username:password@localhost:5432/mydb?schema=public"

   # For MySQL
   DATABASE_URL="mysql://username:password@localhost:3306/mydb"

   # For SQLite
   DATABASE_URL="file:./dev.db"
   ```

3. **Generate Prisma client**:

   ```bash
   npx prisma generate
   ```

4. **Run migrations**:
   ```bash
   npx prisma migrate dev --name init
   ```

## Customization

### Removing Team Support

If you don't need team-based permissions, remove:

- The `Team` model
- All `teamId` fields and relations
- Team-related indexes

### Adding Custom Fields

You can extend any model with additional fields:

```prisma
model Permission {
  // ... existing fields
  description String?
  isActive    Boolean @default(true)
}
```

### Performance Optimization

Each template includes optimized indexes for:

- Permission lookups by guard name
- Role-permission queries
- Model-permission associations
- Team-scoped queries (when enabled)

## Database-Specific Features

### PostgreSQL

- JSON/JSONB support for metadata
- Full-text search capabilities
- Array types for bulk operations
- Advanced constraint options

### MySQL

- Character set specifications
- Engine optimizations
- Foreign key constraints
- Proper collation settings

### SQLite

- Simplified constraints
- Automatic primary keys
- Basic indexing
- Development-friendly

## Migration Compatibility

These schemas are fully compatible with:

- Laravel Permission package migrations
- Spatie Permission package structure
- Standard RBAC implementations
- Multi-tenant applications (with teams)

## Best Practices

1. **Choose the right template** for your production database
2. **Test with SQLite** during development
3. **Use PostgreSQL** for advanced features
4. **Use MySQL** for maximum compatibility
5. **Always backup** before running migrations in production
