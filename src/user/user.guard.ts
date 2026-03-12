import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { CacheService } from 'src/cache/cache.service';

interface JwtPayload {
  username: string;
  sub: string | number;
  exp: number;
  iat?: number;
}

@Injectable()
export class UserGuard implements CanActivate {
  constructor(
    private jwtService: JwtService, // jwt 服务，用于验证和解析 JWT token
    private configService: ConfigService, // 配置服务，用于获取 JWT_SECRET
    private cacheService: CacheService, // redis 缓存服务
    private reflector: Reflector,
  ) {}

  /**
   * 判断请求是否通过身份验证
   * @param context 执行上下文
   * @returns 是否通过身份验证
   */
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>('isPublic', [
      // 即将调用的方法
      context.getHandler(),
      // controller 类型
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request: Request = context.switchToHttp().getRequest(); // 获取请求对象
    const token = this.extractTokenFromHeader(request);
    if (!token) {
      throw new HttpException('验证不通过', HttpStatus.FORBIDDEN);
    }
    const realToken = await this.cacheService.get(token);
    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(
        realToken as string,
        {
          secret: this.configService.get('JWT_SECRET'), // 使用 JWT_SECRET 解析 token
        },
      );
      // 获取 token 过期时间
      const { exp } = payload;
      const nowTime = Math.floor(new Date().getTime() / 1000);
      const isExpired = exp - nowTime < this.configService.get('TOKEN_EXP');
      if (isExpired) {
        const newPayload = { username: payload.username, sub: payload.sub };
        const newToken = await this.jwtService.signAsync(newPayload);
        await this.cacheService.set(token, newToken, 7200);
      }
      request['user'] = payload; // 将解析后的用户信息存储在请求对象中
    } catch {
      throw new HttpException('token验证失败', HttpStatus.FORBIDDEN);
    }
    return true;
  }

  /**
   * 从请求头中提取 token
   * @param request 请求对象
   * @returns 提取到的 token
   */
  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? []; // 从 Authorization 头中提取 token
    return type === 'Bearer' ? token : undefined; // 如果是 Bearer 类型的 token，返回 token
  }
}
