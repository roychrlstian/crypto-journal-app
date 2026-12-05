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
import {
  ApiExtraModels,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  ResponsePortfolioBreakdownItemDto,
  ResponsePortfolioDrawdownDto,
  ResponsePortfolioExpectancyDto,
  ResponsePortfolioPerformanceBreakdownDto,
  ResponsePortfolioPerformanceDto,
  ResponsePortfolioSnapshotDto,
  ResponsePortfolioStatsDto,
  ResponsePortfolioDto,
} from './dto/response-portfolio.dto';

@ApiTags('Portfolio')
@ApiBearerAuth()
@Controller('portfolio')
@UseGuards(JwtAuthGuard)
export class PortfolioController {
  constructor(private readonly portfolioService: PortfolioService) {}

  @Post()
  @ApiOperation({ summary: 'Create a portfolio' })
  @ApiCreatedResponse({ description: 'Portfolio created successfully.', type: ResponsePortfolioDto })
  @ApiResponse({ status: 400, description: 'Invalid portfolio data.' })
  @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing JWT.' })
  create(
    @Body() createPortfolioDto: CreatePortfolioDto,
    @CurrentUser('userId') userId: number,
  ) {
    return this.portfolioService.createPortfolio(createPortfolioDto, userId);
  }

  @Post(':id/snapshot')
  @ApiOperation({ summary: 'Create or update today’s portfolio snapshot' })
  @ApiCreatedResponse({ description: 'Portfolio snapshot created successfully.', type: ResponsePortfolioSnapshotDto })
  @ApiResponse({ status: 404, description: 'Portfolio not found.' })
  @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing JWT.' })
  createSnapshot(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
  ) {
    return this.portfolioService.createSnapshot(id, userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all portfolios for the current user' })
  @ApiOkResponse({ description: 'Portfolios retrieved successfully.', type: ResponsePortfolioDto, isArray: true })
  @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing JWT.' })
  getMyPortfolios(
    @CurrentUser('userId') userId: number,
  ) {
    return this.portfolioService.findAll(userId);
  }

  @Get(':id/stats')
  @ApiOperation({ summary: 'Get portfolio trade statistics' })
  @ApiOkResponse({ description: 'Portfolio statistics retrieved successfully.', type: ResponsePortfolioStatsDto })
  @ApiResponse({ status: 400, description: 'Invalid date filter.' })
  @ApiResponse({ status: 404, description: 'Portfolio not found.' })
  @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing JWT.' })
  getStats(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
    @Query() dateFilter: DateFilterDto,
  ) {
    return this.portfolioService.getStats(id, userId, dateFilter);
  }

  @Get(':id/performance')
  @ApiOperation({ summary: 'Get portfolio performance metrics' })
  @ApiOkResponse({ description: 'Portfolio performance retrieved successfully.', type: ResponsePortfolioPerformanceDto })
  @ApiResponse({ status: 400, description: 'Invalid date filter.' })
  @ApiResponse({ status: 404, description: 'Portfolio not found.' })
  @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing JWT.' })
  getPerformance(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
    @Query() dateFilter: DateFilterDto,
  ) {
    return this.portfolioService.getPerformance(id, userId, dateFilter);
  }

  @Get(':id/equity-curve')
  @ApiOperation({ summary: 'Get the portfolio equity curve' })
  @ApiOkResponse({ description: 'Portfolio equity curve retrieved successfully.', type: ResponsePortfolioSnapshotDto, isArray: true })
  @ApiResponse({ status: 404, description: 'Portfolio not found.' })
  @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing JWT.' })
  getEquityCurve(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
  ) {
    return this.portfolioService.getEquityCurve(id, userId);
  }

  @Get(':id/drawdown')
  @ApiOperation({ summary: 'Get portfolio drawdown history' })
  @ApiOkResponse({ description: 'Portfolio drawdown retrieved successfully.', type: ResponsePortfolioDrawdownDto })
  @ApiResponse({ status: 404, description: 'Portfolio not found.' })
  @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing JWT.' })
  getDrawdown(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
  ) {
    return this.portfolioService.getDrawdown(id, userId);
  }

  @Get(':id/expectancy')
  @ApiOperation({ summary: 'Get portfolio trade expectancy' })
  @ApiOkResponse({ description: 'Portfolio expectancy retrieved successfully.', type: ResponsePortfolioExpectancyDto })
  @ApiResponse({ status: 400, description: 'Invalid date filter.' })
  @ApiResponse({ status: 404, description: 'Portfolio not found.' })
  @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing JWT.' })
  getExpectancy(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
    @Query() dateFilter: DateFilterDto,
  ) {
    return this.portfolioService.getExpectancy(id, userId, dateFilter);
  }

  @Get(':id/performance-breakdown')
  @ApiOperation({ summary: 'Get portfolio performance breakdown by coin and position' })
  @ApiExtraModels(ResponsePortfolioBreakdownItemDto)
  @ApiOkResponse({ description: 'Portfolio performance breakdown retrieved successfully.', type: ResponsePortfolioPerformanceBreakdownDto })
  @ApiResponse({ status: 400, description: 'Invalid date filter.' })
  @ApiResponse({ status: 404, description: 'Portfolio not found.' })
  @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing JWT.' })
  getPerformanceBreakdown(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
    @Query() dateFilter: DateFilterDto,
  ) {
    return this.portfolioService.getPerformanceBreakdown(id, userId, dateFilter);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a portfolio by ID' })
  @ApiOkResponse({ description: 'Portfolio retrieved successfully.', type: ResponsePortfolioDto })
  @ApiResponse({ status: 404, description: 'Portfolio not found.' })
  @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing JWT.' })
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
  ) {
    return this.portfolioService.getPortfolioById(id, userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a portfolio by ID' })
  @ApiOkResponse({ description: 'Portfolio deleted successfully.', type: ResponsePortfolioDto })
  @ApiResponse({ status: 404, description: 'Portfolio not found.' })
  @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing JWT.' })
  remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('userId') userId: number,
  ) {
    return this.portfolioService.deletePortfolio(id, userId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a portfolio by ID' })
  @ApiOkResponse({ description: 'Portfolio updated successfully.', type: ResponsePortfolioDto })
  @ApiResponse({ status: 400, description: 'Invalid portfolio data.' })
  @ApiResponse({ status: 404, description: 'Portfolio not found.' })
  @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing JWT.' })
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
