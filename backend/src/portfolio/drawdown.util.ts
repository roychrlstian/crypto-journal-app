interface snapshot {
  balance: number;
  investedCapital: number;
  equity: number;
  snapshotDate: Date;
}

export function calculateDrawdown(snapshots: snapshot[]) {
    let peakEquity = snapshots[0]?.equity ?? 0;
    let currentDrawdown = 0;
    let currentDrawdownPercentage = 0;
    let maxDrawdown = 0;
    let maxDrawdownPercentage = 0;

    for (const snapshot of snapshots) {
      if (snapshot.equity > peakEquity) {
        peakEquity = snapshot.equity;
      }

      currentDrawdown = peakEquity - snapshot.equity;
      currentDrawdownPercentage = peakEquity > 0 ? (currentDrawdown / peakEquity) * 100 : 0;

      if (currentDrawdown > maxDrawdown) {
        maxDrawdown = currentDrawdown;
      }

      if (currentDrawdownPercentage > maxDrawdownPercentage) {
        maxDrawdownPercentage = currentDrawdownPercentage;
      }
    }

    return {
    peakEquity,
    currentDrawdown,
    currentDrawdownPercentage,
    maxDrawdown,
    maxDrawdownPercentage
  }
}