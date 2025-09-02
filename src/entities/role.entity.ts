import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  JoinTable,
  Index,
  Unique,
} from 'typeorm';
import { Permission } from './permission.entity';
import { IRole } from '../interfaces/permission.interface';

@Entity('roles')
@Unique(['name', 'guardName', 'teamId'])
@Index(['guardName'])
@Index(['teamId'])
export class Role implements IRole {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 255 })
  name!: string;

  @Column({ name: 'guard_name', length: 255, default: 'default' })
  guardName!: string;

  @Column({ name: 'team_id', nullable: true })
  teamId?: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @ManyToMany(() => Permission, (permission: Permission) => permission.roles)
  @JoinTable({
    name: 'role_has_permissions',
    joinColumn: {
      name: 'role_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: {
      name: 'permission_id',
      referencedColumnName: 'id',
    },
  })
  permissions?: Permission[];

  constructor(partial?: Partial<Role>) {
    if (partial) {
      Object.assign(this, partial);
    }
  }

  /**
   * Give permission to this role
   */
  async givePermissionTo(permission: string | Permission): Promise<void> {
    // Implementation will be handled by the service
    throw new Error('Method should be called via PermissionService');
  }

  /**
   * Revoke permission from this role
   */
  async revokePermissionTo(permission: string | Permission): Promise<void> {
    // Implementation will be handled by the service
    throw new Error('Method should be called via PermissionService');
  }

  /**
   * Sync permissions for this role
   */
  async syncPermissions(permissions: (string | Permission)[]): Promise<void> {
    // Implementation will be handled by the service
    throw new Error('Method should be called via PermissionService');
  }

  /**
   * Check if role has permission
   */
  hasPermissionTo(permission: string | Permission): boolean {
    if (!this.permissions) return false;
    
    const permissionName = typeof permission === 'string' ? permission : permission.name;
    return this.permissions.some(p => p.name === permissionName);
  }
}
