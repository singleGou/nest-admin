import { Menu } from 'src/menu/entities/menu.entity';

// 从菜单列表中提取权限字符串，并去重
export const filterPermissions = (routers: Menu[]): string[] => {
  return [
    ...new Set(
      routers
        .map((router) => router.permission)
        .filter((permission) => !!permission),
    ),
  ];
};
