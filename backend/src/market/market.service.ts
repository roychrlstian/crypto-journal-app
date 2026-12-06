import { Injectable, BadGatewayException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PinoLogger } from 'nestjs-pino';

@Injectable()
export class MarketService {
  constructor(
    private readonly configService: ConfigService,
    private readonly logger: PinoLogger,
  ) {}
  
  async getCoinPrice(coin: string) {
    this.logger.info(`Fetching price for coin: ${coin} from CoinGecko API...`);

    const apiKey = this.configService.getOrThrow<string>('COINGECKO_API_KEY');
    
    const params = new URLSearchParams({
      ids: coin,
      vs_currencies: 'usd',
    });
    
    const apiUrl = `https://api.coingecko.com/api/v3/simple/price?${params}`;

    const response = await fetch(apiUrl, {
      headers: {
        'x-cg-demo-api-key': apiKey,
      },
    });

    if (!response.ok) {
      this.logger.error(`Failed to fetch coin price: ${response.statusText}`);
      throw new BadGatewayException(`Failed to fetch coin price: ${response.statusText}`);
    }

    const data = await response.json();

    if (!data || !data[coin]) {
      this.logger.warn(`Coin price not found for: ${coin}`);
      throw new NotFoundException(`Coin price not found for: ${coin}`);
    }

    this.logger.info(`Coin price fetched successfully for: ${coin}`);

    return data;
  }

}
