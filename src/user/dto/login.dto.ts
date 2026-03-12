import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, Length, MinLength } from 'class-validator';
export class LoginDto {
  @IsNotEmpty({
    message: '用户名不能为空',
  })
  @ApiProperty({
    example: 'admin',
    description: '用户名',
  })
  username: string;

  @IsNotEmpty({
    message: '密码不能为空',
  })
  @MinLength(6, {
    message: '密码不能少于6位',
  })
  @ApiProperty({
    example: '123456',
    description: '密码',
  })
  password: string;

  @IsNotEmpty({ message: 'id不能为空' })
  @ApiProperty({
    example: 'f04be53f2626bb4ab5e2',
    description: '验证码id',
  })
  id: string;

  @Length(4, 4, { message: '验证码必须为4位' })
  @ApiProperty({
    example: 'A1b2',
    description: '验证码',
  })
  captcha: string;
}
