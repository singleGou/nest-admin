import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  Length,
  MinLength,
  IsOptional,
  IsNumber,
  IsArray,
} from 'class-validator';

export class CreateUserDto {
  @IsNotEmpty({ message: '用户名不能为空' })
  @ApiProperty({
    example: 'admin',
    description: '用户名',
  })
  username: string;

  @IsNotEmpty({ message: '密码不能为空' })
  @MinLength(6, { message: '密码不能少于6位' })
  @ApiProperty({
    example: '123456',
    description: '密码',
  })
  password: string;

  // @IsNotEmpty({ message: 'id不能为空' })
  @IsOptional()
  @ApiProperty({
    example: 'f04be53f2626bb4ab5e2',
    required: false,
    description: 'id',
  })
  id: string;

  // @Length(4, 4, { message: '验证码必须4位' })
  @IsOptional()
  @ApiProperty({
    example: 'aB12',
    required: false,
    description: '验证码',
  })
  captcha: string;

  @IsOptional()
  @IsNumber({}, { each: true, message: 'role_ids必须是数字数组' })
  @IsArray({
    message: 'role_ids必须是数组',
  })
  @ApiProperty({
    example: [1],
    required: false,
  })
  role_ids: number[];
}
