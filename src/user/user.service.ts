import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { LoginDto } from './dto/login.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { ApiException } from 'src/common/filters/http-exception/api.exception';
import { ApiErrorCode } from 'src/common/enums/api-error-code.enum';
import { JwtService } from '@nestjs/jwt';
import encry from '../utils/crypto';

import { User } from './entities/user.entity';
import { Role } from 'src/role/entities/role.entity';
import { CacheService } from 'src/cache/cache.service';
import generateCaptcha from 'src/utils/generateCaptcha';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    private jwtService: JwtService,
    private cacheService: CacheService,
  ) {}

  async getCaptcha() {
    const { id, captcha } = generateCaptcha();
    await this.cacheService.set(id, captcha.text, 60);
    return { id, img: captcha.data };
  }

  async checkCaptcha(id: string, captcha: string) {
    // 缓存的验证码
    const cachedCaptcha = await this.cacheService.get(id);
    if (captcha !== cachedCaptcha) {
      throw new ApiException('验证码错误', ApiErrorCode.COMMON_CODE);
    }
  }

  // 注册（暂时不考虑使用，注册由管理员添加）
  async register(createUserDto: CreateUserDto) {
    const { username, password, id, captcha } = createUserDto;

    await this.checkCaptcha(id, captcha);

    const existUser = await this.userRepository.findOne({
      where: { username },
    });
    if (existUser) {
      throw new ApiException('用户已存在', ApiErrorCode.USER_EXIST);
    }
    try {
      const newUser = new User();
      newUser.username = username;
      newUser.password = password;
      await this.userRepository.save(newUser);
      return '注册成功';
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async login(loginDto: LoginDto) {
    const { username, password, id, captcha } = loginDto;

    await this.checkCaptcha(id, captcha);

    const user = await this.findOne(username);
    if (user.password !== encry(password, user.salt)) {
      throw new ApiException('密码错误', ApiErrorCode.PASSWORD_ERROR);
    }
    const payload = { username: user.username, sub: user.id };
    const token = await this.jwtService.signAsync(payload);
    await this.cacheService.set(token, token, 7200);
    return token;
  }

  async create(createUserDto: CreateUserDto) {
    const existUser = await this.userRepository.findOne({
      where: { username: createUserDto.username },
    });
    if (existUser) {
      throw new ApiException('用户已存在', ApiErrorCode.USER_EXIST);
    }
    const newUser = new User();
    newUser.username = createUserDto.username;
    newUser.password = createUserDto.password;
    if (createUserDto.role_ids?.length) {
      // 查询需要绑定的角色列表（自动在关联表生成关联关系）
      const roleList = await this.roleRepository.find({
        where: {
          id: In(createUserDto.role_ids),
        },
      });
      newUser.roles = roleList;
    }
    try {
      await this.userRepository.save(newUser);
      return '创建用户成功';
    } catch {
      throw new ApiException('创建用户失败', ApiErrorCode.FAIL);
    }
  }

  async findAll() {
    return await this.userRepository.find();
  }

  async findOne(username: string) {
    const user = await this.userRepository.findOne({ where: { username } });
    if (!user) {
      throw new ApiException('用户名不存在', ApiErrorCode.USER_NOTEXIST);
    }
    return user;
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    return await this.userRepository.update(id, updateUserDto);
  }

  async remove(id: number) {
    return await this.userRepository.delete(id);
  }
}
