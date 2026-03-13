import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Query,
  Request,
  UseGuards,
  Param,
} from '@nestjs/common';
import { MenuService } from './menu.service';
import { ApiTags, ApiParam, ApiOperation } from '@nestjs/swagger';
import { CreateMenuDto } from './dto/create-menu.dto';
import type { AuthenticatedRequest } from 'src/common/interfaces/auth-request.interface';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Permissions } from 'src/common/decorators/permissions.decorator';
import { FindMenuListDto } from './dto/find-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';

@Controller('menu')
@ApiTags('菜单权限模块')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  @Post('getInfo')
  @ApiOperation({ summary: '获取路由' })
  async getInfo(@Request() req: AuthenticatedRequest) {
    return await this.menuService.getInfo(req);
  }

  @Get('list')
  @ApiOperation({ summary: '菜单管理-查询' })
  @ApiParam({ name: 'findMenuListDto', type: FindMenuListDto })
  async getMenuList(
    @Query() findMenuListDto: FindMenuListDto,
    @Request() req: AuthenticatedRequest,
  ) {
    return await this.menuService.findMenuList(findMenuListDto, req);
  }

  @Post('createMenu')
  @Permissions('system:menu:add')
  @ApiOperation({ summary: '菜单管理-新增' })
  @ApiParam({ name: 'createMenuDto', type: CreateMenuDto })
  async createMenu(@Body() createMenuDto: CreateMenuDto) {
    return await this.menuService.createMenu(createMenuDto);
  }

  @Put('updateMenu')
  @Permissions('system:menu:edit')
  @ApiOperation({ summary: '菜单管理-更新' })
  @ApiParam({ name: 'updateMenuDto', type: UpdateMenuDto })
  async updateMenu(@Body() updateMenuDto: UpdateMenuDto) {
    return this.menuService.updateMenu(updateMenuDto);
  }

  @Delete('deleteMenu/:menuIds')
  @Permissions('system:menu:edit')
  @ApiOperation({ summary: '菜单管理-删除' })
  // Param 方式传参只能是 string 类型
  async deleteMenu(@Param('menuId') menuIds: string) {
    // 转换为 number[]
    return this.menuService.deleteMenu(menuIds.split(',').map(Number));
  }

  @Post('test')
  @UseGuards(PermissionsGuard)
  @Permissions('sys:menu:list')
  test() {
    return 'success';
  }
}
