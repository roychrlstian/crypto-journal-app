import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({ description: 'Account email address', example: 'trader@example.com' })
  email!: string;

  @IsNotEmpty()
  @MinLength(8)
  @ApiProperty({ description: 'Account password (at least 8 characters)', minLength: 8, example: 'strongPassword123' })
  password!: string;
}
