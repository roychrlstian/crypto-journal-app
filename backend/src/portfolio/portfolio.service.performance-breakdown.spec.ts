import { NotFoundException } from '@nestjs/common';
import { PortfolioService } from './portfolio.service';
import { Position } from '../generated/prisma/enums';

jest.mock('../prisma/prisma.service', () => ({
  PrismaService: class PrismaService {},
}));

describe('PortfolioService - Performance Breakdown', () => {
  let service: PortfolioService;

  let prisma: {
    portfolio: {
      findFirst: jest.Mock;
    };
  };

  const trades = [
    {
      coin: 'BTC',
      position: Position.LONG,
      entry: 100,
      exit: 110,
      quantity: 1,
      status: 'CLOSED',
      createdAt: new Date('2026-11-01T12:00:00Z'),
      closedAt: new Date('2026-11-23T12:00:00Z'),
    },
    {
      coin: 'BTC',
      position: Position.SHORT,
      entry: 200,
      exit: 180,
      quantity: 1,
      status: 'CLOSED',
      createdAt: new Date('2026-11-22T12:00:00Z'),
      closedAt: new Date('2026-11-24T12:00:00Z'),
    },
    {
      coin: 'ETH',
      position: Position.LONG,
      entry: 50,
      exit: 75,
      quantity: 1,
      status: 'CLOSED',
      createdAt: new Date('2026-11-23T00:00:00Z'),
      closedAt: new Date('2026-11-25T23:59:59Z'),
    },
    {
      coin: 'SOL',
      position: Position.LONG,
      entry: 120,
      exit: 110,
      quantity: 1,
      status: 'CLOSED',
      createdAt: new Date('2026-11-23T00:00:00Z'),
      closedAt: new Date('2026-11-26T12:00:00Z'),
    },
    {
      coin: 'XRP',
      position: Position.LONG,
      entry: 10,
      exit: 20,
      quantity: 1,
      status: 'OPEN',
      createdAt: new Date('2026-11-20T12:00:00Z'),
      closedAt: null,
    },
  ];

  beforeEach(() => {
    prisma = {
      portfolio: {
        findFirst: jest.fn().mockImplementation(({ where, include }) => {
          if (where.id !== 1 || where.userId !== 1) {
            return null;
          }

          const tradeWhere = include?.trades?.where ?? {};
          const closedAtFilter = tradeWhere.closedAt as { gte?: Date; lt?: Date } | undefined;

          const filteredTrades = trades.filter((trade) => {
            if (tradeWhere.status && trade.status !== tradeWhere.status) {
              return false;
            }

            if (!closedAtFilter) {
              return true;
            }

            if (!trade.closedAt) {
              return false;
            }

            const gteOk = !closedAtFilter.gte || trade.closedAt >= closedAtFilter.gte;
            const ltOk = !closedAtFilter.lt || trade.closedAt < closedAtFilter.lt;

            return gteOk && ltOk;
          });

          return {
            id: 1,
            userId: 1,
            trades: filteredTrades,
          };
        }),
      },
    };

    service = new PortfolioService(prisma as never);
  });

  it('throws NotFoundException if portfolio is not found', async () => {
    await expect(service.getPerformanceBreakdown(99, 1))
      .rejects.toBeInstanceOf(NotFoundException);
  });

  it('returns all closed trades when no date filter is provided', async () => {
    const result = await service.getPerformanceBreakdown(1, 1);

    expect(result.byCoin.BTC).toEqual({
      totalTrades: 2,
      winningTrades: 2,
      losingTrades: 0,
      breakevenTrades: 0,
      winRate: 100,
      totalRealizedPnl: 30,
      averagePnl: 15,
    });

    expect(result.byPosition.LONG).toEqual({
      totalTrades: 3,
      winningTrades: 2,
      losingTrades: 1,
      breakevenTrades: 0,
      winRate: 66.67,
      totalRealizedPnl: 25,
      averagePnl: 8.333333333333334,
    });

    expect(result.byPosition.SHORT).toEqual({
      totalTrades: 1,
      winningTrades: 1,
      losingTrades: 0,
      breakevenTrades: 0,
      winRate: 100,
      totalRealizedPnl: 20,
      averagePnl: 20,
    });

    expect(result.byCoin).toEqual(
      expect.objectContaining({
        BTC: expect.any(Object),
        ETH: expect.any(Object),
        SOL: expect.any(Object),
      }),
    );

    expect(prisma.portfolio.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 1,
          userId: 1,
        },
        include: {
          trades: {
            where: {
              status: 'CLOSED',
            },
          },
        },
      }),
    );
  });

  it('returns only trades closed on or after start date when startDate is provided', async () => {
    const result = await service.getPerformanceBreakdown(1, 1, {
      startDate: '2026-11-24',
    });

    expect(result.byCoin).toEqual({
      BTC: {
        totalTrades: 1,
        winningTrades: 1,
        losingTrades: 0,
        breakevenTrades: 0,
        winRate: 100,
        totalRealizedPnl: 20,
        averagePnl: 20,
      },
      ETH: {
        totalTrades: 1,
        winningTrades: 1,
        losingTrades: 0,
        breakevenTrades: 0,
        winRate: 100,
        totalRealizedPnl: 25,
        averagePnl: 25,
      },
      SOL: {
        totalTrades: 1,
        winningTrades: 0,
        losingTrades: 1,
        breakevenTrades: 0,
        winRate: 0,
        totalRealizedPnl: -10,
        averagePnl: -10,
      },
    });

    expect(prisma.portfolio.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        include: {
          trades: {
            where: {
              status: 'CLOSED',
              closedAt: {
                gte: new Date('2026-11-24T00:00:00.000Z'),
              },
            },
          },
        },
      }),
    );
  });

  it('returns trades closed before the next-day boundary when endDate is provided', async () => {
    const result = await service.getPerformanceBreakdown(1, 1, {
      endDate: '2026-11-24',
    });

    expect(result.byCoin).toEqual({
      BTC: {
        totalTrades: 2,
        winningTrades: 2,
        losingTrades: 0,
        breakevenTrades: 0,
        winRate: 100,
        totalRealizedPnl: 30,
        averagePnl: 15,
      },
    });

    expect(prisma.portfolio.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        include: {
          trades: {
            where: {
              status: 'CLOSED',
              closedAt: {
                lt: new Date('2026-11-25T00:00:00.000Z'),
              },
            },
          },
        },
      }),
    );
  });

  it('returns only trades within a custom range', async () => {
    const result = await service.getPerformanceBreakdown(1, 1, {
      startDate: '2026-11-24',
      endDate: '2026-11-25',
    });

    expect(result.byCoin).toEqual({
      BTC: {
        totalTrades: 1,
        winningTrades: 1,
        losingTrades: 0,
        breakevenTrades: 0,
        winRate: 100,
        totalRealizedPnl: 20,
        averagePnl: 20,
      },
      ETH: {
        totalTrades: 1,
        winningTrades: 1,
        losingTrades: 0,
        breakevenTrades: 0,
        winRate: 100,
        totalRealizedPnl: 25,
        averagePnl: 25,
      },
    });

    expect(result.byPosition).toEqual({
      SHORT: {
        totalTrades: 1,
        winningTrades: 1,
        losingTrades: 0,
        breakevenTrades: 0,
        winRate: 100,
        totalRealizedPnl: 20,
        averagePnl: 20,
      },
      LONG: {
        totalTrades: 1,
        winningTrades: 1,
        losingTrades: 0,
        breakevenTrades: 0,
        winRate: 100,
        totalRealizedPnl: 25,
        averagePnl: 25,
      },
    });

    expect(prisma.portfolio.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        include: {
          trades: {
            where: {
              status: 'CLOSED',
              closedAt: {
                gte: new Date('2026-11-24T00:00:00.000Z'),
                lt: new Date('2026-11-26T00:00:00.000Z'),
              },
            },
          },
        },
      }),
    );
  });

  it('returns empty byCoin and byPosition when no trades match date range', async () => {
    const result = await service.getPerformanceBreakdown(1, 1, {
      startDate: '2026-12-01',
      endDate: '2026-12-31',
    });

    expect(result).toEqual({
      byCoin: {},
      byPosition: {},
    });
  });

  it('throws NotFoundException for another user portfolio access (404)', async () => {
    await expect(service.getPerformanceBreakdown(1, 2))
      .rejects.toBeInstanceOf(NotFoundException);
  });

  it('includes a trade opened before range if it is closed inside range', async () => {
    const result = await service.getPerformanceBreakdown(1, 1, {
      startDate: '2026-11-23',
      endDate: '2026-11-23',
    });

    expect(result.byCoin).toEqual({
      BTC: {
        totalTrades: 1,
        winningTrades: 1,
        losingTrades: 0,
        breakevenTrades: 0,
        winRate: 100,
        totalRealizedPnl: 10,
        averagePnl: 10,
      },
    });

    expect(prisma.portfolio.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        include: {
          trades: {
            where: {
              status: 'CLOSED',
              closedAt: {
                gte: new Date('2026-11-23T00:00:00.000Z'),
                lt: new Date('2026-11-24T00:00:00.000Z'),
              },
            },
          },
        },
      }),
    );
  });
});