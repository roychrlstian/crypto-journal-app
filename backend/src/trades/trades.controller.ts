import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Delete,
  Patch,
  UseGuards,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiOkResponse,
  ApiCreatedResponse,
} from '@nestjs/swagger';
import { TradesService } from './trades.service';
import { CreateTradeDto } from './dto/create-trades.dto';
import { UpdateTradeDto } from './dto/update-trade.dto';
import { JwtAuthGuard } from '../auth/jwt.auth-guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { TradesPaginationDto } from './dto/pagination.dto';
import { CloseTradeDto } from './dto/close-trade.dto';
import { DateFilterDto } from '../common/dto/date-filter.dto';
import { ResponseTradeDto } from './dto/response-trade.dto';
import { ResponseStatisticsDto } from './dto/response-statistics.dto';

@ApiTags('Trades')
@ApiBearerAuth()
@Controller('trades')
@UseGuards(JwtAuthGuard)
export class TradesController {
  constructor(private readonly tradesService: TradesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new trade' })
  @ApiCreatedResponse({
    description: 'Trade created successfully.',
    type: ResponseTradeDto,
  })
  @ApiResponse({ status: 404, description: 'Portfolio not found' })
  @ApiResponse({ status: 403, description: 'You do not have permission to access this portfolio.' })
  @ApiResponse({ status: 400, description: 'Insufficient portfolio balance' })
  @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing JWT.' })
  createTrade(
    @Body() createTradeDto: CreateTradeDto,
    @CurrentUser('userId') userId: number,
  ) {
    return this.tradesService.createTrade(createTradeDto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all trades with optional filters and pagination' })
  @ApiOkResponse({
    description: 'Trades retrieved successfully.',
    type: ResponseTradeDto,
    isArray: true,
  })
  @ApiResponse({ status: 404, description: 'No trades found' })
  @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing JWT.' })
  getTrades(
    @Query() query: TradesPaginationDto,
    @CurrentUser('userId') userId: number,
  ) {
    return this.tradesService.getTrades(query, userId);
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get trade statistics with optional date filters' })
  @ApiOkResponse({
    description: 'Statistics retrieved successfully.',
    type: ResponseStatisticsDto,
  })
  @ApiResponse({ status: 404, description: 'No trades found' })
  @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing JWT.' })
  getStatistics(
    @CurrentUser('userId') userId: number,
    @Query() dateFilter: DateFilterDto,
  ) {
    return this.tradesService.getStatistics(userId, dateFilter);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a trade by its ID' })
  @ApiOkResponse({
    description: 'Trade retrieved successfully.',
    type: ResponseTradeDto,
  })
  @ApiResponse({ status: 404, description: 'Trade not found' })
  @ApiResponse({ status: 403, description: 'You do not have permission to access this trade' })
  @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing JWT.' })
  
  getTradeById(@Param('id', ParseIntPipe) id: number, @CurrentUser('userId') userId: number) {
    return this.tradesService.getTradeById(id, userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a trade by its ID' })
  @ApiOkResponse({
    description: 'Trade deleted successfully.',
    type: ResponseTradeDto,
  })
  @ApiResponse({ status: 404, description: 'Trade not found' })
  @ApiResponse({ status: 403, description: 'You do not have permission to delete this trade' })
  @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing JWT.' })
  deleteTrade(@Param('id', ParseIntPipe) id: number, @CurrentUser('userId') userId: number) {
    return this.tradesService.deleteTrade(id, userId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a trade by its ID' })
  @ApiOkResponse({
    description: 'Trade updated successfully.',
    type: ResponseTradeDto,
  })
  @ApiResponse({ status: 400, description: 'Use the close trade operation to set an exit price' })
  @ApiResponse({ status: 404, description: 'Trade not found' })
  @ApiResponse({ status: 403, description: 'You do not have permission to update this trade' })
  @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing JWT.' })
  updateTrade(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTradeDto: UpdateTradeDto,
    @CurrentUser('userId') userId: number,
  ) {
    return this.tradesService.updateTrade(id, updateTradeDto, userId);
  }

  @Patch(':id/close')
  @ApiOperation({ summary: 'Close a trade by its ID' })
  @ApiOkResponse({
    description: 'Trade closed successfully.',
    type: ResponseTradeDto,
  })
  @ApiResponse({ status: 404, description: 'Trade not found' })
  @ApiResponse({ status: 403, description: 'You do not have permission to close this trade' })
  @ApiResponse({ status: 400, description: 'Trade is already closed' })
  @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing JWT.' })
  closeTrade(
    @Param('id', ParseIntPipe) id: number,
    @Body() closeTradeDto: CloseTradeDto,
    @CurrentUser('userId') userId: number,
  ) {
    return this.tradesService.closeTrade(id, closeTradeDto.exit, userId);
  }
}
