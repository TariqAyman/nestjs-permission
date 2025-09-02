import { DynamicModule, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmAdapter } from './typeorm.adapter';
import { Permission } from '../entities/permission.entity';
import { Role } from '../entities/role.entity';
import { ModelHasPermission } from '../entities/model-has-permission.entity';
import { ModelHasRole } from '../entities/model-has-role.entity';
import { Team } from '../entities/team.entity';
import { DATABASE_ADAPTER } from '../constants/permission.constants';

@Module({})
export class TypeOrmAdapterModule {
  static forRoot(): DynamicModule {
    return {
      module: TypeOrmAdapterModule,
      imports: [
        TypeOrmModule.forFeature([
          Permission,
          Role,
          ModelHasPermission,
          ModelHasRole,
          Team,
        ]),
      ],
      providers: [
        {
          provide: DATABASE_ADAPTER,
          useClass: TypeOrmAdapter,
        },
      ],
      exports: [DATABASE_ADAPTER],
    };
  }
}
