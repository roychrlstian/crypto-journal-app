import { IsEmail, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @IsEmail()
  @ApiProperty({ description: 'Account email address', example: 'trader@example.com' })
  email!: string;

  @MinLength(8)
  @ApiProperty({ description: 'Account password (at least 8 characters)', minLength: 8, example: 'strongPassword123' })
  password!: string;
}
