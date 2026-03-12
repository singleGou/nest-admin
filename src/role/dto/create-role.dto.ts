import { IsArray, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRoleDto {
  @IsNotEmpty({ message: '角色名不可为空' })
  @ApiProperty({
    example: 'admin',
    description: '角色名',
  })
  role_name: string;

  @IsOptional()
  @ApiProperty({
    example: '超级管理员',
    required: false,
    description: '备注',
  })
  remark?: string;

  @IsNotEmpty({ message: '角色状态不可为空' })
  @ApiProperty({
    example: 1,
    description: '角色状态，1表示启用，0表示禁用',
  })
  status: number;

  @IsOptional()
  @IsNumber({}, { each: true, message: 'menu_ids必须是数字数组' })
  @IsArray({
    message: 'menu_ids必须是数组',
  })
  @ApiProperty({
    example: [1],
    required: false,
  })
  menu_ids?: number[];

  @IsNotEmpty({ message: '排序不可为空' })
  @ApiProperty({
    example: 1,
  })
  role_sort: number;

  @IsNotEmpty({ message: '创建人id不可为空' })
  @ApiProperty({
    example: 1,
  })
  create_by: number;

  @IsNotEmpty({ message: '更新人id不可为空' })
  @ApiProperty({
    example: 1,
  })
  update_by: number;
}
