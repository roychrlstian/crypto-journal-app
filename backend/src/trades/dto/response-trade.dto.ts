import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Position, TradeStatus } from '../../generated/prisma/enums';

export class ResponseTradeDto {
  @ApiProperty({ 
    description: 'The ID of the trade',
    example: 1,
    type: 'number',
  })
  id!: number;

  @ApiProperty({ 
    description: 'The coin symbol for the trade (e.g., BTC, ETH)', 
    example: 'BTC',
    type: 'string',
  })
  coin!: string;

  @ApiPropertyOptional({ 
    description: 'The position type for the trade',
    enum: Position,
    example: Position.LONG,
  })
  position!: Position;

  @ApiProperty({ 
    description: 'The entry price for the trade',
    example: 50000.0,
    type: 'number',
  })
  entry!: number;

  @ApiPropertyOptional({ 
    description: 'The exit price for the trade',
    example: 55000.0,
    type: 'number',
    nullable: true,
  })
  exit?: number | null;

  @ApiPropertyOptional({ 
    description: 'The stop loss price for the trade',
    example: 45000.0,
    type: 'number',
    nullable: true,
  })
  stopLoss?: number | null;

  @ApiPropertyOptional({ 
    description: 'The take profit price for the trade',
    example: 55000.0,
    type: 'number',
    nullable: true,
  })
  takeProfit?: number | null;

  @ApiProperty({ 
    description: 'The quantity of the coin for the trade',
    example: 1.0,
    type: 'number',
  })
  quantity!: number;

  @ApiProperty({ 
    description: 'The status of the trade',
    enum: TradeStatus,
    example: TradeStatus.OPEN,
  })
  status!: TradeStatus;

  @ApiProperty({ 
    description: 'The ID of the portfolio associated with the trade',
    example: 1,
    type: 'number',
  })
  portfolioId!: number;

  @ApiProperty({ 
    description: 'The timestamp when the trade was created',
    example: '2026-12-01T00:00:00.000Z',
    type: String,
    format: 'date-time',
  })
  createdAt!: Date;

  @ApiPropertyOptional({ 
    description: 'The timestamp when the trade was closed',
    example: '2026-12-01T01:00:00.000Z',
    type: String,
    format: 'date-time',
    nullable: true,
  })
  closedAt?: Date | null;

  @ApiPropertyOptional({ 
    description: 'The realized profit and loss for the trade',
    example: 5000.0,
    type: 'number',
    nullable: true,
  })
  realizedPnl?: number | null;

  @ApiPropertyOptional({ 
    description: 'The risk-reward ratio for the trade',
    example: 2.0,
    type: 'number',
    nullable: true,
  })
  riskRewardRatio?: number | null;

}
