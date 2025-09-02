import { MigrationInterface, QueryRunner, Table, Index } from 'typeorm';

export class CreatePermissionTables1700000000000 implements MigrationInterface {
  name = 'CreatePermissionTables1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create permissions table
    await queryRunner.createTable(
      new Table({
        name: 'permissions',
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          {
            name: 'name',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'guard_name',
            type: 'varchar',
            length: '255',
            default: "'default'",
          },
          {
            name: 'team_id',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
        indices: [
          new Index('IDX_permissions_guard_name', ['guard_name']),
          new Index('IDX_permissions_team_id', ['team_id']),
        ],
        uniques: [
          {
            name: 'UNQ_permissions_name_guard_team',
            columnNames: ['name', 'guard_name', 'team_id'],
          },
        ],
      }),
      true,
    );

    // Create roles table
    await queryRunner.createTable(
      new Table({
        name: 'roles',
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          {
            name: 'name',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'guard_name',
            type: 'varchar',
            length: '255',
            default: "'default'",
          },
          {
            name: 'team_id',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
        indices: [
          new Index('IDX_roles_guard_name', ['guard_name']),
          new Index('IDX_roles_team_id', ['team_id']),
        ],
        uniques: [
          {
            name: 'UNQ_roles_name_guard_team',
            columnNames: ['name', 'guard_name', 'team_id'],
          },
        ],
      }),
      true,
    );

    // Create model_has_permissions table
    await queryRunner.createTable(
      new Table({
        name: 'model_has_permissions',
        columns: [
          {
            name: 'permission_id',
            type: 'int',
            isPrimary: true,
          },
          {
            name: 'model_type',
            type: 'varchar',
            length: '255',
            isPrimary: true,
          },
          {
            name: 'model_id',
            type: 'int',
            isPrimary: true,
          },
          {
            name: 'team_id',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
        indices: [
          new Index('IDX_model_has_permissions_model', ['model_type', 'model_id']),
          new Index('IDX_model_has_permissions_permission', ['permission_id']),
          new Index('IDX_model_has_permissions_team', ['team_id']),
        ],
        foreignKeys: [
          {
            columnNames: ['permission_id'],
            referencedTableName: 'permissions',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
        ],
      }),
      true,
    );

    // Create model_has_roles table
    await queryRunner.createTable(
      new Table({
        name: 'model_has_roles',
        columns: [
          {
            name: 'role_id',
            type: 'int',
            isPrimary: true,
          },
          {
            name: 'model_type',
            type: 'varchar',
            length: '255',
            isPrimary: true,
          },
          {
            name: 'model_id',
            type: 'int',
            isPrimary: true,
          },
          {
            name: 'team_id',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
        indices: [
          new Index('IDX_model_has_roles_model', ['model_type', 'model_id']),
          new Index('IDX_model_has_roles_role', ['role_id']),
          new Index('IDX_model_has_roles_team', ['team_id']),
        ],
        foreignKeys: [
          {
            columnNames: ['role_id'],
            referencedTableName: 'roles',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
        ],
      }),
      true,
    );

    // Create role_has_permissions table
    await queryRunner.createTable(
      new Table({
        name: 'role_has_permissions',
        columns: [
          {
            name: 'permission_id',
            type: 'int',
            isPrimary: true,
          },
          {
            name: 'role_id',
            type: 'int',
            isPrimary: true,
          },
        ],
        foreignKeys: [
          {
            columnNames: ['permission_id'],
            referencedTableName: 'permissions',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
          {
            columnNames: ['role_id'],
            referencedTableName: 'roles',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
        ],
      }),
      true,
    );

    // Create teams table (optional, only if teams are enabled)
    await queryRunner.createTable(
      new Table({
        name: 'teams',
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          {
            name: 'name',
            type: 'varchar',
            length: '255',
            isUnique: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
        indices: [
          new Index('IDX_teams_name', ['name']),
        ],
      }),
      true,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('role_has_permissions');
    await queryRunner.dropTable('model_has_roles');
    await queryRunner.dropTable('model_has_permissions');
    await queryRunner.dropTable('roles');
    await queryRunner.dropTable('permissions');
    await queryRunner.dropTable('teams');
  }
}
