import { IsDateString, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class DateFilterDto {
    @IsOptional()
    @IsDateString({ strict: true })
    @ApiPropertyOptional({ description: 'Inclusive range start (ISO 8601 date/time)', example: '2026-01-01T00:00:00.000Z' })
    startDate?: string;

    @IsOptional()
    @IsDateString({ strict: true })
    @ApiPropertyOptional({ description: 'Inclusive range end (ISO 8601 date/time)', example: '2026-12-31T23:59:59.999Z' })
    endDate?: string;
}
