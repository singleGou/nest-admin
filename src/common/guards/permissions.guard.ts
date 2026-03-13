import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { CacheService } from 'src/cache/cache.service';
import {
  AuthenticatedRequest,
  JwtPayload,
} from 'src/common/interfaces/auth-request.interface';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector, // 注入 Reflector 来获取元数据

    private cacheService: CacheService, // 注入 CacheService 来获取用户权限缓存
  ) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    // 获取自定义装饰器配置的元数据 permissions
    const requiredPermissions = this.reflector.get<string[]>(
      'permissions',
      context.getHandler(),
    );

    // 如果没有配置 permissions，默认允许访问
    if (!requiredPermissions) {
      return true;
    }
    // 获取当前请求的用户信息（全局守卫 UserGuard 已经将用户信息挂载到 request 上）
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const { user } = request;

    // 如果用户是超级管理员，直接允许访问
    if (user?.username === 'admin') {
      return true;
    }

    // 检查用户是否具有所需的权限
    return this.checkPermissions(user, requiredPermissions);
  }

  private async checkPermissions(
    user: JwtPayload,
    requiredPermissions: string[],
  ) {
    // 从缓存中获取用户的权限列表
    const userPermissions = await this.cacheService.get<string[]>(
      `permissions_${user.sub}`,
    );
    // 如果用户未登录或未设置权限，拒绝访问
    if (!user || !userPermissions) {
      return false;
    }
    // 检查用户是否具有所需的权限
    return requiredPermissions.every((permission) =>
      userPermissions.includes(permission),
    );
  }
}
