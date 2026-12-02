import { IsString, IsNumber, IsNotEmpty, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePortfolioDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Portfolio name', example: 'Long-term BTC' })
  name!: string;

  @IsNumber()
  @Min(0)
  @ApiProperty({ description: 'Current available portfolio balance', example: 10000, minimum: 0 })
  balance!: number;

  @IsNumber()
  @Min(0)
  @ApiProperty({ description: 'Starting portfolio balance', example: 10000, minimum: 0 })
  initialBalance!: number;
}
