import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class UpdateRoleDto {
  @IsNotEmpty({ message: 'id不可为空' })
  @ApiProperty({
    example: 1,
    description: '角色id',
  })
  id: number;

  @ApiProperty({
    example: '角色名称',
    required: false,
    description: '角色名称',
  })
  role_name?: string;

  @ApiProperty({
    example: '角色描述',
    required: false,
    description: '角色描述',
  })
  description: string;

  @ApiProperty({
    example: 1,
    required: false,
    description: '角色排序',
  })
  order_num: number;
}
