import { Injectable, Inject } from '@nestjs/common';
import { type RedisClientType } from 'redis';

@Injectable()
export class CacheService {
  constructor(@Inject('REDIS_CLIENT') private redisClient: RedisClientType) {}

  async get<T>(key: string) {
    const value = await this.redisClient.get(key);
    if (value === null) {
      return null;
    }
    try {
      return JSON.parse(value) as T;
    } catch (error) {
      console.log(error);
      return value;
    }
  }

  async set<T>(key: string, value: T, second?: number) {
    const serialized = JSON.stringify(value);
    return await this.redisClient.set(key, serialized, { EX: second });
  }

  async del(key: string) {
    return await this.redisClient.del(key);
  }

  async flushAll() {
    return await this.redisClient.flushAll();
  }
}
