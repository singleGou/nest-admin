import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

export class FindRoleListDto {
  @IsOptional()
  @ApiProperty({
    example: '角色名称',
    required: false,
    description: '角色名称',
  })
  role_name: string;

  @ApiProperty({
    example: 1,
    required: false,
    description: '状态:0禁用,1启用',
  })
  status: number;

  @ApiProperty({
    example: '',
    required: false,
    description: '开始时间',
  })
  begin_time: string;

  @ApiProperty({
    example: '',
    required: false,
    description: '结束时间',
  })
  end_time: string;

  @ApiProperty({
    example: 1,
    required: false,
    description: '当前页',
  })
  page_num: number;

  @ApiProperty({
    example: 10,
    required: false,
    description: '每页条数',
  })
  page_size: number;
}
