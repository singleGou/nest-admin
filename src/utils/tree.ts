import { Menu } from 'src/menu/entities/menu.entity';

/**
 * Convert a flat array of menus into a tree structure
 * @param menus - Flat array of menu items
 * @param parentId - Parent ID to start building the tree from (default: null for root items)
 * @returns Tree-structured array of menus with children
 */
export interface MenuTree extends Menu {
  children?: MenuTree[];
}

export function convertToTree(
  menus: Menu[],
  parentId: number | null = null,
): MenuTree[] {
  const tree: MenuTree[] = [];

  menus.forEach((menu) => {
    if (menu.parent_id === parentId) {
      const children = convertToTree(menus, menu.id);
      const menuWithChildren: MenuTree = { ...menu };

      if (children.length > 0) {
        menuWithChildren.children = children;
      }

      tree.push(menuWithChildren);
    }
  });

  return tree;
}
