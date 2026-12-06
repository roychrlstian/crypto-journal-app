import { IsNotEmpty, IsString } from 'class-validator';

export class CoinPriceDto {
  @IsString()
  @IsNotEmpty()
  coin!: string;
}