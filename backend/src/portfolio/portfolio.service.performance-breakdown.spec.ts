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

  beforeEach(() => {
    prisma = {
      portfolio: {
        findFirst: jest.fn(),
      },
    };

    service = new PortfolioService(prisma as never);
  });

  it('throws NotFoundException if portfolio is not found', async () => {
    prisma.portfolio.findFirst.mockResolvedValue(null);
    await expect(service.getPerformanceBreakdown(1, 1))
    .rejects.toBeInstanceOf(NotFoundException);
  });

  it('returns performance breakdown for a valid portfolio', async () => {
    prisma.portfolio.findFirst.mockResolvedValue({
      id: 1,
      userId: 1,
      trades: [
        {
          coin: 'BTC',
          position: Position.LONG,
          entry: 100,
          exit: 200,
          quantity: 1,
          status: 'CLOSED',
        },
        {
          coin: 'BTC',
          position: Position.SHORT,
          entry: 100,
          exit: 150,
          quantity: 1,
          status: 'CLOSED',
        },
        {
          coin: 'ETH',
          position: Position.LONG,
          entry: 100,
          exit: 150,
          quantity: 2,
          status: 'CLOSED',
        },
      ],
    });

    const result = await service.getPerformanceBreakdown(1, 1);

    expect(result.byCoin.BTC).toEqual({
      totalTrades: 2,
      winningTrades: 1,
      losingTrades: 1,
      breakevenTrades: 0,
      winRate: 50,
      totalRealizedPnl: 50,
      averagePnl: 25,
    });

    expect(result.byPosition.LONG).toEqual({
      totalTrades: 2,
      winningTrades: 2,
      losingTrades: 0,
      breakevenTrades: 0,
      winRate: 100,
      totalRealizedPnl: 200,
      averagePnl: 100,
    });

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
});