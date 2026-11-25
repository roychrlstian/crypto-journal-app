import { Position, TradeStatus } from '../generated/prisma/enums';
import { TradesService } from './trades.service';

jest.mock('../prisma/prisma.service', () => ({
  PrismaService: class PrismaService {},
}));

describe('TradesService - getStatistics', () => {
  let service: TradesService;

  type TradeRecord = {
    id: number;
    portfolioId: number;
    coin: string;
    position: Position;
    entry: number;
    exit: number | null;
    quantity: number;
    status: TradeStatus;
    closedAt: Date | null;
    portfolio: {
      userId: number;
    };
  };

  const allTrades: TradeRecord[] = [
    {
      id: 1,
      portfolioId: 11,
      coin: 'BTC',
      position: Position.LONG,
      entry: 100,
      exit: 110,
      quantity: 1,
      status: TradeStatus.CLOSED,
      closedAt: new Date('2026-11-20T12:00:00.000Z'),
      portfolio: { userId: 1 },
    },
    {
      id: 2,
      portfolioId: 11,
      coin: 'ETH',
      position: Position.LONG,
      entry: 100,
      exit: 80,
      quantity: 1,
      status: TradeStatus.CLOSED,
      closedAt: new Date('2026-11-21T12:00:00.000Z'),
      portfolio: { userId: 1 },
    },
    {
      id: 3,
      portfolioId: 11,
      coin: 'SOL',
      position: Position.LONG,
      entry: 100,
      exit: 100,
      quantity: 1,
      status: TradeStatus.CLOSED,
      closedAt: new Date('2026-11-22T12:00:00.000Z'),
      portfolio: { userId: 1 },
    },
    {
      id: 4,
      portfolioId: 11,
      coin: 'ADA',
      position: Position.SHORT,
      entry: 100,
      exit: 95,
      quantity: 1,
      status: TradeStatus.CLOSED,
      closedAt: new Date('2026-11-23T23:59:59.000Z'),
      portfolio: { userId: 1 },
    },
    {
      id: 5,
      portfolioId: 11,
      coin: 'XRP',
      position: Position.LONG,
      entry: 10,
      exit: 17,
      quantity: 1,
      status: TradeStatus.CLOSED,
      closedAt: new Date('2026-11-24T00:00:00.000Z'),
      portfolio: { userId: 1 },
    },
    {
      id: 6,
      portfolioId: 11,
      coin: 'DOGE',
      position: Position.LONG,
      entry: 5,
      exit: null,
      quantity: 1,
      status: TradeStatus.OPEN,
      closedAt: null,
      portfolio: { userId: 1 },
    },
    {
      id: 7,
      portfolioId: 11,
      coin: 'BNB',
      position: Position.SHORT,
      entry: 300,
      exit: null,
      quantity: 1,
      status: TradeStatus.OPEN,
      closedAt: null,
      portfolio: { userId: 1 },
    },
    {
      id: 8,
      portfolioId: 22,
      coin: 'BTC',
      position: Position.LONG,
      entry: 50,
      exit: 150,
      quantity: 1,
      status: TradeStatus.CLOSED,
      closedAt: new Date('2026-11-21T12:00:00.000Z'),
      portfolio: { userId: 2 },
    },
    {
      id: 9,
      portfolioId: 22,
      coin: 'ETH',
      position: Position.LONG,
      entry: 200,
      exit: null,
      quantity: 1,
      status: TradeStatus.OPEN,
      closedAt: null,
      portfolio: { userId: 2 },
    },
  ];

  const prisma = {
    trade: {
      findMany: jest.fn(),
      count: jest.fn(),
    },
  };

  beforeEach(() => {
    prisma.trade.findMany.mockReset();
    prisma.trade.count.mockReset();

    prisma.trade.findMany.mockImplementation(({ where }) => {
      return allTrades.filter((trade) => {
        if (where.status && trade.status !== where.status) {
          return false;
        }

        if (where.portfolio?.userId && trade.portfolio.userId !== where.portfolio.userId) {
          return false;
        }

        if (!where.closedAt) {
          return true;
        }

        if (!trade.closedAt) {
          return false;
        }

        const gteOk = !where.closedAt.gte || trade.closedAt >= where.closedAt.gte;
        const ltOk = !where.closedAt.lt || trade.closedAt < where.closedAt.lt;

        return gteOk && ltOk;
      });
    });

    prisma.trade.count.mockImplementation(({ where }) => {
      return allTrades.filter((trade) => {
        if (where.status && trade.status !== where.status) {
          return false;
        }

        if (where.portfolio?.userId && trade.portfolio.userId !== where.portfolio.userId) {
          return false;
        }

        return true;
      }).length;
    });

    service = new TradesService(prisma as never);
  });

  it('includes all closed trades when no date filter is provided', async () => {
    const result = await service.getStatistics(1);

    expect(result.closedTradesCount).toBe(5);
    expect(result.totalRealizedPnl).toBe(2);
    expect(result.winningTradesCount).toBe(3);
    expect(result.losingTradesCount).toBe(1);
    expect(result.breakevenTradesCount).toBe(1);

    expect(prisma.trade.findMany).toHaveBeenCalledWith({
      where: {
        status: 'CLOSED',
        portfolio: {
          userId: 1,
        },
      },
    });
  });

  it('includes only trades closed on or after startDate', async () => {
    const result = await service.getStatistics(1, {
      startDate: '2026-11-22',
    });

    expect(result.closedTradesCount).toBe(3);
    expect(result.totalRealizedPnl).toBe(12);
    expect(result.winningTradesCount).toBe(2);
    expect(result.losingTradesCount).toBe(0);
    expect(result.breakevenTradesCount).toBe(1);

    expect(prisma.trade.findMany).toHaveBeenCalledWith({
      where: {
        status: 'CLOSED',
        portfolio: {
          userId: 1,
        },
        closedAt: {
          gte: new Date('2026-11-22T00:00:00.000Z'),
        },
      },
    });
  });

  it('includes trades through the full endDate using next-day boundary', async () => {
    const result = await service.getStatistics(1, {
      endDate: '2026-11-23',
    });

    expect(result.closedTradesCount).toBe(4);
    expect(result.totalRealizedPnl).toBe(-5);
    expect(result.winningTradesCount).toBe(2);
    expect(result.losingTradesCount).toBe(1);
    expect(result.breakevenTradesCount).toBe(1);

    expect(prisma.trade.findMany).toHaveBeenCalledWith({
      where: {
        status: 'CLOSED',
        portfolio: {
          userId: 1,
        },
        closedAt: {
          lt: new Date('2026-11-24T00:00:00.000Z'),
        },
      },
    });
  });

  it('includes only closed trades within an inclusive custom range', async () => {
    const result = await service.getStatistics(1, {
      startDate: '2026-11-22',
      endDate: '2026-11-23',
    });

    expect(result.closedTradesCount).toBe(2);
    expect(result.totalRealizedPnl).toBe(5);
    expect(result.winningTradesCount).toBe(1);
    expect(result.losingTradesCount).toBe(0);
    expect(result.breakevenTradesCount).toBe(1);
    expect(result.winRate).toBe(50);

    expect(prisma.trade.findMany).toHaveBeenCalledWith({
      where: {
        status: 'CLOSED',
        portfolio: {
          userId: 1,
        },
        closedAt: {
          gte: new Date('2026-11-22T00:00:00.000Z'),
          lt: new Date('2026-11-24T00:00:00.000Z'),
        },
      },
    });
  });

  it('keeps open trades counted regardless of date range', async () => {
    const result = await service.getStatistics(1, {
      startDate: '2026-12-01',
      endDate: '2026-12-31',
    });

    expect(result.openTradesCount).toBe(2);
    expect(result.totalTrades).toBe(2);

    expect(prisma.trade.count).toHaveBeenCalledWith({
      where: {
        status: 'OPEN',
        portfolio: {
          userId: 1,
        },
      },
    });
  });

  it('excludes another user trades from statistics', async () => {
    const result = await service.getStatistics(1);

    // User 2 has a +100 closed trade which must not be included.
    expect(result.totalRealizedPnl).toBe(2);
    expect(result.closedTradesCount).toBe(5);
    expect(result.bestTrade).toEqual(expect.objectContaining({
      id: 1,
      realizedPnl: 10,
    }));
  });

  it('returns zero metrics and null best/worst when no closed trades match', async () => {
    const result = await service.getStatistics(1, {
      startDate: '2026-12-01',
      endDate: '2026-12-31',
    });

    expect(result).toEqual(expect.objectContaining({
      totalRealizedPnl: 0,
      averageWinningPnl: 0,
      averageLosingPnl: 0,
      winRate: 0,
      closedTradesCount: 0,
      winningTradesCount: 0,
      losingTradesCount: 0,
      breakevenTradesCount: 0,
      bestTrade: null,
      worstTrade: null,
    }));
  });
});
