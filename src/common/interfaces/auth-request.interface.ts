import { Request } from 'express';

export interface JwtPayload {
  username: string;
  sub: string | number;
  exp: number;
  iat?: number;
}

export interface AuthenticatedRequest extends Request {
  user: JwtPayload;
}
