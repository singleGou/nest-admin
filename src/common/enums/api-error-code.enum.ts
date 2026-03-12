export enum ApiErrorCode {
  SUCCESS = 200, // 成功
  FAIL = 400,
  USER_ID_IVALID = 10001, // 用户 id 无效
  USER_NOTEXIST = 10002, // 用户不存在
  USER_EXIST = 10003, // 用户已存在
  PASSWORD_ERROR = 10004,
  COMMON_CODE = 20000, // 通用错误码，偷懒用
}
