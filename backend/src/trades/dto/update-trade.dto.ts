import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsNotEmpty,
  Min,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Position } from '../../generated/prisma/browser';

export class UpdateTradeDto {
  @IsOptional()
  @IsString()
  @ApiPropertyOptional({
    description: 'The cryptocurrency symbol',
    example: 'BTC',
  })
  @IsNotEmpty()
  coin?: string;

  @IsOptional()
  @IsEnum(Position)
  @ApiPropertyOptional({
    description: 'The position type for the trade',
    enum: Position,
    example: Position.LONG,
  })
  position?: Position;

  @IsOptional()
  @IsNumber()
  @Min(0.00000001)
  @ApiPropertyOptional({
    description: 'The entry price for the trade',
    example: 50000.0,
  })
  entry?: number;

  @IsOptional()
  @IsNumber()
  @Min(0.00000001)
  @ApiPropertyOptional({
    description: 'The exit price for the trade',
    example: 55000.0,
  })
  exit?: number;

  @IsOptional()
  @IsNumber()
  @Min(0.00000001)
  @ApiPropertyOptional({
    description: 'The stop loss price for the trade',
    example: 45000.0,
  })
  stopLoss?: number;

  @IsOptional()
  @IsNumber()
  @Min(0.00000001)
  @ApiPropertyOptional({
    description: 'The take profit price for the trade',
    example: 55000.0,
  })
  takeProfit?: number;

  @IsOptional()
  @IsNumber()
  @Min(0.00000001)
  @ApiPropertyOptional({
    description: 'The quantity of the coin for the trade',
    example: 1.0,
  })
  quantity?: number;
}
