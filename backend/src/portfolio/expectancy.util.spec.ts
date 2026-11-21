import { calculateExpectancy } from './expectancy.util';

describe('calculateExpectancy', () => {
  it('should calculate correct metrics for mixed trades', () => {
    const result = calculateExpectancy([200, 100, -100, -200, 300]);

    expect(result).toEqual({
      totalClosedTrades: 5,
      winningTrades: 3,
      losingTrades: 2,
      breakevenTrades: 0,
      winRate: 60,
      averageWinningPnl: 200,
      averageLosingPnl: -150,
      expectancy: 60,
      grossProfit: 600,
      grossLoss: 300,
      profitFactor: 2,
    });
  });

  it('should return null profit factor for all winners', () => {
    const result = calculateExpectancy([100, 200, 300]);

    expect(result).toEqual({
      totalClosedTrades: 3,
      winningTrades: 3,
      losingTrades: 0,
      breakevenTrades: 0,
      winRate: 100,
      averageWinningPnl: 200,
      averageLosingPnl: 0,
      expectancy: 200,
      grossProfit: 600,
      grossLoss: 0,
      profitFactor: null,
    });
  });

  it('should calculate correct expectancy for all losers', () => {
    const result = calculateExpectancy([-100, -200, -300]);

    expect(result).toEqual({
      totalClosedTrades: 3,
      winningTrades: 0,
      losingTrades: 3,
      breakevenTrades: 0,
      winRate: 0,
      averageWinningPnl: 0,
      averageLosingPnl: -200,
      expectancy: -200,
      grossProfit: 0,
      grossLoss: 600,
      profitFactor: 0,
    });
  });

  it('should return zero expectancy for all breakeven trades', () => {
    const result = calculateExpectancy([0, 0, 0]);

    expect(result).toEqual({
      totalClosedTrades: 3,
      winningTrades: 0,
      losingTrades: 0,
      breakevenTrades: 3,
      winRate: 0,
      averageWinningPnl: 0,
      averageLosingPnl: 0,
      expectancy: 0,
      grossProfit: 0,
      grossLoss: 0,
      profitFactor: null,
    });
  });

  it('should safely return zero or null metrics for empty trades', () => {
    const result = calculateExpectancy([]);

    expect(result).toEqual({
      totalClosedTrades: 0,
      winningTrades: 0,
      losingTrades: 0,
      breakevenTrades: 0,
      winRate: 0,
      averageWinningPnl: 0,
      averageLosingPnl: 0,
      expectancy: 0,
      grossProfit: 0,
      grossLoss: 0,
      profitFactor: null,
    });
  });
});

