import { ApiProperty } from '@nestjs/swagger';

export class ResponseAuthUserDto {
  @ApiProperty({ example: 1 }) userId!: number;
  @ApiProperty({ example: 'trader@example.com' }) email!: string;
}

export class ResponseRegisteredUserDto {
  @ApiProperty({ example: 1 }) id!: number;
  @ApiProperty({ example: 'trader@example.com' }) email!: string;
  @ApiProperty({ example: '2026-12-01T00:00:00.000Z', format: 'date-time' }) createdAt!: Date;
}

export class ResponseLoginDto {
  @ApiProperty({ description: 'JWT access token', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }) accessToken!: string;
}

export class ResponseCurrentUserDto {
  @ApiProperty({ example: 1 }) userId!: number;
  @ApiProperty({ example: 'trader@example.com' }) email!: string;
}
