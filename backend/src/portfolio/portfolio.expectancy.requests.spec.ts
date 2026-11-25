import { CanActivate, ExecutionContext, INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { JwtAuthGuard } from '../auth/jwt.auth-guard';
import { PrismaService } from '../prisma/prisma.service';
import { PortfolioController } from './portfolio.controller';
import { PortfolioService } from './portfolio.service';

jest.mock('@nestjs/mapped-types', () => ({
  PartialType: () => class {},
}));

jest.mock('../prisma/prisma.service', () => ({
  PrismaService: class PrismaService {},
}));

class TestAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    req.user = { userId: 42 };
    return true;
  }
}

describe('PortfolioController - Expectancy Requests', () => {
  let app: INestApplication<App>;

  const trades = [
    {
      position: 'LONG',
      entry: 100,
      exit: 110,
      quantity: 1,
      status: 'CLOSED',
      closedAt: new Date('2026-11-23T12:00:00Z'),
    },
    {
      position: 'LONG',
      entry: 200,
      exit: 180,
      quantity: 1,
      status: 'CLOSED',
      closedAt: new Date('2026-11-24T12:00:00Z'),
    },
    {
      position: 'LONG',
      entry: 50,
      exit: 75,
      quantity: 1,
      status: 'CLOSED',
      closedAt: new Date('2026-10-31T12:00:00Z'),
    },
    {
      position: 'LONG',
      entry: 90,
      exit: 90,
      quantity: 1,
      status: 'CLOSED',
      closedAt: new Date('2026-11-10T12:00:00Z'),
    },
    {
      position: 'LONG',
      entry: 10,
      exit: 20,
      quantity: 1,
      status: 'CLOSED',
      closedAt: new Date('2026-11-26T12:00:00Z'),
    },
  ];

  const prismaMock = {
    portfolio: {
      findFirst: jest.fn().mockResolvedValue({
        id: 9,
        userId: 42,
      }),
    },
    trade: {
      findMany: jest.fn().mockImplementation(({ where }: { where: { closedAt?: { gte?: Date; lt?: Date } } }) => {
        const filtered = trades.filter((trade) => {
          if (!where.closedAt) {
            return true;
          }

          const gteOk = !where.closedAt.gte || trade.closedAt >= where.closedAt.gte;
          const ltOk = !where.closedAt.lt || trade.closedAt < where.closedAt.lt;

          return gteOk && ltOk;
        });

        return filtered.map(({ position, entry, exit, quantity }) => ({
          position,
          entry,
          exit,
          quantity,
        }));
      }),
    },
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [PortfolioController],
      providers: [
        PortfolioService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue(new TestAuthGuard())
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('tests the three expectancy request variants and excludes out-of-range closes', async () => {
    const noFilter = await request(app.getHttpServer())
      .get('/portfolio/9/expectancy')
      .expect(200);

    expect(noFilter.body).toEqual({
      totalClosedTrades: 5,
      winningTrades: 3,
      losingTrades: 1,
      breakevenTrades: 1,
      winRate: 60,
      averageWinningPnl: 15,
      averageLosingPnl: -20,
      expectancy: 1,
      grossProfit: 45,
      grossLoss: 20,
      profitFactor: 2.25,
    });

    const withStartDate = await request(app.getHttpServer())
      .get('/portfolio/9/expectancy?startDate=2026-11-23')
      .expect(200);

    expect(withStartDate.body).toEqual({
      totalClosedTrades: 3,
      winningTrades: 2,
      losingTrades: 1,
      breakevenTrades: 0,
      winRate: 66.67,
      averageWinningPnl: 10,
      averageLosingPnl: -20,
      expectancy: 0,
      grossProfit: 20,
      grossLoss: 20,
      profitFactor: 1,
    });

    const withRange = await request(app.getHttpServer())
      .get('/portfolio/9/expectancy?startDate=2026-11-01&endDate=2026-11-25')
      .expect(200);

    expect(withRange.body).toEqual({
      totalClosedTrades: 3,
      winningTrades: 1,
      losingTrades: 1,
      breakevenTrades: 1,
      winRate: 33.33,
      averageWinningPnl: 10,
      averageLosingPnl: -20,
      expectancy: -10,
      grossProfit: 10,
      grossLoss: 20,
      profitFactor: 0.5,
    });

    // The 2026-10-31 and 2026-11-26 trades are outside the requested range and must be excluded.
    expect(withRange.body.totalClosedTrades).toBe(3);
    expect(withRange.body.grossProfit).toBe(10);
  });
});
