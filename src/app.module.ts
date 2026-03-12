import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
// import { User } from './user/entities/user.entity';
import { MenuModule } from './menu/menu.module';
import { RoleModule } from './role/role.module';

@Module({
  imports: [
    UserModule,
    // 配置模块
    ConfigModule.forRoot({
      isGlobal: true, // 全局可用，其他模块不用重复导入
      envFilePath: ['.env.local', `.env.${process.env.NODE_ENV}`, '.env'], // 环境变量文件路径，从左到右依次加载，后面的不会覆盖前面的
    }),
    // TypeORM 配置
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get('DB_HOST'),
        port: configService.get('DB_PORT'),
        username: configService.get('DB_USERNAME', 'root'),
        password: configService.get('DB_PASSWORD', 'root'),
        database: configService.get('DB_DATABASE', 'nest_test'),
        // entities: [User],
        entities: ['**/*.entity.js'], // 自动查找后缀为 .entity.js 文件自动加载创建表
        autoLoadEntities: true,
        synchronize: configService.get('NODE_ENV') === 'development',
        connectorPackage: 'mysql2', // 驱动包
      }),
    }),
    // JWT 配置
    JwtModule.registerAsync({
      global: true,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get('JWT_EXP'),
        },
      }),
    }),
    MenuModule,
    RoleModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
