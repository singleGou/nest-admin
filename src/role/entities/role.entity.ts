import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Menu } from 'src/menu/entities/menu.entity';

@Entity('role')
export class Role {
  @PrimaryGeneratedColumn({
    type: 'bigint',
  })
  id: string; // 角色 id

  @Column({
    length: 20,
  })
  role_name: string; // 角色名

  @Column()
  role_sort: number; // 排序

  @Column({
    default: 1,
  })
  status: number; // 角色状态 1：启用 0：关闭

  @Column({
    length: 100,
    nullable: true,
  })
  remark: string; // 备注

  @Column({
    type: 'bigint',
  })
  create_by: number; // 创建人 id

  @Column({
    type: 'bigint',
  })
  update_by: number; // 更新人 id

  @CreateDateColumn()
  create_time: Date;

  @CreateDateColumn()
  update_time: Date;

  @ManyToMany(() => Menu)
  @JoinTable({
    name: 'role_menu_relation',
  })
  menus: Menu[];
}
