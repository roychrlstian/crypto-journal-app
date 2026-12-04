import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateTradeDto } from './dto/create-trades.dto';
import { UpdateTradeDto } from './dto/update-trade.dto';
import { PrismaService } from '../prisma/prisma.service';
import { TradesPaginationDto } from './dto/pagination.dto';
import { Prisma } from '../generated/prisma/client';
import { calculateRealizedPnl } from './pnl.util';
import { calculateRiskReward } from '../portfolio/risk-reward.util';
import { DateFilterDto } from '../common/dto/date-filter.dto';
import { buildDateFilter } from '../common/utils/date-filter.util';
import { PinoLogger } from 'nestjs-pino';

@Injectable()
export class TradesService {
  
  constructor(
    private readonly logger: PinoLogger, 
    private readonly prisma: PrismaService
  ) {
    this.logger.setContext(TradesService.name);
  }

  async createTrade(createTradeDto: CreateTradeDto, userId: number) {
    this.logger.info(`Creating trade for user: ${userId}`);
    const portfolio = await this.prisma.portfolio.findFirst({
      where: {
        id: createTradeDto.portfolioId,
        userId,
      },
    });

    if (!portfolio) {
      this.logger.warn(`Trade creation failed: portfolio ${createTradeDto.portfolioId} not found for user ${userId}`);
      throw new NotFoundException('Portfolio not found');
    }

    const createdTrade = await this.prisma.$transaction(async (tx) => {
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
        this.logger.warn(`Trade creation failed: insufficient balance or portfolio ${createTradeDto.portfolioId} unavailable for user ${userId}`);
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

    this.logger.info(`Trade ${createdTrade.id} created in portfolio ${createTradeDto.portfolioId} for user ${userId}`);

    return createdTrade;
  }

  async getTrades(query: TradesPaginationDto, userId: number) {
    this.logger.info(`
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
    this.logger.info(`Fetching trade by ID: ${id} for user: ${userId}`);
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
    this.logger.info(`Deleting trade ID: ${id} for user: ${userId}`);
    await this.verifyTradeOwnership(id, userId);

    return this.prisma.trade.delete({ where: { id } });
  }

  async updateTrade(id: number, updateTradeDto: UpdateTradeDto, userId: number) {
    this.logger.info(`Updating trade ID: ${id} for user: ${userId}`);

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
    const trade = await this.verifyTradeOwnership(id, userId);

    if (trade.status !== 'OPEN') {
      this.logger.warn(`Trade closure failed: trade ${id} is already closed for user ${userId}`);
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
          closedAt: new Date(),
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

    this.logger.info(`Trade ${id} closed in portfolio ${trade.portfolioId} for user ${userId}`);

    return closedTrade;
  }

  async getStatistics(userId: number, dateFilter: DateFilterDto = {}) {
    this.logger.info(`Fetching trade statistics for user: ${userId}`);

    const dateRange =
      dateFilter.startDate || dateFilter.endDate
        ? {
            closedAt: buildDateFilter(
              dateFilter.startDate,
              dateFilter.endDate,
            ),
          }
        : {};

    const[closedTrades, openTradesCount] = await Promise.all([
      this.prisma.trade.findMany({
        where: {
          status: 'CLOSED',
          portfolio: {
            userId,
          },
          ...dateRange,
        },
      }),
      this.prisma.trade.count({
        where: {
          status: 'OPEN',
          portfolio: {
            userId: userId,
          },
          ...dateRange,
        },
      }),
    ]);

    if (closedTrades.length === 0 && openTradesCount === 0) {
      this.logger.warn(`No trades found for user: ${userId}`);
      throw new NotFoundException('No trades found');
    }

    let totalPnl = 0;
    let winSum = 0;
    let lossSum = 0;
    let winningTradesCount = 0;
    let losingTradesCount = 0;
    let breakevenTradesCount = 0;
    let bestTrade: (typeof closedTrades[number] & { realizedPnl: number }) | null = null;
    let worstTrade: (typeof closedTrades[number] & { realizedPnl: number }) | null = null;

    for (const trade of closedTrades) {
      const realizedPnl = calculateRealizedPnl({
        position: trade.position,
        entry: trade.entry,
        exit: trade.exit,
        quantity: trade.quantity,
      });

      const withPnl = { ...trade, realizedPnl };
      totalPnl += realizedPnl;

      if (realizedPnl > 0) {
        winSum += realizedPnl;
        winningTradesCount++;
        if (bestTrade === null || realizedPnl > bestTrade.realizedPnl) {
          bestTrade = withPnl;
        }
      } else if (realizedPnl < 0) {
        lossSum += realizedPnl;
        losingTradesCount++;
        if (!worstTrade || realizedPnl < worstTrade.realizedPnl) {
          worstTrade = withPnl;
        }
      } else {
        breakevenTradesCount++;
      }
    }

    const closedTradesCount = closedTrades.length;
    const round = (num: number) => Math.round(num * 100) / 100;

    const totalRealizedPnl = round(totalPnl);
    const totalTrades = closedTradesCount + openTradesCount;
    const averageWinningPnl = winningTradesCount > 0 ? round(winSum / winningTradesCount) : 0;
    const averageLosingPnl = losingTradesCount > 0 ? round(lossSum / losingTradesCount) : 0;
    const winRate = closedTradesCount > 0 ? round((winningTradesCount / closedTradesCount) * 100) : 0;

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
