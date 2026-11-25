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
import { TradesService } from './trades.service';
import { CreateTradeDto } from './dto/create-trades.dto';
import { UpdateTradeDto } from './dto/update-trade.dto';
import { JwtAuthGuard } from '../auth/jwt.auth-guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { TradesPaginationDto } from './dto/pagination.dto';
import { CloseTradeDto } from './dto/close-trade.dto';
import { DateFilterDto } from '../common/dto/date-filter.dto';

@Controller('trades')
@UseGuards(JwtAuthGuard)
export class TradesController {
  constructor(private readonly tradesService: TradesService) {}

  @Post()
  createTrade(
    @Body() createTradeDto: CreateTradeDto,
    @CurrentUser('userId') userId: number,
  ) {
    return this.tradesService.createTrade(createTradeDto, userId);
  }

  @Get()
  getTrades(
    @Query() query: TradesPaginationDto,
    @CurrentUser('userId') userId: number,
  ) {
    return this.tradesService.getTrades(query, userId);
  }

  @Get('statistics')
  getStatistics(
    @CurrentUser('userId') userId: number,
    @Query() dateFilter: DateFilterDto,
  ) {
    return this.tradesService.getStatistics(userId, dateFilter);
  }

  @Get(':id')
  getTradeById(@Param('id', ParseIntPipe) id: number, @CurrentUser('userId') userId: number) {
    return this.tradesService.getTradeById(id, userId);
  }

  @Delete(':id')
  deleteTrades(@Param('id', ParseIntPipe) id: number, @CurrentUser('userId') userId: number) {
    return this.tradesService.deleteTrade(id, userId);
  }

  @Patch(':id')
  updateTrades(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTradeDto: UpdateTradeDto,
    @CurrentUser('userId') userId: number,
  ) {
    return this.tradesService.updateTrade(id, updateTradeDto, userId);
  }

  @Patch(':id/close')
  closeTrade(
    @Param('id', ParseIntPipe) id: number,
    @Body() closeTradeDto: CloseTradeDto,
    @CurrentUser('userId') userId: number,
  ) {
    return this.tradesService.closeTrade(id, closeTradeDto.exit, userId);
  }
}
