import { ApiProperty } from '@nestjs/swagger';
import { Position, TradeStatus } from '../../generated/prisma/enums';

export class ResponseBestWorstDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'BTC' })
  coin!: string;

  @ApiProperty({ enum: Position, example: Position.LONG })
  position!: Position;

  @ApiProperty({ example: 50000 })
  entry!: number;

  @ApiProperty({ example: 55000, nullable: true })
  exit!: number | null;

  @ApiProperty({ example: 0.05 })
  quantity!: number;

  @ApiProperty({ enum: TradeStatus, example: TradeStatus.CLOSED })
  status!: TradeStatus;

  @ApiProperty({ example: 250 })
  realizedPnl!: number;
}