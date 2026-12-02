import { Controller, UseGuards, Get } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt.auth-guard';
import { DashboardService } from './dashboard.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Dashboard')
@ApiBearerAuth()
@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
    constructor(private readonly dashboardService: DashboardService) {}

    @Get()
    @ApiOperation({ summary: 'Get dashboard summary and recent trades' })
    @ApiOkResponse({ description: 'Dashboard data retrieved successfully.' })
    @ApiResponse({ status: 401, description: 'Unauthorized. Invalid or missing JWT.' })
    getDashboard(@CurrentUser('userId') userId: number)  {
        return this.dashboardService.getDashboard(userId);
    }
}
