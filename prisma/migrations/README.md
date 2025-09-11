# Database Migrations

This directory contains SQL migration files for different database providers to set up the Laravel Permission-compatible tables structure.

## Available Migrations

- **postgresql.sql** - Migration for PostgreSQL databases
- **mysql.sql** - Migration for MySQL/MariaDB databases
- **sqlite.sql** - Migration for SQLite databases

## Usage

### Using Prisma (Recommended)

The recommended way is to use Prisma migrations:

```bash
# Initialize Prisma with your database
npx prisma migrate dev --name init

# Or apply to production
npx prisma migrate deploy
```

### Manual SQL Execution

If you prefer to run the SQL migrations manually:

#### PostgreSQL

```bash
psql -U username -d database_name -f postgresql.sql
```

#### MySQL

```bash
mysql -u username -p database_name < mysql.sql
```

#### SQLite

```bash
sqlite3 database.db < sqlite.sql
```

## Tables Created

The migrations will create the following tables:

- **permissions** - Stores individual permissions
- **roles** - Stores roles that can contain multiple permissions
- **role_has_permissions** - Junction table linking roles to permissions
- **model_has_permissions** - Links models (users/entities) directly to permissions
- **model_has_roles** - Links models (users/entities) to roles
- **teams** - Optional team isolation (only created if enableTeams is true)

## Laravel Compatibility

These tables are fully compatible with the Laravel Permission package structure, allowing easy migration between Laravel and NestJS applications using the same database schema.

## Indexes

All migrations include optimized indexes for:

- Permission and role lookups by guard name
- Model permission/role queries
- Team-based filtering (when enabled)
- Unique constraints to prevent duplicates

## Team Support

The schema includes optional team support. If you don't need team isolation, you can:

1. Set `enableTeams: false` in your Prisma configuration
2. Remove team-related columns from the schema
3. Skip creating the teams table
