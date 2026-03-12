import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Menu } from './entities/menu.entity';
import { User } from 'src/user/entities/user.entity';
import { CreateMenuDto } from './dto/create-menu.dto';
import { ApiException } from 'src/common/filters/http-exception/api.exception';
import { ApiErrorCode } from 'src/common/enums/api-error-code.enum';
import { AuthenticatedRequest } from 'src/common/interfaces/auth-request.interface';
import { Role } from 'src/role/entities/role.entity';
import { convertToTree } from 'src/utils/tree';

@Injectable()
export class MenuService {
  constructor(
    @InjectRepository(Menu)
    private readonly menuRepository: Repository<Menu>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async createMenu(createMenuDto: CreateMenuDto) {
    try {
      await this.menuRepository.save(createMenuDto);
      return '新增菜单成功';
    } catch {
      throw new ApiException('新增菜单失败', ApiErrorCode.COMMON_CODE);
    }
  }

  async getRouters(req: AuthenticatedRequest) {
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

    if (isAdmin) {
      routers = await this.menuRepository.find({
        order: {
          order_num: 'ASC',
        },
        where: {
          status: 1,
        },
      });
      return convertToTree(routers);
    }
    interface MenuMap {
      [key: string]: Menu;
    }

    // 根据 id 去重
    const menus: MenuMap =
      userList?.roles.reduce((mergedMenus: MenuMap, role: Role) => {
        role.menus.forEach((menu) => {
          mergedMenus[menu.id] = menu;
        });
        return mergedMenus;
      }, {}) || {};

    routers = Object.values(menus);
    return convertToTree(routers);
  }
}
