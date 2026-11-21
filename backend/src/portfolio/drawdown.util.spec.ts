import { calculateDrawdown } from './drawdown.util';

const snapshot = (equity: number) => ({
  balance: 0,
  investedCapital: 0,
  equity,
  snapshotDate: new Date('2026-11-20'),
});

describe('calculateDrawdown', () => {
  it('handles an empty snapshots array', () => {
    expect(calculateDrawdown([])).toEqual({
      peakEquity: 0,
      currentDrawdown: 0,
      currentDrawdownPercentage: 0,
      maxDrawdown: 0,
      maxDrawdownPercentage: 0,
    });
  });

  it('handles one snapshot with equity of 1,000', () => {
    expect(calculateDrawdown([snapshot(1000)])).toEqual({
      peakEquity: 1000,
      currentDrawdown: 0,
      currentDrawdownPercentage: 0,
      maxDrawdown: 0,
      maxDrawdownPercentage: 0,
    });
  });

  it('handles increasing equity: 1,000 → 1,200 → 1,500', () => {
    expect(
      calculateDrawdown([snapshot(1000), snapshot(1200), snapshot(1500)]),
    ).toEqual({
      peakEquity: 1500,
      currentDrawdown: 0,
      currentDrawdownPercentage: 0,
      maxDrawdown: 0,
      maxDrawdownPercentage: 0,
    });
  });

  it('handles declining equity: 1,000 → 800 → 600', () => {
    expect(
      calculateDrawdown([snapshot(1000), snapshot(800), snapshot(600)]),
    ).toEqual({
      peakEquity: 1000,
      currentDrawdown: 400,
      currentDrawdownPercentage: 40,
      maxDrawdown: 400,
      maxDrawdownPercentage: 40,
    });
  });

  it('handles mixed equity: 2,000 → 2,500 → 2,200 → 1,750 → 2,300', () => {
    expect(
      calculateDrawdown([
        snapshot(2000),
        snapshot(2500),
        snapshot(2200),
        snapshot(1750),
        snapshot(2300),
      ]),
    ).toEqual({
      peakEquity: 2500,
      currentDrawdown: 200,
      currentDrawdownPercentage: 8,
      maxDrawdown: 750,
      maxDrawdownPercentage: 30,
    });
  });
});
