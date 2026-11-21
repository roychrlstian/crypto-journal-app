export function calculateExpectancy(pnls: number[]) {
  const totalClosedTrades = pnls.length;
  const winningPnl = pnls.filter((pnl) => pnl > 0).reduce((sum, pnl) => sum + pnl, 0);
  const losingPnl = pnls.filter((pnl) => pnl < 0).reduce((sum, pnl) => sum + pnl, 0);
  const winningTrades = pnls.filter((pnl) => pnl > 0).length;
  const breakevenTrades = pnls.filter((pnl) => pnl === 0).length;
  const losingTrades = pnls.filter((pnl) => pnl < 0).length;
  const winRate = totalClosedTrades > 0 ? winningTrades / totalClosedTrades : 0;
  const averageWinningPnl =
    Number((winningTrades > 0 ? winningPnl / winningTrades : 0).toFixed(2));
  const averageLosingPnl =
    Number((losingTrades > 0 ? losingPnl / losingTrades : 0).toFixed(2));
  const expectancy = Number((winRate * averageWinningPnl + (1 - winRate) * averageLosingPnl).toFixed(2));
  const grossProfit = winningPnl;
  const grossLoss = Math.abs(losingPnl);
  const profitFactor = grossLoss !== 0 ? Number((grossProfit / grossLoss).toFixed(2)) : null;

  return {
    totalClosedTrades,
    winningTrades,
    losingTrades,
    breakevenTrades,
    winRate: Number((winRate * 100).toFixed(2)),
    averageWinningPnl,
    averageLosingPnl,
    expectancy,
    grossProfit,
    grossLoss,
    profitFactor,
  };
}