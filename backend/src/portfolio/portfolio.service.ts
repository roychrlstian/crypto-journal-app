import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreatePortfolioDto } from './dto/create-portfolio.dto';
import { UpdatePortfolioDto } from './dto/update-portfolio.dto';
import { PrismaService } from '../prisma/prisma.service';
import { calculateRealizedPnl } from '../trades/pnl.util';
import { calculateDrawdown } from './drawdown.util';
import { calculateExpectancy } from './expectancy.util';
import { calculatePerformanceBreakdown } from './performance-breakdown.util';
import { DateFilterDto } from '../common/dto/date-filter.dto';
import { buildDateFilter } from '../common/utils/date-filter.util';
import { PinoLogger } from 'nestjs-pino';

@Injectable()
export class PortfolioService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly logger: PinoLogger,
  ) {
    this.logger.setContext(PortfolioService.name);
  }

  async createPortfolio(
    createPortfolioDto: CreatePortfolioDto,
    userId: number,
  ) {
    if (createPortfolioDto.balance <= 0 || createPortfolioDto.initialBalance <= 0) {
      this.logger.warn(`Portfolio creation failed for user: ${userId} - Balance and initial balance must be greater than zero`);
      throw new ConflictException(
        `Balance and initial balance must be greater than zero`,
      );
    }

    this.logger.info(`Creating portfolio for user: ${userId}`);

    const existingPortfolio = await this.prisma.portfolio.findFirst({
      where: {
        name: createPortfolioDto.name,
        userId: userId,
      },
    });

    if (existingPortfolio) {
      this.logger.warn(`
        Portfolio creation failed for user: ${userId} - Portfolio with name ${createPortfolioDto.name} already exists
        `);
      throw new ConflictException(
        `Portfolio with name ${createPortfolioDto.name} already exists`,
      );
    }

    const portfolio = await this.prisma.portfolio.create({
      data: {
        name: createPortfolioDto.name,
        balance: createPortfolioDto.balance,
        initialBalance: createPortfolioDto.initialBalance,
        userId: userId,
      },
    });
    this.logger.info(`Portfolio created for user: ${userId}`);

    return portfolio;
  }

  async findAll(userId: number) {
    this.logger.info(`Fetching portfolios for user: ${userId}`);
    
    const portfolios = await this.prisma.portfolio.findMany({
      where: { userId },
    });

    if (!portfolios || portfolios.length === 0) {
      this.logger.warn(`No portfolios found for user: ${userId}`);
      throw new NotFoundException(`No portfolios found for user ${userId}`);
    }

    return portfolios;
  }

  async getPortfolioById(portfolioId: number, userId: number) {
    this.logger.info(`Fetching portfolio by ID: ${portfolioId} for user: ${userId}`);
    
    const portfolio = await this.prisma.portfolio.findFirst({
      where: {
        id: portfolioId,
        userId: userId,
      },
    });
    
    if (!portfolio) {
      this.logger.warn(`Portfolio ${portfolioId} not found or not owned by user: ${userId}`);
      throw new NotFoundException(`Portfolio ${portfolioId} not found`);
    }

    this.logger.info(`Portfolio ${portfolioId} found for user: ${userId}`);
    return portfolio;
  }

  async updatePortfolio(
    portfolioId: number,
    updatePortfolioDto: UpdatePortfolioDto,
    userId: number,
  ) {
    this.logger.info(`Updating portfolio ID: ${portfolioId} for user: ${userId}`);
    
    const portfolio = await this.getPortfolioById(portfolioId, userId);
    const updatedPortfolio = await this.prisma.portfolio.update({
      where: {
        id: portfolio.id,
        userId,
       },
      data: {
        name: updatePortfolioDto.name,
        balance: updatePortfolioDto.balance,
      },
    });

    this.logger.info(`Portfolio ${portfolioId} updated for user ${userId}`);

    return updatedPortfolio;
  }

  async deletePortfolio(portfolioId: number, userId: number) {
    this.logger.info(`Deleting portfolio ID: ${portfolioId} for user: ${userId}`);

    const portfolio = await this.getPortfolioById(portfolioId, userId);
    const deletedPortfolio = await this.prisma.portfolio.delete({
      where: { 
        id: portfolio.id,
        userId,
      },
    });

    this.logger.info(`Portfolio ${portfolioId} deleted for user ${userId}`);

    return deletedPortfolio;
  }

  async getStats(portfolioId: number, userId: number, dateFilter: DateFilterDto = {}) {
    this.logger.info(`Fetching portfolio stats for user: ${userId}`);

    const dateRange =
      dateFilter.startDate || dateFilter.endDate
        ? {
            closedAt: buildDateFilter(
              dateFilter.startDate,
              dateFilter.endDate,
            ),
          }
        : {};

    const portfolio = await this.prisma.portfolio.findFirst({
      where: { id: portfolioId, userId },
      select: { id: true, name: true },
    });    
    
    if (!portfolio) {
      this.logger.warn(`Portfolio ${portfolioId} not found for user: ${userId}`);
      throw new NotFoundException(`Portfolio with ID ${portfolioId} not found`);
    }
    
    const [closedTrades, openTrades] = await Promise.all([
      this.prisma.trade.findMany({
        where: {
          portfolioId,
          status: 'CLOSED',
          ...dateRange,
        },
        select: { position: true, entry: true, exit: true, quantity: true },
      }),
      this.prisma.trade.count({
        where: { portfolioId, status: 'OPEN' },
      }),
    ]);

    const totalProfitLoss = Number(
      closedTrades
        .reduce((acc, trade) => acc + calculateRealizedPnl(trade), 0)
        .toFixed(2),
    );

    return {
      portfolioId: portfolio.id,
      name: portfolio.name,
      totalTrades: closedTrades.length + openTrades,
      openTrades,
      closedTrades: closedTrades.length,
      totalProfitLoss,
    };
  }

  async getPerformance(portfolioId: number, userId: number, dateFilter: DateFilterDto = {}) {
    this.logger.info(`Fetching portfolio performance for user: ${userId}`);

    const dateRange =
      dateFilter.startDate || dateFilter.endDate
        ? {
            closedAt: buildDateFilter(
              dateFilter.startDate,
              dateFilter.endDate,
            ),
          }
        : {};
    
    const portfolio = await this.prisma.portfolio.findFirst({
      where: { id: portfolioId, userId },
    });


    if (!portfolio) {
      this.logger.warn(`Portfolio ${portfolioId} not found for user: ${userId}`);
      throw new NotFoundException(`Portfolio with ID ${portfolioId} not found`);
    }

    const [closedTrades, openTrades] = await Promise.all([
      this.prisma.trade.findMany({
        where: {
          portfolioId,
          status: 'CLOSED',
          ...dateRange,
        },
      }),
      this.prisma.trade.findMany({
        where: { portfolioId, status: 'OPEN' },
        select: { entry: true, quantity: true },
      }),
    ]);

    let totalPnl = 0;
    let winSum = 0;
    let lossSum = 0;
    let winningTrades = 0;
    let losingTrades = 0;
    let breakevenTrades = 0;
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
        winningTrades++;
        winSum += realizedPnl;
        if (!bestTrade || realizedPnl > bestTrade.realizedPnl) bestTrade = withPnl;
      } else if (realizedPnl < 0) {
        losingTrades++;
        lossSum += realizedPnl;
        if (!worstTrade || realizedPnl < worstTrade.realizedPnl) worstTrade = withPnl;
      } else {
        breakevenTrades++;
      }
    }

    const round = (n: number) => Number(n.toFixed(2));

    const initialBalance = round(Number(portfolio.initialBalance));
    const currentBalance = round(Number(portfolio.balance));
    const totalInvestedCapital = round(
      openTrades.reduce((acc, t) => acc + Number(t.entry) * Number(t.quantity), 0),
    );
    const totalEquity = round(currentBalance + totalInvestedCapital);
    const closedCount = closedTrades.length;

    return {
      initialBalance,
      currentBalance,
      totalRealizedPnl: round(totalPnl),
      totalInvestedCapital,
      performancePercentage: initialBalance > 0
        ? round(((totalEquity - initialBalance) / initialBalance) * 100)
        : 0,
      totalEquity,
      winningTrades,
      losingTrades,
      breakevenTrades,
      winRate: closedCount ? round((winningTrades / closedCount) * 100) : 0,
      averageWinningPnl: winningTrades ? round(winSum / winningTrades) : 0,
      averageLosingPnl: losingTrades ? round(lossSum / losingTrades) : 0,
      bestTrade,
      worstTrade,
    };
  }
 
  async createSnapshot(portfolioId: number, userId: number) {
    this.logger.info(`Creating portfolio snapshot for user: ${userId}`);

    const portfolio = await this.prisma.portfolio.findFirst({
      where: {
        userId,
        id: portfolioId,
      },
      include: {
        trades: {
          where: {
            status: 'OPEN',
          },
          select: {
            entry: true,
            quantity: true,
          },
        },
      },
    });

    if (!portfolio) {
      this.logger.warn(`Portfolio ${portfolioId} not found for user: ${userId}`);
      throw new NotFoundException(`Portfolio with ID ${portfolioId} not found`);
    }

    const balance = Number(portfolio.balance.toFixed(2));
    const investedCapital = Number(portfolio.trades.reduce((total, trade) => {
        return total + trade.entry * trade.quantity;
      }, 0).toFixed(2)
    );
    const equity = Number((balance + investedCapital).toFixed(2));
    const snapshotDate = new Date();
    snapshotDate.setUTCHours(0, 0, 0, 0);

    return this.prisma.portfolioSnapshot.upsert({
      where: {
        portfolioId_snapshotDate: {
          portfolioId,
          snapshotDate,
        }
      },
      update: {
        balance,
        investedCapital,
        equity,
      },
      create: {
        portfolioId,
        balance,
        investedCapital,
        equity,
        snapshotDate,
      }
    });
  }

  async getEquityCurve(portfolioId: number, userId: number) {
    this.logger.info(`Fetching portfolio equity curve for user: ${userId}`);

    const portfolio = await this.getPortfolioById(portfolioId, userId);

    const snapshots = await this.prisma.portfolioSnapshot.findMany({
      where: {
        portfolioId: portfolio.id,
      },
      orderBy: {
        snapshotDate: 'asc',
      },
    });

    return snapshots;
  }

  async getDrawdown(portfolioId: number, userId: number) {
    this.logger.info(`Fetching portfolio drawdown for user: ${userId}`);

    const portfolio = await this.getPortfolioById(portfolioId, userId);

    const snapshots = await this.prisma.portfolioSnapshot.findMany({
      where: {
        portfolioId: portfolio.id,
      },
      orderBy: {
        snapshotDate: 'asc',
      },
    });

    return calculateDrawdown(snapshots);
  }

  async getExpectancy(portfolioId: number, userId: number, dateFilter: DateFilterDto = {}) {
    this.logger.info(`Fetching portfolio expectancy for user: ${userId}`);

    const portfolio = await this.getPortfolioById(portfolioId, userId);

    const closedTrades = await this.prisma.trade.findMany({
      where: {
        portfolioId: portfolio.id,
        status: 'CLOSED',
        ...(dateFilter.startDate || dateFilter.endDate
          ? {
            closedAt: buildDateFilter(dateFilter.startDate, dateFilter.endDate),
          } : {}),
      },
      select: {
        position: true,
        entry: true,
        exit: true,
        quantity: true,
      },
    });

    const pnls = closedTrades.map((trade) => {
      return calculateRealizedPnl({
        position: trade.position,
        entry: trade.entry,
        exit: trade.exit,
        quantity: trade.quantity,
      });
    });

    const expectancy = calculateExpectancy(pnls);

    return expectancy;
  }

  async getPerformanceBreakdown(portfolioId: number, userId: number, dateFilter: DateFilterDto = {}) {
    this.logger.info(`Fetching portfolio performance breakdown for user: ${userId}`);

    const portfolio = await this.prisma.portfolio.findFirst({
      where: {
        userId,
        id: portfolioId,
      },
      include: {
        trades: {
          where: {
            status: 'CLOSED',
            ...(dateFilter.startDate || dateFilter.endDate ? {
              closedAt: buildDateFilter(dateFilter.startDate, dateFilter.endDate),
            } : {}),
          },
        },
      },
    });

    if (!portfolio) {
      throw new NotFoundException('Portfolio not found');
    }

    const tradesWithPnls = portfolio.trades.map((trade) => {
      return {
        coin: trade.coin,
        position: trade.position,
        realizedPnl: calculateRealizedPnl({
          position: trade.position,
          entry: trade.entry,
          exit: trade.exit,
          quantity: trade.quantity,
          }),
      };
    });

    return calculatePerformanceBreakdown(tradesWithPnls);
  }
}
