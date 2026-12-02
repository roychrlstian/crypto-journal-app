import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class UpdatePortfolioDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @ApiPropertyOptional({
    description: 'Portfolio name',
    example: 'Long-term BTC',
  })
  name?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @ApiPropertyOptional({
    description: 'Current available portfolio balance',
    example: 10000,
    minimum: 0,
  })
  balance?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @ApiPropertyOptional({
    description: 'Starting portfolio balance',
    example: 10000,
    minimum: 0,
  })
  initialBalance?: number;
}
