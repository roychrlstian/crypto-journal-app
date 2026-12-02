import { ApiProperty } from '@nestjs/swagger';
import { ResponseBestWorstDto } from './response-best-worst.dto';
import { Position, TradeStatus } from '../../generated/prisma/browser';

export class ResponseStatisticsDto {
  @ApiProperty({
    description: 'The total realized profit and loss (PnL) from closed trades',
    example: 1500.75,
    type: 'number',
  })
  totalRealizedPnl!: number;

  @ApiProperty({
    description: 'The average profit and loss (PnL) from winning trades',
    example: 150.75,
    type: 'number',
  })
  averageWinningPnl!: number;

  @ApiProperty({
    description: 'The average profit and loss (PnL) from losing trades',
    example: -50.25,
    type: 'number',
  })
  averageLosingPnl!: number;
  
  @ApiProperty({
    description: 'Win rate as a percentage',
    example: 75,
    type: 'number',
  })
  winRate!: number;
  
  @ApiProperty({
    description: 'Total number of trades matching the requested filters',
    example: 100,
    type: 'number',
  })
  totalTrades!: number;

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
  bestTrade!: ResponseBestWorstDto | null;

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
  worstTrade!: ResponseBestWorstDto | null;

  @ApiProperty({
    description: 'The number of closed trades',
    example: 80,
    type: 'number',
  })
  closedTradesCount!: number;

  @ApiProperty({
    description: 'The number of open trades',
    example: 20,
    type: 'number',
  })
  openTradesCount!: number;

  @ApiProperty({
    description: 'The number of winning trades',
    example: 60,
    type: 'number',
  })
  winningTradesCount!: number;

  @ApiProperty({
    description: 'The number of losing trades',
    example: 20,
    type: 'number',
  })
  losingTradesCount!: number;

  @ApiProperty({
    description: 'The number of breakeven trades',
    example: 20,
    type: 'number',
  })
  breakevenTradesCount!: number;
}