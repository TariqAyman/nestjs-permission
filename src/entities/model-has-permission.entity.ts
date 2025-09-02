import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('model_has_permissions')
@Index(['modelType', 'modelId'])
@Index(['permissionId'])
@Index(['teamId'])
export class ModelHasPermission {
  @PrimaryColumn({ name: 'permission_id' })
  permissionId!: number;

  @PrimaryColumn({ name: 'model_type' })
  modelType!: string;

  @PrimaryColumn({ name: 'model_id' })
  modelId!: number;

  @Column({ name: 'team_id', nullable: true })
  teamId?: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  constructor(partial?: Partial<ModelHasPermission>) {
    if (partial) {
      Object.assign(this, partial);
    }
  }
}
