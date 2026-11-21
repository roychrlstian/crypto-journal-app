import { BadRequestException } from '@nestjs/common';
import { Position } from '../generated/prisma/enums';
import { TradesService } from './trades.service';

jest.mock('../prisma/prisma.service', () => ({
  PrismaService: class PrismaService {},
}));

type TradeLike = {
  id: number;
  coin: string;
  position: Position;
  entry: number;
  quantity: number;
  status: 'OPEN' | 'CLOSED';
  exit: number | null;
  portfolioId: number;
  stopLoss?: number | null;
  takeProfit?: number | null;
  createdAt: Date;
  updatedAt: Date;
};

describe('TradesService risk levels', () => {
  let service: TradesService;
  let prisma: {
    $transaction: jest.Mock;
    trade: {
      count: jest.Mock;
      findMany: jest.Mock;
      findUnique: jest.Mock;
    };
  };

  const makeTrade = (overrides: Partial<TradeLike> = {}): TradeLike => ({
    id: 1,
    coin: 'BTC',
    position: Position.LONG,
    entry: 100,
    quantity: 1,
    status: 'OPEN',
    exit: null,
    portfolioId: 1,
    stopLoss: null,
    takeProfit: null,
    createdAt: new Date('2026-11-21T00:00:00.000Z'),
    updatedAt: new Date('2026-11-21T00:00:00.000Z'),
    ...overrides,
  });

  beforeEach(() => {
    prisma = {
      $transaction: jest.fn(async (operations: Array<Promise<unknown>>) =>
        Promise.all(operations),
      ),
      trade: {
        count: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
      },
    };

    service = new TradesService(prisma as never);
  });

  it('1) trade with both risk levels computes risk/reward', async () => {
    prisma.trade.count.mockResolvedValue(1);
    prisma.trade.findMany.mockResolvedValue([
      makeTrade({ stopLoss: 90, takeProfit: 130 }),
    ]);

    const result = await service.getTrades({}, 1);

    expect(result.data[0].riskReward).toEqual({
      risk: 10,
      reward: 30,
      riskRewardRatio: 3,
    });
  });

  it("2) trade without either risk level returns riskReward as null", async () => {
    prisma.trade.count.mockResolvedValue(1);
    prisma.trade.findMany.mockResolvedValue([
      makeTrade({ stopLoss: null, takeProfit: null }),
    ]);

    const result = await service.getTrades({}, 1);

    expect(result.data[0].riskReward).toBeNull();
  });

  it('3) trade with both risk levels missing returns riskReward as null', async () => {
    const trade = makeTrade();
    delete trade.stopLoss;
    delete trade.takeProfit;

    prisma.trade.count.mockResolvedValue(1);
    prisma.trade.findMany.mockResolvedValue([trade]);

    const result = await service.getTrades({}, 1);

    expect(result.data[0].riskReward).toBeNull();
  });

  it("4) mixed trades in getTrades include both computed and null riskReward", async () => {
    prisma.trade.count.mockResolvedValue(3);
    prisma.trade.findMany.mockResolvedValue([
      makeTrade({ id: 1, stopLoss: 90, takeProfit: 130 }),
      makeTrade({ id: 2, stopLoss: null, takeProfit: null }),
      makeTrade({ id: 3, stopLoss: 95, takeProfit: 120 }),
    ]);

    const result = await service.getTrades({}, 1);

    expect(result.data).toHaveLength(3);
    expect(result.data[0].riskReward).toEqual({
      risk: 10,
      reward: 30,
      riskRewardRatio: 3,
    });
    expect(result.data[1].riskReward).toBeNull();
    expect(result.data[2].riskReward).toEqual({
      risk: 5,
      reward: 20,
      riskRewardRatio: 4,
    });
  });

  it('5) getTradeById returns riskReward as null when risk levels are absent', async () => {
    prisma.trade.findUnique.mockResolvedValue({
      ...makeTrade({ stopLoss: null, takeProfit: null }),
      portfolio: { id: 1, userId: 1 },
    });

    const result = await service.getTradeById(1, 1);

    expect(result.riskReward).toBeNull();
  });

  it('6) invalid risk levels are rejected when both are supplied', async () => {
    prisma.trade.findUnique.mockResolvedValue({
      ...makeTrade({ stopLoss: 110, takeProfit: 95 }),
      portfolio: { id: 1, userId: 1 },
    });

    await expect(service.getTradeById(1, 1)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('returns null when stopLoss is missing', async () => {
    prisma.trade.count.mockResolvedValue(1);
    prisma.trade.findMany.mockResolvedValue([
        makeTrade({ stopLoss: null, takeProfit: 130 }),
    ]);

    const result = await service.getTrades({}, 1);

    expect(result.data[0].riskReward).toBeNull();
  });

  it('returns null when takeProfit is missing', async () => {
    prisma.trade.count.mockResolvedValue(1);
    prisma.trade.findMany.mockResolvedValue([
        makeTrade({ stopLoss: 90, takeProfit: null }),
    ]);

    const result = await service.getTrades({}, 1);

    expect(result.data[0].riskReward).toBeNull();
  });
});
