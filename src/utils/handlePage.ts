import { SelectQueryBuilder } from 'typeorm';

/**
 * 分页方法，使用 typeorm queryBuilder 的 skip 和 take 方法，skip 表示跳过多少数据，take 表示取多少数据
 * @param queryBuidler typeorm 查询器
 * @param pageNum 页数
 * @param pageSize 每页条数
 * @returns queryBuidler
 */
export const handlePage = (
  queryBuidler: SelectQueryBuilder<any>,
  pageNum = 1,
  pageSize = 10,
) => {
  return queryBuidler.skip((pageNum - 1) * pageSize).take(pageSize);
};
