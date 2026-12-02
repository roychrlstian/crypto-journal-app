import { ApiProperty } from '@nestjs/swagger';
import { ResponseBestWorstDto } from '../../trades/dto/response-best-worst.dto';
import { Position, TradeStatus } from '../../generated/prisma/enums';

export class ResponsePortfolioDto {
  @ApiProperty({ example: 1 }) id!: number;
  @ApiProperty({ example: 'Long-term BTC' }) name!: string;
  @ApiProperty({ example: 10000 }) balance!: number;
  @ApiProperty({ example: 10000 }) initialBalance!: number;
  @ApiProperty({ example: 1 }) userId!: number;
  @ApiProperty({ example: '2026-12-01T00:00:00.000Z', format: 'date-time' }) createdAt!: Date;
}

export class ResponsePortfolioSnapshotDto {
  @ApiProperty({ example: 1 }) id!: number;
  @ApiProperty({ example: 1 }) portfolioId!: number;
  @ApiProperty({ example: 9500 }) balance!: number;
  @ApiProperty({ example: 500 }) investedCapital!: number;
  @ApiProperty({ example: 10000 }) equity!: number;
  @ApiProperty({ example: '2026-12-01T00:00:00.000Z', format: 'date-time' }) snapshotDate!: Date;
  @ApiProperty({ example: '2026-12-01T00:00:00.000Z', format: 'date-time' }) createdAt!: Date;
}

export class ResponsePortfolioStatsDto {
  @ApiProperty({ example: 1 }) portfolioId!: number;
  @ApiProperty({ example: 'Long-term BTC' }) name!: string;
  @ApiProperty({ example: 20 }) totalTrades!: number;
  @ApiProperty({ example: 5 }) openTrades!: number;
  @ApiProperty({ example: 15 }) closedTrades!: number;
  @ApiProperty({ example: 1250.5 }) totalProfitLoss!: number;
}

export class ResponsePortfolioPerformanceDto {
  @ApiProperty({ example: 10000 }) initialBalance!: number;
  @ApiProperty({ example: 10500 }) currentBalance!: number;
  @ApiProperty({ example: 750 }) totalRealizedPnl!: number;
  @ApiProperty({ example: 250 }) totalInvestedCapital!: number;
  @ApiProperty({ example: 7.5 }) performancePercentage!: number;
  @ApiProperty({ example: 10750 }) totalEquity!: number;
  @ApiProperty({ example: 8 }) winningTrades!: number;
  @ApiProperty({ example: 5 }) losingTrades!: number;
  @ApiProperty({ example: 2 }) breakevenTrades!: number;
  @ApiProperty({ example: 53.33 }) winRate!: number;
  @ApiProperty({ example: 150 }) averageWinningPnl!: number;
  @ApiProperty({ example: -90 }) averageLosingPnl!: number;
  @ApiProperty({ 
      description: 'Highest realized PnL among closed trades',
      type: ResponseBestWorstDto,
      nullable: true,
      example: {
      id: 1,
      coin: 'BTC',
      position: Position.LONG,
      entry: 50000,
      exit: 55000,
      quantity: 0.05,
      status: TradeStatus.CLOSED,
      realizedPnl: 250,
     },
  })
  bestTrade!: object | null;
  @ApiProperty({ 
      description: 'Lowest realized PnL among closed trades',
      type: ResponseBestWorstDto,
      nullable: true,
      example: {
      id: 1,
      coin: 'BTC',
      position: Position.LONG,
      entry: 50000,
      exit: 55000,
      quantity: 0.05,
      status: TradeStatus.CLOSED,
      realizedPnl: 250,
     },
  })
  worstTrade!: object | null;
}

export class ResponsePortfolioDrawdownDto {
  @ApiProperty({ example: 12000 }) peakEquity!: number;
  @ApiProperty({ example: 500 }) currentDrawdown!: number;
  @ApiProperty({ example: 4.17 }) currentDrawdownPercentage!: number;
  @ApiProperty({ example: 1000 }) maxDrawdown!: number;
  @ApiProperty({ example: 8.33 }) maxDrawdownPercentage!: number;
}

export class ResponsePortfolioExpectancyDto {
  @ApiProperty({ example: 20 }) totalClosedTrades!: number;
  @ApiProperty({ example: 12 }) winningTrades!: number;
  @ApiProperty({ example: 6 }) losingTrades!: number;
  @ApiProperty({ example: 2 }) breakevenTrades!: number;
  @ApiProperty({ example: 60 }) winRate!: number;
  @ApiProperty({ example: 125 }) averageWinningPnl!: number;
  @ApiProperty({ example: -75 }) averageLosingPnl!: number;
  @ApiProperty({ example: 45 }) expectancy!: number;
  @ApiProperty({ example: 1500 }) grossProfit!: number;
  @ApiProperty({ example: 450 }) grossLoss!: number;
  @ApiProperty({ example: 3, nullable: true }) profitFactor!: number | null;
}

export class ResponsePortfolioBreakdownItemDto {
  @ApiProperty({ example: 10 }) totalTrades!: number;
  @ApiProperty({ example: 6 }) winningTrades!: number;
  @ApiProperty({ example: 3 }) losingTrades!: number;
  @ApiProperty({ example: 1 }) breakevenTrades!: number;
  @ApiProperty({ example: 60 }) winRate!: number;
  @ApiProperty({ example: 500 }) totalRealizedPnl!: number;
  @ApiProperty({ example: 50 }) averagePnl!: number;
}

export class ResponsePortfolioPerformanceBreakdownDto {
  @ApiProperty({ description: 'Breakdown keyed by coin symbol', type: 'object', additionalProperties: { $ref: '#/components/schemas/ResponsePortfolioBreakdownItemDto' } })
  byCoin!: Record<string, ResponsePortfolioBreakdownItemDto>;
  @ApiProperty({ description: 'Breakdown keyed by position (LONG or SHORT)', type: 'object', additionalProperties: { $ref: '#/components/schemas/ResponsePortfolioBreakdownItemDto' } })
  byPosition!: Record<string, ResponsePortfolioBreakdownItemDto>;
}
