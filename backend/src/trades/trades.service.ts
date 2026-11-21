import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CreateTradeDto } from './dto/create-trades.dto';
import { UpdateTradeDto } from './dto/update-trade.dto';
import { PrismaService } from '../prisma/prisma.service';
import { TradesPaginationDto } from './dto/pagination.dto';
import { Prisma } from '../generated/prisma/client';
import { calculateRealizedPnl } from './pnl.util';
import { calculateRiskReward } from '../portfolio/risk-reward.util';

@Injectable()
export class TradesService {
  private readonly logger = new Logger(TradesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async createTrade(createTradeDto: CreateTradeDto, userId: number) {
    this.logger.log(`
      Creating trade for user: ${userId} in portfolio: ${createTradeDto.portfolioId}
      `);

    const portfolio = await this.prisma.portfolio.findUnique({
      where: {
        id: createTradeDto.portfolioId,
      },
    });

    if (!portfolio) {
      throw new NotFoundException('Portfolio not found');
    }

    if (portfolio.userId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to create a trade in this portfolio',
      );
    }

    const createTrade = await this.prisma.$transaction(async (tx) => {
    const requiredCapital = createTradeDto.entry * createTradeDto.quantity;

      const result = await tx.portfolio.updateMany({
        where: {
          id: createTradeDto.portfolioId,
          userId,
          balance: {
            gte: requiredCapital,
          },
        },
        data: {
          balance: {
            decrement: requiredCapital,
          },
        },
      });

      if (result.count === 0) {
        this.logger.warn(`
          Insufficient balance in portfolio: ${createTradeDto.portfolioId} for user: ${userId}
          `);
        throw new BadRequestException('Insufficient portfolio balance');
      }

      return tx.trade.create({
        data: {
          coin: createTradeDto.coin,
          position: createTradeDto.position ?? 'LONG',
          entry: createTradeDto.entry,
          quantity: createTradeDto.quantity,
          status: 'OPEN',
          exit: null,
          portfolioId: createTradeDto.portfolioId,
        },
      });
    });

    this.logger.log(`
      Trade created for user: ${userId} in portfolio: ${createTradeDto.portfolioId}
      `);

    return createTrade;
  }

