import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../src/adapters/prisma.service';
import { PrismaAdapter } from '../src/adapters/prisma.adapter';
import { PERMISSION_MODULE_OPTIONS } from '../src/constants/permission.constants';

describe('PrismaAdapter', () => {
  let prismaAdapter: PrismaAdapter;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaService,
        PrismaAdapter,
        {
          provide: PERMISSION_MODULE_OPTIONS,
          useValue: {
            enableTeams: true,
            databaseType: 'prisma',
          },
        },
      ],
    }).compile();

    prismaAdapter = module.get<PrismaAdapter>(PrismaAdapter);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(async () => {
    await prismaService.$disconnect();
  });

  it('should be defined', () => {
    expect(prismaAdapter).toBeDefined();
    expect(prismaService).toBeDefined();
  });

  // Note: These tests would require a test database
  // For now, we're just testing that the service can be instantiated
});
