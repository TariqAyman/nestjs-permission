import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('model_has_roles')
@Index(['modelType', 'modelId'])
@Index(['roleId'])
@Index(['teamId'])
export class ModelHasRole {
  @PrimaryColumn({ name: 'role_id' })
  roleId!: number;

  @PrimaryColumn({ name: 'model_type' })
  modelType!: string;

  @PrimaryColumn({ name: 'model_id' })
  modelId!: number;

  @Column({ name: 'team_id', nullable: true })
  teamId?: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  constructor(partial?: Partial<ModelHasRole>) {
    if (partial) {
      Object.assign(this, partial);
    }
  }
}