  async getTrades(query: TradesPaginationDto, userId: number) {
    this.logger.log(`
      Fetching trades for user: ${userId} with query: ${JSON.stringify(query)}
      `);

    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;
    const { coin, status, sort = 'desc' } = query;

    const whereClause: Prisma.TradeWhereInput = {
      portfolio: {
        userId: userId,
      },
    };

    if (coin) {
      whereClause.coin = coin;
    }

    if (status) {
      whereClause.status = status;
    }

    const [total, trades] = await this.prisma.$transaction([
      this.prisma.trade.count({ where: whereClause }),
      this.prisma.trade.findMany({
        where: whereClause,
        orderBy: { createdAt: sort || 'desc' },
        skip: skip,
        take: limit,
      }),
    ]);

    const tradesWithPnl = trades.map((trade) => {
      const realizedPnl =
        trade.status === 'CLOSED'
          ? calculateRealizedPnl({
              position: trade.position,
              entry: trade.entry,
              exit: trade.exit,
              quantity: trade.quantity,
            }) : null;

      const riskReward = 
        trade.stopLoss != null && trade.takeProfit != null
          ? calculateRiskReward({
              position: trade.position,
              entry: trade.entry,
              stopLoss: trade.stopLoss,
              takeProfit: trade.takeProfit,
            }) : null;

      return { ...trade, realizedPnl, riskReward };
    });

    if (total === 0) {
      this.logger.warn(`No trades found for user: ${userId}`);
      throw new NotFoundException('No trades found');
    }

    if (trades.length === 0) {
      this.logger.warn(`
        No trades found for user: ${userId} on page ${page} with limit ${limit}
        `);
      throw new NotFoundException(
        `No trades found for page ${page} with limit ${limit}`,
      );
    }

    return {
      data: tradesWithPnl,
      meta: {
        totalItems: total,
        itemsPerPage: limit,
        currentPage: page,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getTradeById(id: number, userId: number) {
    this.logger.log(`Fetching trade by ID: ${id} for user: ${userId}`);
    const { portfolio, ...trade } = await this.verifyTradeOwnership(id, userId);
    void portfolio;
    
    const realizedPnl =
      trade.status === 'CLOSED'
        ? calculateRealizedPnl({
            position: trade.position,
            entry: trade.entry,
            exit: trade.exit,
            quantity: trade.quantity,
          })
        : null;
    
    const riskReward = 
      trade.stopLoss != null && trade.takeProfit != null
        ? calculateRiskReward({
            position: trade.position,
            entry: trade.entry,
            stopLoss: trade.stopLoss,
            takeProfit: trade.takeProfit,
          }) : null;

    return { ...trade, realizedPnl, riskReward };
  }

  async deleteTrade(id: number, userId: number) {
    this.logger.log(`Deleting trade ID: ${id} for user: ${userId}`);
    await this.verifyTradeOwnership(id, userId);

    return this.prisma.trade.delete({ where: { id } });
  }

  async updateTrade(id: number, updateTradeDto: UpdateTradeDto, userId: number) {
    this.logger.log(`Updating trade ID: ${id} for user: ${userId}`);

    const trade = await this.verifyTradeOwnership(id, userId);

    if (trade.status === 'OPEN' && updateTradeDto.exit !== undefined) {
      throw new BadRequestException(
        'Use the close trade operation to set an exit price',
      );
    }

    const updatedTrade = await this.prisma.trade.update({
      where: { id },
      data: updateTradeDto,
    });

    const realizedPnl =
      updatedTrade.status === 'CLOSED'
        ? calculateRealizedPnl({
            position: updatedTrade.position,
            entry: updatedTrade.entry,
            exit: updatedTrade.exit,
            quantity: updatedTrade.quantity,
          })
        : null;

    const riskReward = 
      updatedTrade.stopLoss != null && updatedTrade.takeProfit != null
        ? calculateRiskReward({
            position: updatedTrade.position,
            entry: updatedTrade.entry,
            stopLoss: updatedTrade.stopLoss,
            takeProfit: updatedTrade.takeProfit,
          }) : null;

    return { ...updatedTrade, realizedPnl, riskReward };
  }

  async closeTrade(id: number, exit: number, userId: number) {
    this.logger.log(`Closing trade ID: ${id} for user: ${userId}`);

    const trade = await this.verifyTradeOwnership(id, userId);

    if (trade.status !== 'OPEN') {
      throw new BadRequestException('Trade is already closed');
    }

    const closedTrade = await this.prisma.$transaction(async (tx) => {
      const reservedCapital = trade.entry * trade.quantity;

      const realizedPnl = calculateRealizedPnl({
        position: trade.position,
        entry: trade.entry,
        exit,
        quantity: trade.quantity,
      });

      const amountToReturn = reservedCapital + realizedPnl;
      
      const result = await tx.trade.updateMany({
        where: {
          id,
          status: 'OPEN',
          portfolio: {
            userId,
          },
        },
        data: {
          exit,
          status: 'CLOSED',
        },
      });

      if (result.count === 0) {
        this.logger.warn(`
          Trade with ID: ${id} for user: ${userId} has already been closed or modified
        `);
        throw new BadRequestException(
          'Trade has already been closed or modified',
        );
      }      

      await tx.portfolio.update({
        where: {
          id: trade.portfolioId,
        },
        data: {
          balance: {
            increment: amountToReturn,
          },
        },
      });

      const closedTrade = await tx.trade.findUniqueOrThrow({
        where: { id },
      });
      
      const riskReward = 
        closedTrade.stopLoss != null && closedTrade.takeProfit != null
          ? calculateRiskReward({
              position: closedTrade.position,
              entry: closedTrade.entry,
              stopLoss: closedTrade.stopLoss,
              takeProfit: closedTrade.takeProfit,
            }) : null;

      return { ...closedTrade, realizedPnl, riskReward };
    });

    return closedTrade;
  }

  async getStatistics(userId: number){
    this.logger.log(`Fetching trade statistics for user: ${userId}`);

    const[closedTrades, totalTrades] = await Promise.all([
      this.prisma.trade.findMany({
        where: {
          status: 'CLOSED',
          portfolio: {
            userId: userId,
          },
        },
      }),
      this.prisma.trade.count({
        where: {
          portfolio: {
            userId: userId,
          },
        },
      }),
    ]);

    this.logger.log(`Total trades for user: ${userId} is ${totalTrades}`);

    const tradesWithPnl = closedTrades.map((trade) => {
      const realizedPnl = calculateRealizedPnl({
        position: trade.position,
        entry: trade.entry,
        exit: trade.exit,
        quantity: trade.quantity,
      });

      return {...trade, realizedPnl};
    });

    const winningTrades = tradesWithPnl.filter((trade) => { return trade.realizedPnl > 0;});
    const losingTrades = tradesWithPnl.filter((trade) => { return trade.realizedPnl < 0;});
    const breakevenTrades = tradesWithPnl.filter((trade) => { return trade.realizedPnl === 0;});

    const winRate = closedTrades.length > 0
      ? Number(((winningTrades.length / closedTrades.length)*100).toFixed(2)) 
      : 0;
    const totalRealizedPnl = tradesWithPnl.length > 0 
      ? Number(tradesWithPnl.reduce((pnl, trade) => pnl + trade.realizedPnl, 0).toFixed(2)) 
      : 0;
    const averageWinningPnl = winningTrades.length > 0
      ? Number((winningTrades.reduce((pnl, trade) => pnl + trade.realizedPnl, 0) / winningTrades.length).toFixed(2))
      : 0;
    const averageLosingPnl = losingTrades.length > 0
      ? Number((losingTrades.reduce((pnl, trade) => pnl + trade.realizedPnl, 0) / losingTrades.length).toFixed(2))
      : 0;
    const bestTrade = winningTrades.length > 0
     ? winningTrades.reduce((best, trade) => trade.realizedPnl > best.realizedPnl ? trade : best, winningTrades[0])
     : null;
    const worstTrade = losingTrades.length > 0
     ? losingTrades.reduce((worst, trade) => trade.realizedPnl < worst.realizedPnl ? trade : worst, losingTrades[0])
     : null;

    const closedTradesCount = closedTrades.length > 0 ? closedTrades.length : 0;
    const openTradesCount = (totalTrades - closedTradesCount) > 0 ? (totalTrades - closedTradesCount) : 0;
    const winningTradesCount = winningTrades.length > 0 ? winningTrades.length : 0;
    const losingTradesCount = losingTrades.length > 0 ? losingTrades.length : 0;
    const breakevenTradesCount = breakevenTrades.length > 0 ? breakevenTrades.length : 0;

    return {
      totalRealizedPnl,
      averageWinningPnl,
      averageLosingPnl,
      winRate,
      totalTrades,
      bestTrade,
      worstTrade,
      closedTradesCount,
      openTradesCount,
      winningTradesCount,
      losingTradesCount,
      breakevenTradesCount,
    };    
  }

//VERIFY TRADE OWNERSHIP FUNCTION
  private async verifyTradeOwnership(tradeId: number, userId: number) {
    const trade = await this.prisma.trade.findUnique({
      where: { id: tradeId },
      include: { portfolio: true },
    });

    if (!trade) {
      this.logger.warn(`
        Trade with ID: ${tradeId} not found for user: ${userId}
        `);
      throw new NotFoundException('Trade not found');
    }

    if (trade.portfolio.userId !== userId) {
      this.logger.warn(`
        User: ${userId} is not the owner of trade: ${tradeId}
        `);
      throw new ForbiddenException(
        'You do not have permission to access this trade',
      );
    }

    return trade;
  }
}
