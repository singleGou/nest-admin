import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { ApiException } from 'src/common/filters/http-exception/api.exception';
import { ApiErrorCode } from 'src/common/enums/api-error-code.enum';
import { handlePage } from 'src/utils/handlePage';

import { Role } from './entities/role.entity';
import { Menu } from 'src/menu/entities/menu.entity';

import { CreateRoleDto } from './dto/create-role.dto';
import { FindRoleListDto } from './dto/find-role..dto';
import { UpdateRoleDto } from './dto/update-role.dto';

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
      return '新增角色成功';
    } catch {
      throw new ApiException('新增角色失败', ApiErrorCode.FAIL);
    }
  }

  async findRoleList(findRoleListDto: FindRoleListDto) {
    const queryBuilder = this.roleRepository.createQueryBuilder();
    if (findRoleListDto.role_name) {
      queryBuilder.andWhere('role_name like :role_name', {
        role_name: `%${findRoleListDto?.role_name}%`,
      });
    }
    if (findRoleListDto.status) {
      queryBuilder.andWhere('status = :status', {
        status: findRoleListDto.status,
      });
    }
    if (findRoleListDto.begin_time && findRoleListDto.end_time) {
      queryBuilder.andWhere('create time BETWEEN :start AND :end', {
        start: findRoleListDto.begin_time,
        end: findRoleListDto.end_time,
      });
    }
    handlePage(
      queryBuilder,
      findRoleListDto.page_num,
      findRoleListDto.page_size,
    );
    const [list, count] = await queryBuilder.getManyAndCount();
    return { list, count };
  }

  async updateRole(updateRoleDto: UpdateRoleDto) {
    try {
      await this.menuRepository.update(updateRoleDto.id, updateRoleDto);
      return '更新角色成功';
    } catch {
      throw new ApiException('更新角色失败', ApiErrorCode.FAIL);
    }
  }

  async deleteRole(id: number) {
    try {
      await this.roleRepository.delete(id);
      return '删除角色成功';
    } catch {
      throw new ApiException('删除角色失败', ApiErrorCode.FAIL);
    }
  }
}
