import { IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';  

export class CloseTradeDto {
    @IsNumber()
    @Min(0.00000001)
    @ApiProperty({
        description: 'The exit price for the trade',
        example: 55000.0,
        type: 'number',
    })
    exit!: number;
}