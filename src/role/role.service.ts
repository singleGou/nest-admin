import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Role } from './entities/role.entity';
import { Menu } from 'src/menu/entities/menu.entity';
import { CreateRoleDto } from './dto/create-role.dto';
import { ApiException } from 'src/common/filters/http-exception/api.exception';
import { ApiErrorCode } from 'src/common/enums/api-error-code.enum';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,

    @InjectRepository(Menu)
    private readonly menuRepository: Repository<Menu>,
  ) {}

  async create(createRoleDto: CreateRoleDto) {
    const row = await this.roleRepository.findOne({
      where: { role_name: createRoleDto.role_name },
    });
    if (row) {
      throw new ApiException('角色已存在', ApiErrorCode.COMMON_CODE);
    }
    const newRole = new Role();
    if (createRoleDto.menu_ids?.length) {
      // 查询包含 menu_ids 的菜单列表
      const menuList = await this.menuRepository.find({
        where: {
          id: In(createRoleDto.menu_ids),
        },
      });
      // 赋值给 newRole（插入表中之后就会在关系表中生成对应关系）
      newRole.menus = menuList;
    }
    try {
      await this.roleRepository.save({ ...newRole, ...createRoleDto });
      return 'success';
    } catch {
      throw new ApiException('系统异常', ApiErrorCode.FAIL);
    }
  }
}
