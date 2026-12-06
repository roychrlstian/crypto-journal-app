import { Controller, Get, Body, Query } from '@nestjs/common';
import { MarketService } from './market.service';
import { CoinPriceDto } from './dto/coin-price.dto';

@Controller('market')
export class MarketController {
  constructor(private readonly marketService: MarketService) {}

  @Get('price')
  async getCoinPrice(
    @Query() query: CoinPriceDto,
  ) {
    return await this.marketService.getCoinPrice(query.coin);
  }

}