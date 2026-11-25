import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
  Query
} from '@nestjs/common';
import { PortfolioService } from './portfolio.service';
import { CreatePortfolioDto } from './dto/create-portfolio.dto';
import { UpdatePortfolioDto } from './dto/update-portfolio.dto';
import { JwtAuthGuard } from '../auth/jwt.auth-guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { DateFilterDto } from '../common/dto/date-filter.dto';

@Controller('portfolio')
@UseGuards(JwtAuthGuard)
export class PortfolioController {
  constructor(private readonly portfolioService: PortfolioService) {}

  @Post()
  create(
    @Body() createPortfolioDto: CreatePortfolioDto,
    @CurrentUser('userId') userId: number,
  ) {
    return this.portfolioService.createPortfolio(createPortfolioDto, userId);
  }

  @Post(':id/snapshot')
  createSnapshot(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
  ) {
    return this.portfolioService.createSnapshot(id, userId);
  }

  @Get()
  getMyPortfolios(
    @CurrentUser('userId') userId: number,
  ) {
    return this.portfolioService.findAll(userId);
  }

  @Get(':id/stats')
  getStats(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
    @Query() dateFilter: DateFilterDto,
  ) {
    return this.portfolioService.getStats(id, userId, dateFilter);
  }

  @Get(':id/performance')
  getPerformance(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
    @Query() dateFilter: DateFilterDto,
  ) {
    return this.portfolioService.getPerformance(id, userId, dateFilter);
  }

  @Get(':id/equity-curve')
  getEquityCurve(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
  ) {
    return this.portfolioService.getEquityCurve(id, userId);
  }

  @Get(':id/drawdown')
  getDrawdown(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
  ) {
    return this.portfolioService.getDrawdown(id, userId);
  }

  @Get(':id/expectancy')
  getExpectancy(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
    @Query() dateFilter: DateFilterDto,
  ) {
    return this.portfolioService.getExpectancy(id, userId, dateFilter);
  }

  @Get(':id/performance-breakdown')
  getPerformanceBreakdown(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
    @Query() dateFilter: DateFilterDto,
  ) {
    return this.portfolioService.getPerformanceBreakdown(id, userId, dateFilter);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
  ) {
    return this.portfolioService.getPortfolioById(id, userId);
  }

  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
  ) {
    return this.portfolioService.deletePortfolio(id, userId);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePortfolioDto: UpdatePortfolioDto,
    @CurrentUser('userId') userId: number,
  ) {
    return this.portfolioService.updatePortfolio(
      id,
      updatePortfolioDto,
      userId,
    );
  }
}
