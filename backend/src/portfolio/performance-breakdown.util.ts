import { Position } from "../generated/prisma/enums";

interface TradesInput {
    coin: string,
    position: Position,
    realizedPnl: number,
}

export function calculatePerformanceBreakdown(trades: TradesInput[]) {
    const byCoin = new Map<string, {
        totalTrades: number,
        winningTrades: number,
        losingTrades: number,
        breakevenTrades: number,
        winRate: number,
        totalRealizedPnl: number,
        averagePnl: number,
        }>();
    const byPosition = new Map<Position, {
        totalTrades: number,
        winningTrades: number,
        losingTrades: number,
        breakevenTrades: number,
        winRate: number,
        totalRealizedPnl: number,
        averagePnl: number,
        }>();

    for (const trade of trades) {
        if (!Number.isFinite(trade.realizedPnl)) {
            throw new Error("Invalid realizedPnl value. Must be a finite number.");
        }

        if (!byCoin.has(trade.coin)) {
            byCoin.set(trade.coin, {
                totalTrades: 0,
                winningTrades: 0,
                losingTrades: 0,
                breakevenTrades: 0,
                winRate: 0,
                totalRealizedPnl: 0,
                averagePnl: 0
            });
        }

        const current = byCoin.get(trade.coin)!;
        current.totalTrades++;
        if (trade.realizedPnl > 0) {
            current.winningTrades++;
        }else if (trade.realizedPnl < 0) {
            current.losingTrades++;
        }else if (trade.realizedPnl === 0) {
            current.breakevenTrades++;
        }

        current.totalRealizedPnl += trade.realizedPnl;

        if(!byPosition.has(trade.position)) {
            byPosition.set(trade.position, {
                totalTrades: 0,
                winningTrades: 0,
                losingTrades: 0,
                breakevenTrades: 0,
                winRate: 0,
                totalRealizedPnl: 0,
                averagePnl: 0
            });
        }

        const currentPosition = byPosition.get(trade.position)!;
        currentPosition.totalTrades++;
        if (trade.realizedPnl > 0) {
            currentPosition.winningTrades++;
        }else if (trade.realizedPnl < 0) {
            currentPosition.losingTrades++;
        }else if (trade.realizedPnl === 0) {
            currentPosition.breakevenTrades++;
        }

        currentPosition.totalRealizedPnl += trade.realizedPnl;
    }

    for (const data of byCoin.values()) {
        data.winRate = data.totalTrades > 0 ? Number((data.winningTrades / data.totalTrades * 100).toFixed(2)) : 0;
        data.averagePnl = data.totalTrades > 0 ? data.totalRealizedPnl / data.totalTrades : 0;
    }

    for (const data of byPosition.values()) {
        data.winRate = data.totalTrades > 0 ? Number((data.winningTrades / data.totalTrades * 100).toFixed(2)) : 0;
        data.averagePnl = data.totalTrades > 0 ? data.totalRealizedPnl / data.totalTrades : 0;
    }



    return {
        byCoin: Object.fromEntries(byCoin),
        byPosition: Object.fromEntries(byPosition),
    }
}