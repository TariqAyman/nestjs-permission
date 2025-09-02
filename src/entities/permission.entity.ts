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
import { IPermission } from '../interfaces/permission.interface';
import { Role } from './role.entity';

@Entity('permissions')
@Unique(['name', 'guardName', 'teamId'])
@Index(['guardName'])
@Index(['teamId'])
export class Permission implements IPermission {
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

  @ManyToMany(() => Role, (role: Role) => role.permissions)
  roles?: Role[];

  constructor(partial?: Partial<Permission>) {
    if (partial) {
      Object.assign(this, partial);
    }
  }
}
