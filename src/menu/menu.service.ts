import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Menu } from './entities/menu.entity';
import { User } from 'src/user/entities/user.entity';
import { CreateMenuDto } from './dto/create-menu.dto';
import { ApiException } from 'src/common/filters/http-exception/api.exception';
import { ApiErrorCode } from 'src/common/enums/api-error-code.enum';
import { convertToTree } from 'src/utils/tree';
import { CacheService } from 'src/cache/cache.service';
import { filterPermissions } from 'src/utils/filterPermissions';
import { rolesToMenus } from 'src/utils/rolesToMenus';
import { FindMenuListDto } from './dto/find-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import {
  JwtPayload,
  AuthenticatedRequest,
} from 'src/common/interfaces/auth-request.interface';

@Injectable()
export class MenuService {
  constructor(
    @InjectRepository(Menu)
    private readonly menuRepository: Repository<Menu>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    private cacheService: CacheService,
  ) {}

  async createMenu(createMenuDto: CreateMenuDto) {
    try {
      await this.menuRepository.save(createMenuDto);
      return '新增菜单成功';
    } catch {
      throw new ApiException('新增菜单失败', ApiErrorCode.COMMON_CODE);
    }
  }

  async getInfo(req: AuthenticatedRequest) {
    // user.guard 中注入的解析后的 JWTToken 的 user
    const { user } = req;
    // 根据关联关系通过 user 查询 user 下的菜单和角色
    const userList = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.roles', 'role')
      .leftJoinAndSelect('role.menus', 'menu')
      .where({ id: user.sub })
      .orderBy('menu.order_num', 'ASC')
      .getOne();

    // 是否为超级管理员，是则返回所有菜单，否则返回用户关联的菜单
    const isAdmin = userList?.roles?.find((item) => item.role_name === 'admin');
    let routers: Menu[] = [];
    let permissions: string[] = [];
    if (isAdmin) {
      routers = await this.menuRepository.find({
        order: {
          order_num: 'ASC',
        },
        where: {
          status: 1,
        },
      });
      // 获取菜单所拥有的权限
      permissions = filterPermissions(routers);
      // 存储当前用户的权限
      await this.cacheService.set(
        `permissions_${user.sub}`,
        permissions,
        undefined,
      );
      return {
        routers: convertToTree(routers),
        permissions,
      };
    }

    routers = rolesToMenus(userList?.roles);
    permissions = filterPermissions(routers);
    await this.cacheService.set(`permissions_${user.sub}`, permissions, 7200);
    return {
      routers: convertToTree(routers),
      permissions,
    };
  }

  async getUser(user: JwtPayload, condition?: FindMenuListDto) {
    try {
      const queryBuilder = this.userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.roles', 'role')
        .leftJoinAndSelect('role.menus', 'menu')
        .where({ id: user.sub });

      if (condition?.title) {
        // 根据菜单 title 模糊查询
        queryBuilder.andWhere('menu.title LIKE :title', {
          title: `%${condition.title}%`,
        });
      }
      if (condition?.status) {
        // 根据菜单 status 查询
        queryBuilder.andWhere('menu.status = :status', {
          status: condition.status,
        });
      }

      queryBuilder.orderBy('menu.order_num', 'ASC');
      const userInfo = await queryBuilder.getOne();
      return userInfo;
    } catch {
      throw new ApiException('查询用户信息失败', ApiErrorCode.COMMON_CODE);
    }
  }

  // 查询菜单列表
  async findMenuList(
    findMenuListDto: FindMenuListDto,
    req: AuthenticatedRequest,
  ) {
    const { user } = req;

    // 根据关联关系通过 user 查询 user 下的菜单和角色，并根据 findMenuListDto 条件查询，条件字段为空默认匹配所有
    const userList = await this.getUser(user, findMenuListDto);
    const menuList = rolesToMenus(userList?.roles);
    const treeMenuList = convertToTree(menuList);
    // 是否显示树形菜单，没有传 title 且菜单状态为开启的时候才显示树形菜单
    const isShowTreeMenu =
      !findMenuListDto.title && findMenuListDto.status === 1;
    return isShowTreeMenu ? treeMenuList : menuList;
  }

  // 修改菜单
  async updateMenu(updateMenuDto: UpdateMenuDto) {
    try {
      await this.menuRepository.update(updateMenuDto.id, updateMenuDto);
      return '更新菜单成功';
    } catch {
      throw new ApiException('更新菜单失败', ApiErrorCode.FAIL);
    }
  }

  // 删除菜单
  async deleteMenu(ids: number[]) {
    try {
      await this.menuRepository.delete(ids);
      return '删除菜单成功';
    } catch {
      throw new ApiException('删除菜单失败', ApiErrorCode.FAIL);
    }
  }
}
