import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';

import { RoleService } from './role.service';
import { Permissions } from 'src/common/decorators/permissions.decorator';

import { CreateRoleDto } from './dto/create-role.dto';
import { FindRoleListDto } from './dto/find-role..dto';
import { UpdateRoleDto } from './dto/update-role.dto';

@Controller('role')
@ApiTags('角色模块')
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Post('createRole')
  @Permissions('system:role:create')
  @ApiOperation({ summary: '角色管理-新增' })
  @ApiParam({
    name: 'createRoleDto',
    type: CreateRoleDto,
  })
  createRole(@Body() createRoleDto: CreateRoleDto) {
    return this.roleService.create(createRoleDto);
  }

  @Get('findRoleList')
  @Permissions('system:role:list')
  @ApiOperation({ summary: '角色管理-查询' })
  @ApiParam({
    name: 'findRoleDto',
    type: FindRoleListDto,
  })
  findRoleList(@Query() findRoleListDto: FindRoleListDto) {
    return this.roleService.findRoleList(findRoleListDto);
  }

  @Put('updateRole')
  @Permissions('system:role:edit')
  @ApiOperation({ summary: '角色管理-更新' })
  @ApiParam({ name: 'updateRoleDto', type: UpdateRoleDto })
  async updateRole(@Body() updateRoleDto: UpdateRoleDto) {
    return this.roleService.updateRole(updateRoleDto);
  }

  @Delete('deleteRole/:roleId')
  @Permissions('system:role:delete')
  @ApiOperation({ summary: '角色管理-删除' })
  @ApiParam({ name: 'roleId', description: '角色id' })
  async deleteRole(@Param('roleId') roleId: string) {
    return this.roleService.deleteRole(+roleId);
  }
}
