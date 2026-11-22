import { Position } from '../generated/prisma/enums';
import { calculatePerformanceBreakdown } from './performance-breakdown.util';

const trade = (coin: string, position: Position, realizedPnl: number) => ({
  coin,
  position,
  realizedPnl,
});

describe('calculatePerformanceBreakdown', () => {
  it('returns empty objects for an empty trades array', () => {
    const result = calculatePerformanceBreakdown([]);

    expect(result.byCoin).toEqual({});
    expect(result.byPosition).toEqual({});
  });

  it('groups multiple trades belonging to the same coin', () => {
    const result = calculatePerformanceBreakdown([
      trade('BTC', Position.LONG, 100),
      trade('BTC', Position.SHORT, -40),
    ]);

    expect(result.byCoin.BTC).toEqual({
      totalTrades: 2,
      winningTrades: 1,
      losingTrades: 1,
      breakevenTrades: 0,
      winRate: 50,
      totalRealizedPnl: 60,
      averagePnl: 30,
    });
  });

  it('groups trades from multiple coins separately', () => {
    const result = calculatePerformanceBreakdown([
      trade('BTC', Position.LONG, 100),
      trade('ETH', Position.SHORT, -50),
    ]);

    expect(Object.keys(result.byCoin)).toEqual(['BTC', 'ETH']);
    expect(result.byCoin.BTC.totalRealizedPnl).toBe(100);
    expect(result.byCoin.ETH.totalRealizedPnl).toBe(-50);
  });

  it('groups LONG and SHORT positions separately', () => {
    const result = calculatePerformanceBreakdown([
      trade('BTC', Position.LONG, 100),
      trade('ETH', Position.SHORT, -50),
      trade('SOL', Position.SHORT, 20),
    ]);

    expect(result.byPosition.LONG).toEqual({
      totalTrades: 1,
      winningTrades: 1,
      losingTrades: 0,
      breakevenTrades: 0,
      winRate: 100,
      totalRealizedPnl: 100,
      averagePnl: 100,
    });
    expect(result.byPosition.SHORT).toEqual({
      totalTrades: 2,
      winningTrades: 1,
      losingTrades: 1,
      breakevenTrades: 0,
      winRate: 50,
      totalRealizedPnl: -30,
      averagePnl: -15,
    });
  });

  it('counts winning, losing, and breakeven trades', () => {
    const result = calculatePerformanceBreakdown([
      trade('BTC', Position.LONG, 100),
      trade('BTC', Position.LONG, -25),
      trade('BTC', Position.LONG, 0),
    ]);

    expect(result.byCoin.BTC).toEqual({
      totalTrades: 3,
      winningTrades: 1,
      losingTrades: 1,
      breakevenTrades: 1,
      winRate: 33.33,
      totalRealizedPnl: 75,
      averagePnl: 25,
    });
  });

  it('calculates the correct win rate and average P&L', () => {
    const result = calculatePerformanceBreakdown([
      trade('BTC', Position.LONG, 200),
      trade('BTC', Position.LONG, 100),
      trade('BTC', Position.LONG, -100),
      trade('ETH', Position.SHORT, 0),
    ]);

    expect(result.byCoin.BTC.winRate).toBe(66.67);
    expect(result.byCoin.BTC.averagePnl).toBeCloseTo(66.666666, 5);
    expect(result.byPosition.LONG.winRate).toBe(66.67);
    expect(result.byPosition.LONG.averagePnl).toBeCloseTo(66.666666, 5);
    expect(result.byPosition.SHORT.winRate).toBe(0);
    expect(result.byPosition.SHORT.averagePnl).toBe(0);
  });

  it.each([NaN, Infinity, -Infinity])('rejects invalid P&L value %p', (pnl) => {
    expect(() =>
      calculatePerformanceBreakdown([
        trade('BTC', Position.LONG, pnl),
      ]),
    ).toThrow('Invalid realizedPnl value. Must be a finite number.');
  });
});
