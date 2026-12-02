import { 
  IsNumber,
  IsString,
  IsNotEmpty,
  Min,
  IsOptional,
  IsEnum,
  IsInt
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Position } from '../../generated/prisma/browser';

export class CreateTradeDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ 
    description: 'The coin symbol for the trade (e.g., BTC, ETH)', 
    example: 'BTC',
    type: 'string',
  })
  coin!: string;

  @IsNumber({ allowInfinity: false, allowNaN: false })
  @Min(0.00000001)
  @ApiProperty({ 
    description: 'The entry price for the trade',
    example: 50000.0,
    type: 'number',
  })
  entry!: number;

  @IsOptional()
  @IsEnum(Position)
  @ApiPropertyOptional({ 
    description: 'The position type for the trade',
    enum: Position,
    default: Position.LONG,
    example: Position.LONG,
  })
  position?: Position;

  @IsOptional()
  @IsNumber({ allowInfinity: false, allowNaN: false })
  @Min(0.00000001)
  @ApiPropertyOptional({ 
    description: 'The stop loss price for the trade',
    example: 45000.0,
    type: 'number',
  })
  stopLoss?: number;

  @IsOptional()
  @IsNumber({ allowInfinity: false, allowNaN: false })
  @Min(0.00000001)
  @ApiPropertyOptional({ 
    description: 'The take profit price for the trade',
    example: 55000.0,
    type: 'number',
  })
  takeProfit?: number;

  @IsNumber({ allowInfinity: false, allowNaN: false })
  @Min(0.00000001)
  @ApiProperty({ 
    description: 'The quantity of the coin for the trade',
    example: 1.0,
    type: 'number',
  })
  quantity!: number;

  @IsInt()
  @Min(1)
  @ApiProperty({ 
    description: 'The ID of the portfolio associated with the trade',
    example: 1,
    type: 'number',
  })
  portfolioId!: number;
}
