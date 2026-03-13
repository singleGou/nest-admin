import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional } from 'class-validator';

export class CreateMenuDto {
  @IsNotEmpty({ message: '菜单名不能为空' })
  @ApiProperty({ description: '菜单名' })
  title: string;

  @ApiProperty({
    example: 1,
    required: false,
  })
  order_num: number;

  @IsOptional()
  @ApiProperty({
    example: 1,
  })
  parent_id?: number;

  @ApiProperty({
    example: 1,
  })
  menu_type: number;

  @ApiProperty({
    example: 'home',
  })
  icon: string;

  @IsOptional()
  @ApiProperty({
    example: 'AA/BB',
    required: false,
  })
  component?: string;

  @IsNotEmpty({ message: '路由不能为空' })
  @ApiProperty({
    example: 'BB',
  })
  path: string;

  @ApiProperty({
    example: 101,
  })
  create_by: number;

  @IsOptional()
  @ApiProperty({
    example: 'sys:post:list',
    required: false,
  })
  permission?: string;
}
