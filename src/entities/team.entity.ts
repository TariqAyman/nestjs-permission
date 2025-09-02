import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { ITeam } from '../interfaces/permission.interface';

@Entity('teams')
@Index(['name'])
export class Team implements ITeam {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 255, unique: true })
  name!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  constructor(partial?: Partial<Team>) {
    if (partial) {
      Object.assign(this, partial);
    }
  }
}
